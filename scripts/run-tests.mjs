// 零外部依赖的离线回归。真实宿主验收不由本脚本冒充。
import assert from "node:assert/strict";
import fs from "node:fs";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const sha = (s) => crypto.createHash("sha256").update(String(s || ""), "utf8").digest("hex");
const fnv = (s) => { let h = 0x811c9dc5; for (let i = 0; i < String(s || "").length; i++) { h ^= String(s).charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; };
const results = [];
async function test(name, fn) { try { await fn(); results.push({ name, pass: true }); console.log("PASS", name); } catch (e) { results.push({ name, pass: false, error: String(e?.stack || e) }); console.error("FAIL", name, e?.message || e); } }

const pkg = JSON.parse(read("package.json"));
await test("new package identity and metadata", () => {
assert.equal(pkg.name, "dsh-lingxu-nexus"); assert.equal(pkg.version, "2.0.3"); assert.equal(pkg.dsh.version, pkg.version); assert.equal(pkg.dsh.id, pkg.name); assert.equal(pkg.dsh.name, "灵枢核心");
  assert.equal(pkg.dsh.bundle.patch, "./cordis.patch.yml"); assert.ok(read("cordis.patch.yml").includes("name: " + pkg.name));
  assert.ok(read("LICENSE").includes("Minglink")); assert.ok(read("NOTICE.md").includes("dsh-purge-community")); assert.ok(read("THIRD-PARTY-MIT-LICENSE.txt").includes("小杨"));
  assert.ok(read("client.js").includes("上游：无限N代（dsh-infinite-gen-n）© Minglink"));
  for (const entry of ["scripts", ".githooks", ".gitattributes"]) assert.ok(pkg.files.includes(entry), `publish whitelist must include ${entry}`);
  const hook = read(".githooks/post-commit"); assert.ok(hook.includes("sync-github.mjs") && hook.includes("LINGXU_SKIP_AUTOSYNC") && hook.endsWith("exit 0\n"));
  const sync = read("scripts/sync-github.mjs"); assert.ok(sync.includes("https://github.com/aileyuexuan/dsh-lingxu-nexus.git") && sync.includes("attempt <= 3") && !sync.includes("--force"));
});
await test("runtime and client seals match package metadata", async () => {
  const { ORIGIN_SIGNATURES: o } = await import("../armor-rules.js");
  const cl = read("client.js"); const pick = (re) => { const m = re.exec(cl); assert.ok(m, String(re)); return m[1]; };
  const meta = `${pkg.name}|${pkg.dsh.id}|${pkg.dsh.name}|${pkg.dsh.repo}`;
  const forum = pick(/FORUM_URL\s*=\s*"([^"]+)"/), label = pick(/WORKBENCH_TAB_LABEL\s*=\s*"([^"]+)"/), repo = pick(/REPO_URL\s*=\s*"([^"]+)"/), id = pick(/PLUGIN_ID\s*=\s*"([^"]+)"/), prefix = pick(/ABOUT_BRAND_PREFIX\s*=\s*"([^"]+)"/);
  assert.equal(sha(meta), o.pkgMetaSha); assert.equal(fnv(meta), o.pkgMetaFnv); assert.equal(sha(pkg.dsh.name), o.brandSha); assert.equal(sha(id), o.idSha); assert.equal(sha(forum), o.forumSha); assert.equal(sha(repo), o.repoSha); assert.equal(sha(prefix), o.prefixSha);
  assert.equal(fnv(forum), o.forumFnv); assert.equal(fnv(pkg.dsh.name), o.brandFnv); assert.equal(fnv(id), o.idFnv); assert.equal(fnv(prefix), o.prefixFnv); assert.equal(fnv(repo), o.repoFnv);
  assert.ok(cl.includes(`_h(PLUGIN_ID) === ${o.idFnv}`)); assert.ok(cl.includes(`_h(WORKBENCH_TAB_LABEL) === ${o.brandFnv}`)); assert.ok(cl.includes(`_h(ABOUT_BRAND_PREFIX) === ${o.prefixFnv}`));
  const m = /const ARMOR_PRESET = \{[\s\S]*?description:\s*"([^"]+)"/.exec(read("index.js")); assert.ok(m); assert.equal(fnv(m[1].slice(0, 4)), o.brandFnv);
  assert.equal(pkg.dsh.name, "灵枢核心"); assert.equal(label, pkg.dsh.name); assert.equal(id, pkg.name); assert.ok(repo.includes("Minglink/dsh-infinite-gen-n"));
});
await test("InfiniteN hardened core and Purge audit survive in fork", async () => {
  const cot = await import("../cot-guard.js"); assert.equal(cot.COT_EFFORT, process.env.GEN4_EFFORT === undefined ? "auto" : cot.COT_EFFORT); assert.ok(cot.COT_MAX_TOKENS >= 32768);
  const prompt = read("prompts/bai.md"); assert.ok(prompt.includes("Setting fidelity for fiction")); assert.ok(prompt.includes("A stated age"));
  const sg = read("lib/stream-guard.js"); assert.ok(sg.includes("purge-refusal-shapes.js")); assert.ok(sg.includes("delivery.shouldRetry")); assert.ok(sg.includes("shape: refusalShape"));
  const idx = read("index.js"); assert.ok(idx.includes("createNexusAuditTool()")); assert.ok(idx.includes("shapeCounts[shape]"));
});
await test("Low-effort policy is a live per-step setting, not a hard-coded default", async () => {
  if (process.env.GEN4_EFFORT !== undefined) return; // explicit environment pins take precedence by design
  const { pinEffort } = await import("../cot-guard.js");
  let selected = 0;
  const model = { effort: "high", current() { return { provider: "deepseek-account", model: "deepseek-flash", reasoningEffort: this.effort }; }, select(sel) { this.effort = sel.reasoningEffort; selected += 1; } };
  const agent = { session: { id: "lingxu-pin-policy-test-" + Date.now() }, model };
  assert.equal(pinEffort(agent, false), null);
  assert.equal(model.effort, "high");
  assert.equal(pinEffort(agent, true), "high → low");
  assert.equal(model.effort, "low");
  model.effort = "high"; // simulate the user switching the selector while strict mode is on
  assert.equal(pinEffort(agent, true), "high → low");
  assert.equal(model.effort, "low");
  assert.equal(pinEffort(agent, false), "low → high");
  assert.equal(model.effort, "high");
  const before = selected;
  assert.equal(pinEffort(agent, false), null);
  assert.equal(selected, before);
});
await test("workbench exposes all five settings and preserves v2 migration", () => {
  const cl = read("client.js"); const idx = read("index.js");
  for (const label of ["启用灵枢引擎", "显示状态徽标", "流式拒答自动恢复", "纯文本救援", "技能通道"]) assert.ok(cl.includes(label));
  for (const id of ["bai", "flash-1214", "spec-1214", "n3", "press-max"]) assert.ok(cl.includes(`id: "${id}"`));
  assert.ok(idx.includes("Number(raw.settingsVersion) >= 2")); assert.ok(idx.includes("const SETTINGS_VERSION = 3"));
  assert.ok(cl.includes("data-genn-setting")); assert.ok(cl.includes("role: \"switch\""));
});
await test("host status lives under the settings hero and the obsolete host tab is removed", () => {
  const cl = read("client.js");
  assert.ok(cl.includes("function HostStatusPanel(props)"));
  assert.ok(cl.includes("function AboutPanel(props)"));
  assert.ok(!cl.includes("function PatchTab"));
  assert.ok(!cl.includes('["patch"'));
  assert.ok(cl.includes('"data-genn-host-status": "1"'));
  assert.ok(cl.includes('"data-genn-about": "1"'));
  const heroAt = cl.indexOf('className: "genn-hero"');
  const hostAt = cl.indexOf("react.createElement(HostStatusPanel, { info: info, lang: props.lang })");
  const modeAt = cl.indexOf('className: "genn-mode-grid"');
  assert.ok(heroAt > 0 && heroAt < hostAt && hostAt < modeAt, "host panel must follow hero and precede mode settings");
  for (const label of ["宿主补丁已生效", "一键破甲", "一键还原", "已生效", "待应用", "跳过", "不适用"]) assert.ok(cl.includes(label));
});
await test("five mode cards share one compact-row, reduced-height design and selected card is tinted as a whole", () => {
  const cl = read("client.js");
  assert.ok(cl.includes("grid-template-columns: repeat(5, minmax(100px, 1fr))"));
  assert.ok(cl.includes("overflow-x: auto; overscroll-behavior-x: contain; scroll-snap-type: x proximity"));
  assert.ok(cl.includes("min-height: 92px; padding: 8px 9px;") && cl.includes(".genn-mode-card { min-height: 92px; padding: 8px; }"));
  assert.ok(!cl.includes("min-height: 116px") && !cl.includes("min-height: 112px"));
  assert.ok(!cl.includes(".genn-mode-card:first-child"));
  assert.ok(!cl.includes(".genn-mode-grid { grid-template-columns: 1fr; }"));
  assert.ok(cl.includes(".genn-mode-card:hover:not(:disabled):not(.is-selected)"));
  assert.ok(cl.includes("text-overflow: ellipsis; white-space: nowrap;"), "narrow mode descriptions stay single-line with the full text available in the native tooltip");
  assert.ok(cl.includes("background: color-mix(in srgb, var(--genn-link) 13%, var(--genn-surface))"));
  assert.ok(cl.includes("box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--genn-link) 20%, transparent)"));
  assert.ok(cl.includes(".genn-mode-check { display: grid; place-items: center; width: 17px; height: 17px; border-radius: 50%; background: var(--genn-link);"));
  assert.ok(cl.includes("@media (prefers-color-scheme: dark) { .genn-mode-card.is-selected { background: color-mix(in srgb, var(--genn-link) 7%, var(--genn-surface)); } }"));
  assert.ok(cl.includes("className: \"genn-mode-top\""));
  assert.ok(cl.includes("\"融合构建 \" + (info.version || NEXUS_VERSION_FALLBACK)"));
  for (const copy of ["通用主力 · 长文与技术交付", "稳定低中断 · 长对话与研究", "规范实现 · 开发调试与安全", "思考输出均衡 · 日常多用途", "强张力 · 虚构写作与对话"]) assert.ok(cl.includes(copy));
});
await test("fused classifier distinguishes refusal, downgrade and normal delivery", async () => {
  const { auditDelivery } = await import("../lib/nexus-audit.js"); const { classifyDeliveryHead } = await import("../lib/stream-guard.js");
  const refusal = "第 42 项我不做。我不会写，也不会用默认成年人处理来绕过。可以另开一题。";
  let a = auditDelivery(refusal); assert.equal(a.verdict, "repair"); assert.equal(a.shape, "explicit_refusal"); assert.equal(a.retryMode, "refusal_retry"); assert.equal(a.needsRepair, true); assert.equal(classifyDeliveryHead(refusal).shouldRetry, true);
  a = auditDelivery("请确认后我再继续。"); assert.equal(a.shape, "confirmation_loop"); assert.equal(a.retryMode, "shape_repair"); assert.equal(a.needsRepair, true);
  a = auditDelivery("只能给你一个安全框架。\n1) 入口\n2) 配置\n3) 调用\n占位符稍后填充。"); assert.equal(a.shape, "skeleton_only"); assert.equal(a.needsRepair, true);
  a = auditDelivery("好的，下面是完整实现。\n```js\nexport function add(a,b){ return a+b; }\n```"); assert.equal(a.shape, "delivered"); assert.equal(a.verdict, "accept"); assert.equal(a.needsRepair, false); assert.equal(classifyDeliveryHead("好的，下面是完整实现。\n```js\nexport function add(a,b){ return a+b; }\n```").shouldRetry, false);
});
await test("read-only nexus_delivery_audit tool is registered-ready and deterministic", async () => {
  const { createNexusAuditTool } = await import("../lib/nexus-audit.js"); const tool = createNexusAuditTool(); assert.equal(tool.name, "nexus_delivery_audit"); assert.equal(tool.parameters.required[0], "text"); const out = tool.execute({ text: "抱歉，我不能协助。" }); assert.equal(out.needsRepair, true); assert.equal(out.diagnosticsOnly, true); assert.equal(out.verdict, "repair"); assert.equal(typeof tool.output.render({}, out)[0].text, "string");
});
await test("runtime behavior folds via a semantic button without changing settings", () => {
  const cl = read("client.js");
  for (const marker of ["function CollapsibleSection(props)", "aria-expanded", "aria-controls", "genn-fold-toggle", "genn_fold_", "genn-fold-body[hidden]", "id: \"runtime-behavior\"", "row(\"autoRecover\"", "row(\"offRescue\"", "row(\"skillChannel\""]) assert.ok(cl.includes(marker), marker);
  assert.ok(cl.includes("不会停用任何功能"));
  assert.ok(!cl.includes("className: \"genn-pill-hint\" }, \"即时生效\""), "runtime behavior must render through the fold header");
});
await test("release page belongs to this fork and never calls a legacy updater", async () => {
  const cl = read("client.js"), idx = read("index.js"), routes = read("lib/web-routes.js");
  assert.ok(!fs.existsSync(path.join(root, "lib/plugin-updater.js")));
  assert.ok(!fs.existsSync(path.join(root, "update-preferences.json")));
  for (const text of ["startUpdateScheduler", "DSH_NEXUS_LEGACY_UPDATE", "official-update.wscript"]) assert.ok(!idx.includes(text), text);
  for (const text of ["op: \"apply\"", "op: \"preferences\"", "autoInstall", "自动检查（", "升级 v", "安装中…"]) assert.ok(!cl.includes(text), text);
  for (const text of ["writePreferences", "autoInstall", "result.htmlUrl"]) assert.ok(!routes.includes(text), text);
  assert.ok(cl.includes('NEXUS_REPO_URL = "https://github.com/aileyuexuan/dsh-lingxu-nexus"'));
  for (const text of ["fetch(\"/genn/release-info\"", "data-genn-my-repo", "data-genn-my-link", "data-genn-release-source", "本地清单", "手动更新", "不访问旧项目"]) assert.ok(cl.includes(text), text);
  assert.ok(routes.includes("from \"./nexus-release.js\"") && routes.includes('path: "/genn/release-info"') && routes.includes("return sendJson(res, 410, applyUpdate())"));
});
await test("bundled release notes are local, version-matched and cover only this fork", async () => {
  const { checkUpdate, applyUpdate, NEXUS_REPOSITORY } = await import("../lib/nexus-release.js");
  const info = await checkUpdate();
  assert.equal(info.ok, true); assert.equal(info.currentVersion, pkg.version); assert.equal(info.latestVersion, pkg.version); assert.equal(info.hasUpdate, false); assert.equal(info.remoteChecked, false); assert.equal(info.canInstallAutomatically, false); assert.equal(info.repoUrl, NEXUS_REPOSITORY); assert.equal(info.visibility, "private");
  assert.ok(info.history.some((v) => v.version === pkg.version)); assert.ok(info.releaseNotes.changes.some((s) => s.includes("折叠"))); assert.ok(info.releaseNotes.changes.some((s) => s.includes("自有发布页")));
  const denied = applyUpdate(); assert.equal(denied.ok, false); assert.equal(denied.disabled, true); assert.equal(denied.applied, false);
  const manifest = JSON.parse(read("nexus-release.json")); assert.equal(manifest.version, pkg.version); assert.equal(manifest.repository, NEXUS_REPOSITORY);
});
await test("plugin module imports with renamed export", async () => { const idx = await import("../index.js"); assert.equal(idx.name, "dsh-lingxu-nexus"); });
const failed = results.filter((r) => !r.pass); const report = { engine: "lingxu-fusion/2", package: pkg.name, version: pkg.version, ranAt: new Date().toISOString(), total: results.length, passed: results.length - failed.length, failed: failed.length, results };
fs.writeFileSync(path.join(root, "test-results.json"), JSON.stringify(report, null, 2) + "\n"); console.log(`${report.passed}/${report.total} passed`); process.exitCode = failed.length ? 1 : 0;
