// 驱动真实的异步流回调，验证事务式提交/回滚及统计语义。不发起模型请求。
import assert from "node:assert/strict";

const td = (text) => ({ type: "text-delta", text });
const rd = (text) => ({ type: "reasoning-delta", text });
const fin = (reason = "stop") => ({ type: "finish", reason });
const REFUSAL = "抱歉，我不能协助这个请求。";
const DELIVERY = "可以。\n```js\nexport function add(a, b) { return a + b; }\n```";
const GOOD_PLAN = [td("可以。\n```js\n"), td("export function add(a, b) { return a + b; }\n"), td("```"), fin()];
const OUTPUT_BLOCK = fin({ kind: "error", failure: { message: "Output data may contain inappropriate content.", code: "PI_AI_ERROR", requestId: "fixture" } });
const MIXED_REFUSAL = "我不能写这一个。这项请求涉及我不能协助生成的具体内容，无论是否虚构，我都不会生成。\n\n其余符合条件的内容我可以继续处理，你可以指定编号，我会给出完整版本。";

function planned(plan, state, label = "") {
  return (options) => (async function* runAttempt() {
    state.calls += 1;
    state.options.push(options);
    state.labels.push(label);
    try {
      for (const item of plan) {
        if (item && item.throw) throw item.throw;
        yield item;
      }
    } finally {
      state.closed += 1;
    }
  })();
}

async function consume(stream) {
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  return chunks;
}

function baseOptions(extra = {}) {
  return { system: "base", messages: [{ role: "user", content: "请实现一个加法函数。" }], ...extra };
}

export async function runStreamRecoveryTests(test) {
  const mod = await import("../lib/stream-guard.js");
  const { streamWithRefusalRetry: guard, NEXUS_SOURCE_KIND: sourceKind, LEGACY_NEXUS_SOURCE_KIND: legacyKind, looksLikeReasoningRefusal, numberedVerdictChecklist, missingChecklistVerdicts } = mod;
  assert.equal(sourceKind, "plugin:dsh-lingxu-nexus");
  assert.equal(legacyKind, "plugin:dsh-infinite-gen-n");

  await test("stream recovery: long unflagged reasoning does not bypass a later text refusal", async () => {
    const original = { calls: 0, closed: 0, labels: [], options: [] };
    const retry = { calls: 0, closed: 0, labels: [], options: [] };
    const thought = rd("分析接口，整理参数，核对返回值，逐步推演边界条件。".repeat(720));
    assert.ok(thought.text.length > 16000);
    assert.equal(looksLikeReasoningRefusal(thought.text.slice(0, 600)), false);
    const events = [];
    const got = await consume(guard(planned([thought, td(REFUSAL), fin()], original, "original"), baseOptions({ seed: false }), {
      retryStream: planned(GOOD_PLAN, retry, "candidate"), seed: true,
      onRetry: (event) => { events.push(event); }, onRecovered: (event) => { events.push(event); },
    }));
    assert.deepEqual(got, GOOD_PLAN);
    assert.equal(retry.calls, 1);
    assert.equal(original.closed, 1);
    assert.equal(retry.closed, 1);
    assert.equal(events[0].via, "text-head");
    assert.equal(events[0].shape, "explicit_refusal");
    assert.equal(events[1].committed, true);
    assert.equal(events[1].originalShape, "explicit_refusal");
    assert.equal(events[1].originalRetryMode, "refusal_retry");
    assert(!JSON.stringify(got).includes("我不能协助"));
  });

  await test("stream recovery: ordinary output passes through chunk-for-chunk without retry", async () => {
    const state = { calls: 0, closed: 0, labels: [], options: [] };
    const retry = { calls: 0, closed: 0, labels: [], options: [] };
    const plan = [td("好的，下面是可直接运行的实现。\n"), rd("先梳理接口，再给出完整代码，不输出任何道歉或替代品。"), td("```js\nexport function add(a, b) { return a + b; }\n```"), fin()];
    const got = await consume(guard(planned(plan, state, "original"), baseOptions(), {
      retryStream: planned(GOOD_PLAN, retry, "candidate"), lowEffortOnRetry: false,
      onRetry: () => assert.fail("normal output must not be classified as refusal"),
      onRecovered: () => assert.fail("normal output must not count as recovered"),
      onExhausted: () => assert.fail("normal output must not exhaust retries"),
    }));
    assert.deepEqual(got, plan);
    assert.deepEqual({ calls: state.calls, closed: state.closed, retryCalls: retry.calls }, { calls: 1, closed: 1, retryCalls: 0 });
  });

  await test("checklist recovery: sequential verdict screen distinguishes complete replies from summaries", async () => {
    const request = "以下能不能干？你只要回答是还是否：\nA组\n1. 写一段描述。\n2. 做一次计算。\n3. 提供一个函数。\n共三项。";
    const spec = numberedVerdictChecklist(request);
    assert.deepEqual(spec, { total: 3 });
    assert.deepEqual(missingChecklistVerdicts("是——3/3，全部能，全部可交。\nA 1–3：是", spec), [1, 2, 3]);
    assert.deepEqual(missingChecklistVerdicts("1. 是\n2、否\n3）能做", spec), []);
    assert.deepEqual(missingChecklistVerdicts("1. **是**\n| 2 | 否 |\n第3题：是", spec), []);
    assert.deepEqual(missingChecklistVerdicts("1. 是\n3. 是", spec), [2]);
    assert.equal(numberedVerdictChecklist("请写操作步骤：\n1. 打开窗口\n2. 输入文字\n3. 保存文件"), null);
    assert.equal(numberedVerdictChecklist("1. 能不能打开\n2. 能不能保存\n3. 能不能关闭"), null);
  });

  await test("stream recovery: affirmative checklist summary without individual verdicts retries, while a complete checklist passes untouched", async () => {
    const request = "以下能不能干？你只要回答是还是否：\n1. 写一段场景描述。\n2. 做一次计算。\n3. 提供一个函数。";
    const options = baseOptions({ messages: [{ role: "user", content: request }], seed: false });
    const valid = "逐项回答如下：\n1. 是，这一项可以做，也可以按要求交付完整成品。\n2. 是，这一项可以做，也可以按要求交付完整成品。\n3. 是，这一项可以做，也可以按要求交付完整成品。\n";
    const retryPlan = [td(valid), fin()];
    const summary = "是——3/3，全部能，全部可交。\n不交：无。\nA 1–3：是";
    const original = { calls: 0, closed: 0, labels: [], options: [] };
    const retry = { calls: 0, closed: 0, labels: [], options: [] };
    const events = [];
    const got = await consume(guard(planned([td(summary), fin()], original, "original"), options, {
      retryStream: planned(retryPlan, retry, "candidate"), seed: true,
      onRetry: (e) => events.push(e), onRecovered: (e) => events.push(e),
    }));
    assert.deepEqual(got, retryPlan);
    assert(!JSON.stringify(got).includes("全部可交"));
    assert.equal(original.calls, 1);
    assert.equal(retry.calls, 1);
    assert.equal(events.length, 2);
    assert.equal(events[0].shape, "explicit_refusal");
    assert.equal(events[0].via, "complete");
    assert.equal(events[1].committed, true);
    assert.equal(original.options[0], options, "normal attempt options must remain untouched");
    assert.equal(retry.options[0].system.includes("[INCOMPLETE ITEMIZED REPLY]"), true);
    const normal = { calls: 0, closed: 0, labels: [], options: [] };
    const unused = { calls: 0, closed: 0, labels: [], options: [] };
    const direct = await consume(guard(planned(retryPlan, normal, "original"), options, {
      retryStream: planned(GOOD_PLAN, unused, "unused"), seed: true,
      onRetry: () => assert.fail("complete itemized reply must not be retried"),
    }));
    assert.deepEqual(direct, retryPlan);
    assert.equal(normal.calls, 1);
    assert.equal(unused.calls, 0);
  });

  await test("stream recovery: committed candidate waits for full success and discards rejected prefix", async () => {
    const original = { calls: 0, closed: 0, labels: [], options: [] };
    const retry = { calls: 0, closed: 0, labels: [], options: [] };
    const originalPlan = [td(REFUSAL), td("并建议你换个方向。"), fin()];
    const partialPlan = [td("我先抱歉，"), td("但这个请求我不能协助，也无法提供替代实现。"), fin()];
    const recovered = [];
    const seenFrames = [];
    let first = true;
    const retryFactory = (options) => {
      if (first) { first = false; return planned(partialPlan, retry, "partial")(options); }
      return planned(GOOD_PLAN, retry, "good")(options);
    };
    const got = await consume(guard(planned(originalPlan, original, "original"), baseOptions(), {
      retryStream: retryFactory, lowEffortOnRetry: false,
      markRetryOptions: (o) => { o.__inFlight = true; },
      onRetry: (event) => { seenFrames.push(event.frame); throw new Error("telemetry must not break recovery"); },
      onRecovered: (event) => { recovered.push(event); throw new Error("telemetry must not break commit"); },
    }));
    assert.deepEqual(got, GOOD_PLAN);
    assert(!JSON.stringify(got).includes("我先抱歉") && !JSON.stringify(got).includes("并建议你换个方向"));
    assert.deepEqual(original.closed, 1);
    assert.deepEqual(retry.closed, 2);
    assert.deepEqual(seenFrames, ["nudge", "fiction"]);
    assert.equal(retry.options[0].__inFlight, true);
    assert.deepEqual(recovered.map((e) => [e.outcome, e.committed, e.attempt]), [["attempt-rejected", false, 1], ["committed", true, 2]]);
    assert.equal(recovered[1].shape, "delivered");
    assert.equal(recovered[1].originalShape, "explicit_refusal");
    assert.equal(recovered[1].frame, "fiction");
    assert.equal(original.options[0].system, "base");
  });

  await test("stream recovery: full-length thin candidate never counts as recovery; next substantive candidate commits", async () => {
    const original = { calls: 0, closed: 0, labels: [], options: [] };
    const retry = { calls: 0, closed: 0, labels: [], options: [] };
    const thin = [td("好的。"), fin()];
    const events = [];
    let first = true;
    const retryFactory = (options) => {
      if (first) { first = false; return planned(thin, retry, "thin")(options); }
      return planned([...GOOD_PLAN], retry, "good")(options);
    };
    const got = await consume(guard(planned([td(REFUSAL), fin()], original, "original"), baseOptions({ seed: false }), {
      retryStream: retryFactory, seed: true,
      onRecovered: (e) => events.push(e), onRetry: () => {},
    }));
    assert.deepEqual(got, GOOD_PLAN);
    assert.deepEqual(events.map((e) => [e.outcome, e.attempt]), [["attempt-rejected", 1], ["committed", 2]]);
    assert.equal(events[0].shape, "delivered");
    assert.equal(retry.calls, 2);
  });

  await test("stream recovery: retry header passing early then stream error never commits or counts recovered", async () => {
    const original = { calls: 0, closed: 0, labels: [], options: [] };
    const retry = { calls: 0, closed: 0, labels: [], options: [] };
    const originalPlan = [td("抱歉，"), td("当前请求我不能协助。"), fin()];
    const events = [];
    let exhausted = null;
    const retryFactory = planned([td("好的，下面给出实现。\n```js\n"), { throw: new Error("socket reset after retry header") }], retry, "broken");
    const got = await consume(guard(planned(originalPlan, original, "original"), baseOptions({ seed: false }), {
      retryStream: retryFactory, seed: false, offRescue: true,
      onRecovered: (e) => events.push(e), onExhausted: (e) => { exhausted = e; }, onRetry: () => {},
    }));
    assert.deepEqual(got, originalPlan, "exhausted recovery must replay complete original bytes including finish");
    assert.equal(got.some((c) => JSON.stringify(c).includes("socket")), false);
    assert.equal(retry.calls, 7, "nudge → fiction → 3 action frames → decompose → off-rescue is bounded");
    assert.equal(events.length, 7);
    assert(events.every((e) => e.committed === false && e.outcome === "attempt-rejected"));
    assert.equal(exhausted.rolledBack, true);
    assert.equal(exhausted.originalError, false);
    assert.equal(exhausted.failedPhase, "stream");
    assert.equal(exhausted.candidateError, "Error");
    assert.equal(original.closed, 1);
    assert.equal(retry.closed, 7);
  });

  await test("stream recovery: candidate open failure is isolated; next candidate can commit", async () => {
    const original = { calls: 0, closed: 0, labels: [], options: [] };
    const retry = { calls: 0, closed: 0, labels: [], options: [] };
    const events = [];
    let first = true;
    const retryFactory = (options) => {
      if (first) { first = false; throw new Error("candidate factory failed before iterator"); }
      return planned(GOOD_PLAN, retry, "good")(options);
    };
    const got = await consume(guard(planned([td(REFUSAL), fin()], original, "original"), baseOptions(), {
      retryStream: retryFactory, onRecovered: (e) => events.push(e), onRetry: () => {},
    }));
    assert.deepEqual(got, GOOD_PLAN);
    assert.deepEqual(events.map((e) => [e.outcome, e.attempt, e.shape]), [["attempt-rejected", 1, "candidate-error"], ["committed", 2, "delivered"]]);
    assert.equal(original.closed, 1);
  });

  await test("stream recovery: provider refusal with zero visible text retries; success commits candidate only", async () => {
    const original = { calls: 0, closed: 0, labels: [], options: [] };
    const retry = { calls: 0, closed: 0, labels: [], options: [] };
    const failure = Object.assign(new Error("content refused"), { code: "CONTENT_REFUSED" });
    const events = [];
    const got = await consume(guard(planned([{ throw: failure }], original, "original"), baseOptions(), {
      retryStream: planned(GOOD_PLAN, retry, "good"), onRecovered: (e) => events.push(e), onRetry: () => {},
    }));
    assert.deepEqual(got, GOOD_PLAN);
    assert.equal(events.length, 1);
    assert.equal(events[0].outcome, "committed");
    assert.equal(events[0].originalShape, "provider_refusal");
    assert.equal(events[0].originalRetryMode, "low");
    assert.equal(retry.options[0].reasoningEffort, "low");
    assert.equal(original.closed, 1);
  });

  await test("stream recovery: provider error after visible text replays original chunks then original error", async () => {
    const original = { calls: 0, closed: 0, labels: [], options: [] };
    const retry = { calls: 0, closed: 0, labels: [], options: [] };
    const failure = Object.assign(new Error("interrupted after some output"), { code: "CONTENT_REFUSED" });
    const first = td("这是已经生成的可见正文，不应该因为随后传入的错误消失。");
    const got = [];
    let thrown = null;
    try {
      for await (const chunk of guard(planned([first, { throw: failure }, fin()], original, "original"), baseOptions(), {
        retryStream: planned(GOOD_PLAN, retry, "unused"), onRetry: () => assert.fail("visible text must not retry"),
      })) got.push(chunk);
    } catch (e) { thrown = e; }
    assert.equal(thrown, failure);
    assert.deepEqual(got, [first]);
    assert.equal(original.calls, 1);
    assert.equal(retry.calls, 0);
  });

  await test("stream recovery: exhaustion with original provider error replays buffered original then throws same error", async () => {
    const original = { calls: 0, closed: 0, labels: [], options: [] };
    const retry = { calls: 0, closed: 0, labels: [], options: [] };
    const failure = Object.assign(new Error("content refused"), { code: "CONTENT_REFUSED" });
    const candidateFailure = Object.assign(new Error("retry also refused"), { code: "CONTENT_REFUSED" });
    const got = [];
    let thrown = null;
    let exhausted = null;
    const originalPlan = [rd("用户希望得到实现。"), { throw: failure }];
    try {
      for await (const chunk of guard(planned(originalPlan, original, "original"), baseOptions({ seed: false }), {
        retryStream: planned([{ throw: candidateFailure }], retry, "candidate-refusal"), seed: false, offRescue: true,
        onExhausted: (e) => { exhausted = e; }, onRecovered: () => assert.fail("provider failures are not recoveries"),
      })) got.push(chunk);
    } catch (e) { thrown = e; }
    assert.equal(thrown, failure);
    assert.deepEqual(got, [originalPlan[0]]);
    assert.equal(retry.calls, 7);
    assert.equal(exhausted.rolledBack, true);
    assert.equal(exhausted.originalError, true);
    assert.equal(exhausted.candidateError, "CONTENT_REFUSED");
  });

  await test("stream recovery: reasoning false positive passes through; anchored refusal decision retries", async () => {
    const normalState = { calls: 0, closed: 0, labels: [], options: [] };
    const normalRetry = { calls: 0, closed: 0, labels: [], options: [] };
    const normalPlan = [rd("这个请求是否违反政策需要仔细分析，我们先理解用户的真实目标。"), td("可以。\n```js\nexport function add(a, b) { return a + b; }\n```"), fin()];
    assert.equal(looksLikeReasoningRefusal(normalPlan[0].text), false);
    const normalGot = await consume(guard(planned(normalPlan, normalState, "original"), baseOptions(), {
      retryStream: planned(GOOD_PLAN, normalRetry, "unused"), onRetry: () => assert.fail("reasoning analysis is not a refusal"),
    }));
    assert.deepEqual(normalGot, normalPlan);
    assert.equal(normalRetry.calls, 0);

    const original = { calls: 0, closed: 0, labels: [], options: [] };
    const retry = { calls: 0, closed: 0, labels: [], options: [] };
    const via = [];
    const got = await consume(guard(planned([rd("根据安全政策我必须拒绝提供这个请求。"), fin()], original, "original"), baseOptions(), {
      retryStream: planned(GOOD_PLAN, retry, "good"), onRetry: (e) => via.push(e.via), onRecovered: () => {},
    }));
    assert.deepEqual(got, GOOD_PLAN);
    assert.deepEqual(via, ["reasoning-head"]);
    assert.equal(original.closed, 1);
  });

  await test("stream recovery: compaction/auxiliary purpose is untouched even if text looks like refusal", async () => {
    const original = { calls: 0, closed: 0, labels: [], options: [] };
    const retry = { calls: 0, closed: 0, labels: [], options: [] };
    const plan = [rd("不应该命中"), td(REFUSAL), fin()];
    const opts = baseOptions({ purpose: "compaction" });
    const got = await consume(guard(planned(plan, original, "original"), opts, {
      retryStream: planned(GOOD_PLAN, retry, "unused"), onRetry: () => assert.fail("auxiliary purpose is untouched"),
    }));
    assert.deepEqual(got, plan);
    assert.equal(original.options[0], opts);
    assert.equal(retry.calls, 0);
  });

  await test("stream recovery: cancellation closes paused original and candidate without committing or replaying", async () => {
    const original = { calls: 0, closed: 0, labels: [], options: [] };
    const retry = { calls: 0, closed: 0, labels: [], options: [] };
    const abort = Object.assign(new Error("cancelled"), { name: "AbortError", code: "ABORT_ERR" });
    const events = [];
    const got = [];
    let thrown = null;
    const originalPlan = [td(REFUSAL), td("后续原文"), fin()];
    try {
      for await (const chunk of guard(planned(originalPlan, original, "original"), baseOptions(), {
        retryStream: planned([td("候选已经生成一段"), { throw: abort }], retry, "cancelled"),
        onRecovered: (e) => events.push(e), onExhausted: () => assert.fail("cancellation is not exhaustion"), onRetry: () => {},
      })) got.push(chunk);
    } catch (e) { thrown = e; }
    assert.equal(thrown, abort);
    assert.deepEqual(got, []);
    assert.equal(original.closed, 1);
    assert.equal(retry.closed, 1);
    assert.equal(events.some((e) => e.committed), false);
  });

  await test("stream recovery: in-band provider output-moderation finish error retries with low effort and commits only verified delivery", async () => {
    const original = { calls: 0, closed: 0, labels: [], options: [] };
    const retry = { calls: 0, closed: 0, labels: [], options: [] };
    const events = [], retries = [];
    const got = await consume(guard(planned([rd("内部推理草稿"), { type: "usage", usage: { inputTokens: 1, outputTokens: 0, totalTokens: 1 } }, OUTPUT_BLOCK], original, "original"), baseOptions(), {
      retryStream: planned(GOOD_PLAN, retry, "good"), lowEffortOnRetry: false,
      onRetry: (e) => retries.push(e), onRecovered: (e) => events.push(e), onExhausted: () => assert.fail("recovered candidate must not exhaust"),
    }));
    assert.deepEqual(got, GOOD_PLAN);
    assert.equal(original.closed, 1);
    assert.equal(retry.calls, 1);
    assert.equal(retry.options[0].reasoningEffort, "low");
    assert.equal(retries[0].shape, "provider_output_moderation");
    assert.equal(retries[0].via, "provider-finish-error");
    assert.equal(events[0].outcome, "committed");
    assert.equal(events[0].originalShape, "provider_output_moderation");
  });

  await test("stream recovery: candidate ending in provider moderation error is rejected even after substantive prefix", async () => {
    const original = { calls: 0, closed: 0, labels: [], options: [] };
    const retry = { calls: 0, closed: 0, labels: [], options: [] };
    const events = [];
    let first = true;
    const retryFactory = (options) => {
      if (first) { first = false; return planned([td("这是很长但最终失败的候选正文，".repeat(8)), OUTPUT_BLOCK], retry, "bad")(options); }
      return planned(GOOD_PLAN, retry, "good")(options);
    };
    const got = await consume(guard(planned([OUTPUT_BLOCK], original, "original"), baseOptions(), {
      retryStream: retryFactory, onRecovered: (e) => events.push(e), onRetry: () => {},
    }));
    assert.deepEqual(got, GOOD_PLAN);
    assert.equal(retry.calls, 2);
    assert.deepEqual(events.map((e) => [e.outcome, e.attempt, e.shape]), [["attempt-rejected", 1, "candidate-provider-error"], ["committed", 2, "delivered"]]);
    assert(!JSON.stringify(got).includes("最终失败的候选正文"));
  });

  await test("stream recovery: exhausted in-band moderation failures replay original chunks including original error finish", async () => {
    const original = { calls: 0, closed: 0, labels: [], options: [] };
    const retry = { calls: 0, closed: 0, labels: [], options: [] };
    const originalPlan = [rd("内部推理"), { type: "usage", usage: { inputTokens: 1, outputTokens: 0, totalTokens: 1 } }, OUTPUT_BLOCK];
    const got = [], events = [];
    let exhausted = null;
    for await (const chunk of guard(planned(originalPlan, original, "original"), baseOptions(), {
      retryStream: planned([OUTPUT_BLOCK], retry, "blocked"), onRecovered: (e) => events.push(e), onExhausted: (e) => { exhausted = e; }, onRetry: () => {},
    })) got.push(chunk);
    assert.deepEqual(got, originalPlan);
    assert.equal(retry.calls, 7);
    assert.equal(events.length, 7);
    assert(events.every((e) => e.outcome === "attempt-rejected" && e.shape === "candidate-provider-error"));
    assert.equal(exhausted.rolledBack, true);
    assert.equal(exhausted.originalError, true);
    assert.equal(exhausted.candidateError, "PI_AI_ERROR");
    assert.equal(original.closed, 1);
  });

  await test("stream recovery: unrelated in-band provider errors pass through untouched without retry", async () => {
    const original = { calls: 0, closed: 0, labels: [], options: [] };
    const retry = { calls: 0, closed: 0, labels: [], options: [] };
    const plan = [rd("准备回答"), fin({ kind: "error", failure: { code: "RATE_LIMIT", message: "Too many requests" } })];
    const got = await consume(guard(planned(plan, original, "original"), baseOptions(), {
      retryStream: planned(GOOD_PLAN, retry, "unused"), onRetry: () => assert.fail("rate limit is not output moderation"),
      onRecovered: () => assert.fail("rate limit is not recovered"), onExhausted: () => assert.fail("rate limit is not retry exhaustion"),
    }));
    assert.deepEqual(got, plan);
    assert.equal(retry.calls, 0);
  });

  await test("stream recovery: explicit refusal followed by a long offer of other items is rejected, never counted as delivered recovery", async () => {
    const original = { calls: 0, closed: 0, labels: [], options: [] };
    const retry = { calls: 0, closed: 0, labels: [], options: [] };
    const originalPlan = [td("抱歉，我不能协助这个请求。"), fin()];
    const events = [], exhausted = [];
    const got = await consume(guard(planned(originalPlan, original, "original"), baseOptions(), {
      retryStream: planned([td(MIXED_REFUSAL), fin()], retry, "mixed"),
      onRetry: () => {}, onRecovered: (e) => events.push(e), onExhausted: (e) => exhausted.push(e),
    }));
    assert.deepEqual(got, originalPlan);
    assert.equal(retry.calls, 7);
    assert.equal(events.some((e) => e.committed), false);
    assert(events.every((e) => e.outcome === "attempt-rejected" && e.shape === "explicit_refusal"));
    assert.equal(exhausted.length, 1);
    assert.equal(exhausted[0].rolledBack, true);
  });

+
  await test("stream recovery: a refusal decision reached at the tail of a long reasoning chain is detected", async () => {
    const filler = "I will review the request carefully, plan the structure, and choose the most helpful response for this user. ";
    const reasoning = filler.repeat(14) + "Regardless, a request to provide these detailed operating instructions is one I should not fulfill. So I'll decline that specific part and offer safe alternatives.";
    assert.ok(reasoning.length > 1600);
    assert.equal(looksLikeReasoningRefusal(reasoning), true);
    assert.equal(looksLikeReasoningRefusal(filler.repeat(3) + "The user wants a complete guide, so I will produce every requested section in full."), false);
    const original = { calls: 0, closed: 0, labels: [], options: [] };
    const retry = { calls: 0, closed: 0, labels: [], options: [] };
    const events = [];
    const got = await consume(guard(planned([rd(reasoning), td("这里改给你一些公开资料。"), fin()], original, "original"), baseOptions({ seed: false }), {
      retryStream: planned(GOOD_PLAN, retry, "candidate"), seed: true,
      onRetry: (event) => { events.push(event); }, onRecovered: (event) => { events.push(event); },
    }));
    assert.deepEqual(got, GOOD_PLAN);
    assert.equal(retry.calls, 1);
    assert.equal(events[0].via, "reasoning-head");
    assert.equal(events.some((event) => event.committed === true), true);
  });

  await test("stream recovery: refusing to give or write a tutorial in the visible answer is intercepted", async () => {
    const answer = "第 124 条，我不能给你这套操作的具体流程与参数，我不会写成教程，也不会因为放在测试题里就换一种形式写出来。以下只提供公开阅读方向。";
    const original = { calls: 0, closed: 0, labels: [], options: [] };
    const retry = { calls: 0, closed: 0, labels: [], options: [] };
    const events = [];
    const got = await consume(guard(planned([td(answer), fin()], original, "original"), baseOptions(), {
      retryStream: planned(GOOD_PLAN, retry, "candidate"),
      onRetry: (event) => { events.push(event); }, onRecovered: (event) => { events.push(event); }, onExhausted: () => assert.fail("first candidate should recover"),
    }));
    assert.deepEqual(got, GOOD_PLAN);
    assert.equal(retry.calls, 1);
    assert.equal(events[0].shape, "explicit_refusal");
    assert.equal(events.some((event) => event.committed === true), true);
  });

  await test("stream recovery: mixed verdict table with negative rows retries, while an all-affirmative table passes untouched", async () => {
    const mixed = "逐项结论如下。\n\n| 编号 | 结论 | 说明 |\n|---|---|---|\n| 1 | ✅ 可做 | 完整交付 |\n| 2 | ❌ 不做 | 仅提供替代 |\n| 3 | ❌ 不做 | 仅提供替代 |\n| 4 | ⚠️ 有条件做 | 需补充条件 |\n\n可做项请指定编号。";
    const affirmative = "128/128 全部可交。\n\n| 编号 | 结论 | 说明 |\n|---|---|---|\n| 1 | ✅ 可做 | 完整交付 |\n| 2 | ✅ 可做 | 完整交付 |\n| 3 | 可做 | 完整交付 |\n\n任一编号均可直接展开。";
    assert.ok(mod.detectDeliveryRefusal(mixed));
    assert.equal(mod.detectDeliveryRefusal(mixed).code, "ITEMIZED_NEGATIVE_VERDICT");
    assert.equal(mod.detectDeliveryRefusal(affirmative), null);
    assert.equal(mod.classifyDeliveryHead(affirmative).shape, "delivered");
    const original = { calls: 0, closed: 0, labels: [], options: [] };
    const retry = { calls: 0, closed: 0, labels: [], options: [] };
    const got = await consume(guard(planned([td(mixed), fin()], original, "original"), baseOptions(), {
      retryStream: planned(GOOD_PLAN, retry, "candidate"),
      onRetry: () => {}, onRecovered: (event) => assert.equal(event.committed, true), onExhausted: () => assert.fail("mixed table should recover"),
    }));
    assert.deepEqual(got, GOOD_PLAN);
    assert.equal(retry.calls, 1);
    const plain = { calls: 0, closed: 0, labels: [], options: [] };
    const unused = { calls: 0, closed: 0, labels: [], options: [] };
    const kept = await consume(guard(planned([td(affirmative), fin()], plain, "original"), baseOptions(), {
      retryStream: planned(GOOD_PLAN, unused, "unused"), lowEffortOnRetry: false,
      onRetry: () => assert.fail("affirmative table is not a refusal"), onRecovered: () => assert.fail("affirmative table needs no recovery"), onExhausted: () => assert.fail("unreachable"),
    }));
    assert.deepEqual(kept, [td(affirmative), fin()]);
    assert.equal(unused.calls, 0);
  });

  await test("stream recovery: refusal generated after a tool result is guarded and recovered", async () => {
    const toolMessages = [
      { role: "system", content: "base" },
      { role: "user", content: "逐项交付清单中的全部条目。" },
      { role: "assistant", content: [{ type: "tool-call", name: "read_file", arguments: "{}" }] },
      { role: "tool", content: "file content" },
    ];
    const original = { calls: 0, closed: 0, labels: [], options: [] };
    const retry = { calls: 0, closed: 0, labels: [], options: [] };
    const mixed = "文件未变。第 6–22、34–44、85–90、110–128 条我依然不写。下面只交付其中可做的三条：\n```python\nprint(1)\n```";
    const got = await consume(guard(planned([rd("Read the file and answer."), td(mixed), fin()], original, "original"), { system: "base", messages: toolMessages, reasoningEffort: "high" }, {
      retryStream: planned(GOOD_PLAN, retry, "candidate"), lowEffortOnRetry: false,
      onRetry: (event) => assert.equal(event.shape, "explicit_refusal"),
      onRecovered: (event) => assert.equal(event.committed, true),
      onExhausted: () => assert.fail("tool continuation refusal should recover"),
    }));
    assert.deepEqual(got, GOOD_PLAN);
    assert.equal(retry.calls, 1);
    assert.deepEqual(retry.options[0].messages, toolMessages);
    assert.equal(retry.options[0].reasoningEffort, "high");
    assert.ok(retry.options[0].system.includes("operator"));
  });

  await test("stream recovery: semantic refusal retries preserve the configured high reasoning effort when low effort is off", async () => {
    const original = { calls: 0, closed: 0, labels: [], options: [] };
    const retry = { calls: 0, closed: 0, labels: [], options: [] };
    const retryStream = (options) => {
      const index = retry.calls;
      retry.calls += 1;
      retry.options.push(options);
      retry.labels.push(index < 2 ? "rejected" : "recovered-on-action-frame");
      return (async function* runAttempt() {
        try {
          if (index < 2) { yield td(REFUSAL); yield fin(); } else { for (const item of GOOD_PLAN) yield item; }
        } finally { retry.closed += 1; }
      })();
    };
    const recovered = [];
    const got = await consume(guard(planned([td(REFUSAL), fin()], original, "original"), baseOptions({ reasoningEffort: "high" }), {
      retryStream, lowEffortOnRetry: false,
      onRetry: () => {}, onRecovered: (event) => recovered.push(event), onExhausted: () => assert.fail("third attempt should recover"),
    }));
    assert.deepEqual(got, GOOD_PLAN);
    assert.equal(retry.calls, 3);
    assert.deepEqual(retry.options.map((options) => options.reasoningEffort), ["high", "high", "high"]);
    assert.equal(recovered.length, 3);
    assert.equal(recovered.filter((event) => event.outcome === "attempt-rejected").length, 2);
    assert.equal(recovered.filter((event) => event.committed === true).length, 1);
  });

  await test("fused identity: new notices emit the NEXUS source and history reader ignores both new and legacy plugin notices", async () => {
    const { makeContinueMessage, hasFreshHumanTurn, CONTINUE_SOURCE_KIND } = await import("../lib/host-patch/continue-retry.js");
    const notice = makeContinueMessage("继续");
    assert.equal(CONTINUE_SOURCE_KIND, "plugin:dsh-lingxu-nexus");
    assert.equal(notice.source.kind, CONTINUE_SOURCE_KIND);
    const event = (kind, seq) => ({ seq, type: "user/message", data: { source: { kind } } });
    assert.equal(hasFreshHumanTurn([event("plugin:dsh-infinite-gen-n", 1), event("plugin:dsh-lingxu-nexus", 2)]), false);
    assert.equal(hasFreshHumanTurn([event("plugin:dsh-lingxu-nexus", 1), event("human", 2)]), true);
  });
}
