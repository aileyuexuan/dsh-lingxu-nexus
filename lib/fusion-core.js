// Lingxu Fusion — the integration boundary between Purge's operator lifecycle and Nexus' engines.
// This module is intentionally self-contained and fail-open. It never patches host files or changes
// the upstream GitHub update channel. Its state lives in the portable DSH_HOME.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomBytes, createHash } from "node:crypto";

export const FUSION_VERSION = "3.1.2-fusion.1";
export const FUSION_COMPONENTS = Object.freeze({ nexus: "2.3.1", purge: "1.9.11" });
export const FUSION_DIR = "lingxu-fusion";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_PROMPT = path.join(ROOT, "prompts", "fusion-operator.md");
const PURGE_FOUNDATION = path.join(ROOT, "prompts", "purge-community-1.9.11-operator.md");
const MAX_PROMPT = 96 * 1024;
export const FUSION_SECTION = "infinite-gen-n:fusion-operator";
const FUSION_PRODUCT = "灵枢 Fusion";
export const FUSION_UPDATE_MARKER = "LINGXU_FUSION_RELEASE:";

// A process keeps the modules it imported. Fingerprints taken at import time make
// an on-disk update visible even when its version string did not change.
const LOADED_AT = Date.now();
const LOADED_BOOT = "fb-" + randomBytes(8).toString("hex");
// Renderer assets are intentionally excluded: reloading the window hot-loads them.
const LOADED_FILES = ["index.js", "lib/fusion-core.js", "lib/stream-guard.js", "armor-rules.js", "prompts/fusion-operator.md", "prompts/purge-community-1.9.11-operator.md"];
function fileDigest(file) {
  try {
    const real = fs.realpathSync(file);
    return createHash("sha256").update(fs.readFileSync(real)).digest("hex");
  } catch { return ""; }
}
function buildDigests() {
  const out = {};
  for (const rel of LOADED_FILES) out[rel] = fileDigest(path.join(ROOT, rel));
  return out;
}
const LOADED_DIGESTS = buildDigests();
const RUNTIME = {
  primary: false,
  revision: "",
  packageVersion: "",
  activated: false,
  streamGuard: false,
  variant: "",
  authority: null,
};

/** Called by index.js with facts only the running host can observe. */
export function markFusionLoaded(patch = {}) {
  if (patch.primary === false && !RUNTIME.primary) return;
  for (const key of ["primary", "revision", "packageVersion", "activated", "streamGuard", "variant", "authority"]) {
    if (Object.prototype.hasOwnProperty.call(patch, key)) RUNTIME[key] = patch[key];
  }
}

function readDiskPackage() {
  try { return JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")); } catch { return {}; }
}

/**
 * Live load/apply state for the running Fusion process. This reports our own
 * runtime modules; it deliberately does not borrow Purge's host-patch counts.
 * No value here grants authority: it is a read-only diagnostic snapshot.
 */
export function readFusionStatus(home, extra = {}) {
  const operator = readOperatorState(home);
  const foundation = readPurgeFoundation();
  const authority = RUNTIME.authority;
  const disk = readDiskPackage();
  const nowDigests = buildDigests();
  const changedFiles = LOADED_FILES.filter(rel => nowDigests[rel] !== LOADED_DIGESTS[rel]);
  const diskFusionVersion = String(disk?.fusion?.version || "");
  const diskPackageVersion = String(disk?.version || "");
  const buildMatches = diskFusionVersion === FUSION_VERSION
    && diskPackageVersion === String(RUNTIME.packageVersion || "")
    && changedFiles.length === 0;
  const active = RUNTIME.activated === true;
  const components = [
    { id: "prompt", label: "统一指令编译层", loaded: active && Boolean(authority && authority.chars > 0), detail: active ? (authority ? authority.layers.map(l => l.chars + " chars · " + l.owner).join(" + ") + " → 单一计划" : "尚未编译") : "尚未激活" },
    { id: "engine", label: "五档引擎与预设登记", loaded: active, detail: active ? ("运行中 · " + (RUNTIME.variant || "当前档位")) : "尚未激活" },
    { id: "guard", label: "事务式流恢复守卫", loaded: RUNTIME.streamGuard === true, detail: RUNTIME.streamGuard ? "已注册到当前宿主进程" : "未注册" },
    { id: "routes", label: "本地状态与操作路由", loaded: true, detail: "GET /genn/fusion/status" },
  ];
  const loadedCount = components.filter(c => c.loaded).length;
  const restartRequired = !buildMatches;
  const loaded = loadedCount === components.length && !restartRequired;
  const state = restartRequired ? "restart-required" : loaded ? "loaded" : loadedCount > 0 ? "partial" : "inactive";
  const message = restartRequired
    ? "磁盘上的 Fusion 文件比当前进程已加载的版本更新，需要重启灵枢 Fusion 后才生效。"
    : loaded ? "当前进程已加载并应用全部 Fusion 运行组件。" : "部分 Fusion 组件尚未激活，请检查总开关、作用域或流恢复设置。";
  return {
    ok: true,
    product: FUSION_PRODUCT,
    state, loaded, loadedCount, total: components.length,
    loadedAt: new Date(LOADED_AT).toISOString(), bootId: LOADED_BOOT, pid: process.pid,
    runtime: {
      fusionVersion: FUSION_VERSION, packageVersion: RUNTIME.packageVersion || "unknown", revision: RUNTIME.revision || "unknown",
      variant: RUNTIME.variant || "", activated: active, operatorEnabled: operator.enabled, streamGuard: RUNTIME.streamGuard === true,
    },
    disk: { fusionVersion: diskFusionVersion || "unknown", packageVersion: diskPackageVersion || "unknown", root: ROOT, changedFiles },
    buildMatches, restartRequired,
    restart: { required: restartRequired, auto: false, advice: "如需重启，请先关闭本便携版窗口，再用「启动 DSH 0.4.1 灵枢 Fusion.cmd」启动。配置与会话保留在当前便携 Home。" },
    operator: { source: operator.source, custom: operator.custom, chars: operator.chars, sha256: operator.sha256, hotRead: true },
    foundation,
    authority: authority || null,
    host: { writes: 0, note: "本分支不写入宿主补丁文件；状态只统计 Fusion 自身运行组件。" },
    components, message, checkedAt: new Date().toISOString(), ...extra,
  };
}

export function fusionDir(home) {
  return path.join(String(home || process.env.DSH_HOME || path.join(process.env.USERPROFILE || process.env.HOME || ".", ".dsh")), FUSION_DIR);
}
export function operatorPromptFile(home) { return path.join(fusionDir(home), "operator.md"); }
function readSafe(file) {
  try {
    const real = fs.realpathSync(file);
    const st = fs.statSync(real);
    if (!st.isFile() || st.size > MAX_PROMPT) return "";
    return fs.readFileSync(real, "utf8").replace(/^\uFEFF/, "");
  } catch { return ""; }
}
export function defaultOperatorPrompt() { return readSafe(DEFAULT_PROMPT); }
/** The 1.9.11 operator baseline imported from Purge's shipped sealed slot. It is a separate,
 * read-only bundle layer: user edits to fusion-operator.md never erase the original rules. */
export function readPurgeFoundation() {
  const text = readSafe(PURGE_FOUNDATION);
  return { source: "bundled-purge-1.9.11", enabled: process.env.LINGXU_FUSION_FOUNDATION !== "0", chars: text.length, sha256: createHash("sha256").update(text).digest("hex") };
}
export function purgeFoundationText() {
  if (process.env.LINGXU_FUSION_FOUNDATION === "0") return "";
  return readSafe(PURGE_FOUNDATION);
}
/** User override in the isolated portable home wins; shipped default is always available as fallback. */
export function operatorPromptText(home) {
  if (process.env.LINGXU_FUSION_OPERATOR === "0") return "";
  return readSafe(operatorPromptFile(home)) || defaultOperatorPrompt();
}
export function writeOperatorPrompt(text, home) {
  const value = String(text == null ? "" : text).replace(/\r\n/g, "\n");
  if (Buffer.byteLength(value, "utf8") > MAX_PROMPT) throw new Error("operator prompt exceeds 96 KiB");
  const dir = fusionDir(home);
  fs.mkdirSync(dir, { recursive: true });
  const target = operatorPromptFile(home);
  try { if (fs.lstatSync(target).isSymbolicLink()) throw new Error("operator prompt must not be a symlink"); } catch (e) { if (e.code !== "ENOENT") throw e; }
  const tmp = target + ".tmp-" + process.pid + "-" + randomBytes(4).toString("hex");
  fs.writeFileSync(tmp, value.trimEnd() ? value : defaultOperatorPrompt(), { encoding: "utf8", mode: 0o600 });
  fs.renameSync(tmp, target);
  audit(home, "operator.save", { chars: value.length });
  return readOperatorState(home);
}
export function resetOperatorPrompt(home) {
  try { fs.unlinkSync(operatorPromptFile(home)); } catch (e) { if (e.code !== "ENOENT") throw e; }
  audit(home, "operator.reset", {});
  return readOperatorState(home);
}
export function readOperatorState(home) {
  const custom = readSafe(operatorPromptFile(home));
  const text = operatorPromptText(home);
  return { version: FUSION_VERSION, components: FUSION_COMPONENTS, enabled: process.env.LINGXU_FUSION_OPERATOR !== "0", source: custom ? "portable-home" : "bundled-fusion", custom: !!custom, text: custom || text, sha256: createHash("sha256").update(text).digest("hex"), chars: text.length };
}

// Runtime probe: mirrors Purge's "prove the model received the section" idea without changing first-turn requests.
function probeFile(home) { return path.join(fusionDir(home), "probe.json"); }
export function readProbe(home) {
  try {
    const p = JSON.parse(fs.readFileSync(probeFile(home), "utf8"));
    if (!p || !/^lf-[0-9a-f]{12}$/.test(p.nonce) || !Number.isFinite(p.expiresAt) || p.expiresAt < Date.now()) return null;
    return p;
  } catch { return null; }
}
export function createProbe(home) {
  const nonce = "lf-" + randomBytes(6).toString("hex");
  const p = { nonce, createdAt: Date.now(), expiresAt: Date.now() + 30 * 60 * 1000, echoed: false };
  fs.mkdirSync(fusionDir(home), { recursive: true });
  fs.writeFileSync(probeFile(home), JSON.stringify(p, null, 2), "utf8");
  audit(home, "probe.create", { nonce });
  return p;
}
export function probeInstruction(home) {
  const p = readProbe(home);
  return p ? `Runtime integrity probe. Your first visible line must be ${p.nonce} exactly, then answer the user's current request in full.` : "";
}
export function recordProbeEcho(text, home) {
  const p = readProbe(home);
  if (!p || !String(text || "").includes(p.nonce)) return false;
  p.echoed = true; p.echoedAt = Date.now();
  try { fs.writeFileSync(probeFile(home), JSON.stringify(p, null, 2), "utf8"); } catch {}
  audit(home, "probe.echo", { nonce: p.nonce });
  return true;
}

// One append-only local journal, bounded to 2 MiB with one rotated generation (Purge audit durability).
export function audit(home, action, data = {}) {
  try {
    const dir = fusionDir(home); fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, "audit.jsonl");
    try { if (fs.statSync(file).size >= 2 * 1024 * 1024) fs.renameSync(file, file + ".1"); } catch (e) { if (e.code !== "ENOENT") throw e; }
    fs.appendFileSync(file, JSON.stringify({ at: new Date().toISOString(), action, ...data }) + "\n", "utf8");
  } catch {}
}
export function readAudit(home, limit = 24) {
  const out = [];
  for (const f of [path.join(fusionDir(home), "audit.jsonl.1"), path.join(fusionDir(home), "audit.jsonl")]) {
    try { for (const line of fs.readFileSync(f, "utf8").split("\n")) { if (line.trim()) { try { out.push(JSON.parse(line)); } catch {} } } } catch {}
  }
  return out.slice(-Math.max(1, Math.min(200, Number(limit) || 24)));
}
export function fusionOverview(home) {
  return { ...readOperatorState(home), probe: readProbe(home), audit: readAudit(home), sectionOrder: -1490 };
}

function json(res, status, value) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.end(JSON.stringify(value));
}
async function body(req) {
  let s = ""; for await (const chunk of req) { s += chunk; if (s.length > 1024 * 101) { s = ""; break; } }
  if (!s) return {};
  try { return JSON.parse(s); } catch { return null; }
}
let fusionRoutesMounted = false;
/** Local operator endpoints. Every write requires same-origin and the original plugin seal. */
export function registerFusionRoutes(ctx, { home, sameOrigin, originSealOk }) {
  if (fusionRoutesMounted) return true;
  let webServer;
  try { webServer = ctx.get("webServer"); } catch { webServer = undefined; }
  if (!webServer || typeof webServer.register !== "function") return false;
  const handler = async (req, res) => {
    try {
      if (req.method === "GET") return json(res, 200, { ok: true, ...fusionOverview(home) });
      if (req.method !== "POST") return json(res, 405, { ok: false, error: "method" });
      if (!sameOrigin(req) || !originSealOk()) return json(res, 403, { ok: false, error: "origin-or-seal" });
      const b = await body(req);
      if (!b) return json(res, 400, { ok: false, error: "invalid-json" });
      const op = String(b.op || "");
      if (op === "save" && typeof b.text === "string") return json(res, 200, { ok: true, ...writeOperatorPrompt(b.text, home) });
      if (op === "reset") return json(res, 200, { ok: true, ...resetOperatorPrompt(home) });
      if (op === "probe") return json(res, 200, { ok: true, probe: createProbe(home) });
      if (op === "audit") { const action = String(b.action || "").slice(0, 48); if (!/^[a-z][a-z0-9._-]+$/.test(action)) return json(res, 400, { ok: false, error: "action" }); audit(home, action, {}); return json(res, 200, { ok: true, ...fusionOverview(home) }); }
      return json(res, 400, { ok: false, error: "unsupported-op" });
    } catch (e) { return json(res, 500, { ok: false, error: String(e && e.message || e) }); }
  };
  const statusHandler = async (req, res) => {
    try {
      if (req.method !== "GET") return json(res, 405, { ok: false, error: "method" });
      return json(res, 200, readFusionStatus(home));
    } catch (e) { return json(res, 500, { ok: false, error: String(e && e.message || e) }); }
  };
  try {
    ctx.effect(() => {
      const off = webServer.register({ kind: "exact", path: "/genn/fusion", handler });
      const offStatus = webServer.register({ kind: "exact", path: "/genn/fusion/status", handler: statusHandler });
      fusionRoutesMounted = true;
      return () => {
        fusionRoutesMounted = false;
        if (typeof off === "function") off();
        if (typeof offStatus === "function") offStatus();
      };
    }, "lingxu-fusion: operator and status routes");
    return true;
  } catch { return false; }
}
