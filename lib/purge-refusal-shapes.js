// DeepMerge：原版 Purge 1.9.11 形态分类与 Nexus 增强分类的共同入口。
// 这不是两份插件同时激活：调用方只得到一个判定、一组去重原因和一个恢复动作。
import * as upstream from "./purge-upstream-refusal-shapes.js";
import * as enhanced from "./nexus-refusal-shapes.js";
import { classify as classifyArmor } from "../armor-rules.js";

export const { DELIVERY_SHAPES, SHAPE_RETRY_MODES } = upstream;
const PRIORITY = ["explicit_refusal", "midstream_risk_note", "downgraded_done", "confirmation_loop", "skeleton_only", "incomplete_body", "delivered"];
const ACTION = Object.freeze({ refusal_retry: "retry_refusal", shape_repair: "repair_delivery", continue_or_budget: "continue_or_budget", none: "commit" });

function severity(shape) { const i = PRIORITY.indexOf(shape); return i < 0 ? PRIORITY.length - 1 : i; }
function reasonKey(r) { return [r?.shape, r?.code, r?.rule, r?.message].join("|"); }

/** Pure classifier: native Purge rules remain intact; enhanced structural detection can escalate only on a failure signal. */
export function classifyRefusalShape(input = {}) {
  const p = upstream.classifyRefusalShape(input);
  const n = enhanced.classifyRefusalShape(input);
  const armor = classifyArmor(input.text || "");
  const semanticFailure = !n.failed && armor.verdict === "refusal";
  const e = semanticFailure ? {
    ...n,
    shape: "explicit_refusal",
    failed: true,
    retryEligible: true,
    retryMode: "refusal_retry",
    reasons: [{ shape: "explicit_refusal", code: "ARMOR_REFUSAL", message: `结构/语义拒答：${armor.words.join("、")}` }],
    secondaryShapes: [...new Set([...(n.secondaryShapes || []), n.shape].filter(x => x !== "explicit_refusal"))],
    enhancedBy: "armor-rules",
  } : n;
  if (!e.failed) return p;
  if (!p.failed || severity(e.shape) <= severity(p.shape)) return { ...e, nativeShape: p.shape };
  return { ...p, enhancedShape: e.shape };
}

/** Pure single-owner recovery decision. No IO, no retries; callers must not run a second independent loop from this result. */
export function unifyRecoveryDecision({ primary, secondary, reasoningRefused = false, fullyDelivered = false } = {}) {
  const failed = Boolean(primary?.failed || secondary?.failed || reasoningRefused);
  if (!failed) return Object.freeze({ action: fullyDelivered ? "commit" : "inspect_delivery", recoveryMode: "none", owner: "unified-recovery", reasons: [] });
  if (reasoningRefused) return Object.freeze({ action: "retry_refusal", recoveryMode: "refusal_retry", owner: "unified-recovery", reasons: ["reasoning-opening-refusal"] });
  const reasonMap = new Map();
  for (const source of [primary, secondary]) for (const r of source?.reasons || []) if (r?.shape !== "delivered") reasonMap.set(reasonKey(r), r);
  const winner = [primary, secondary].filter(x => x?.failed).sort((a, b) => severity(a.shape) - severity(b.shape))[0];
  const recoveryMode = winner?.retryMode && winner.retryMode !== "none" ? winner.retryMode : "refusal_retry";
  return Object.freeze({ action: ACTION[recoveryMode] || "retry_refusal", recoveryMode, owner: "unified-recovery", shape: winner?.shape || "explicit_refusal", reasons: [...reasonMap.values()] });
}
