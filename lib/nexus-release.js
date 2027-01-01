// Lingxu Nexus updater: GitHub Releases -> checksum -> bounded extraction -> verified swap.
// Tokens are used only in memory as Authorization headers and are never returned or logged.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export const NEXUS_PACKAGE = "dsh-lingxu-nexus";
export const NEXUS_REPO_SLUG = "aileyuexuan/dsh-lingxu-nexus";
export const NEXUS_REPOSITORY = "https://github.com/" + NEXUS_REPO_SLUG;
export const NEXUS_RELEASES = NEXUS_REPOSITORY + "/releases";
export const NEXUS_UPDATE_SOURCE = "github-release";
export const NEXUS_UPDATE_INTERVALS = [1, 3, 6, 12, 24];
const API_ROOT = "https://api.github.com/repos/" + NEXUS_REPO_SLUG;
const TAG_RE = /^v(\d+\.\d+\.\d+)$/;
const MAX_ASSET_BYTES = 50 * 1024 * 1024;
const MAX_EXTRACT_BYTES = 64 * 1024 * 1024;
const MAX_EXTRACT_FILES = 2000;
const NET_TIMEOUT_MS = 15000;
const DOWNLOAD_TIMEOUT_MS = 120000;
const LIST_TTL_MS = 5 * 60 * 1000;
const DOWNLOAD_HOSTS = new Set(["api.github.com", "github.com", "objects.githubusercontent.com", "release-assets.githubusercontent.com", "raw.githubusercontent.com"]);
let releaseCache = { at: 0, value: null, release: null };
let installInFlight = null;

export function defaultHome(env = process.env) {
  const explicit = String((env && env.DSH_HOME) || "").trim();
  return explicit ? path.resolve(explicit) : path.join(os.homedir(), ".dsh");
}
export function stateDir(home = defaultHome()) { return path.join(home, NEXUS_PACKAGE); }
export function pluginRoot() { return fs.realpathSync(path.resolve(fileURLToPath(new URL("../", import.meta.url)))); }
/** A Fusion installation is a distinct local distribution: upstream Nexus artifacts
 * may be checked, downloaded for migration and backed up, but never swapped over it. */
export function isFusionInstall(root = pluginRoot()) {
  try { return fs.existsSync(path.join(path.resolve(root), "lib", "fusion-core.js")); } catch { return false; }
}
export const FUSION_UPDATE_PROTECTED = "本地融合版保留独立的执行面、规则与界面；GitHub 官方 Nexus 包不会自动替换它。更新检查、仓库链接、发布校验与备份回滚仍保留，迁移请使用对应的 Fusion 发布包。";
/** Only a maintenance release published with this exact marker may replace Fusion. */
export function isFusionRelease(body) {
  return /<!--\s*LINGXU_FUSION_RELEASE:(\d+\.\d+\.\d+-fusion\.\d+)\s*-->/.test(String(body || ""));
}
function readJson(file, fallback = null) { try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return fallback; } }
function writeJsonAtomic(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + ".tmp-" + process.pid + "-" + Date.now();
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2) + "\n", { encoding: "utf8", mode: 0o600 });
  fs.renameSync(tmp, file);
}
export function localVersion() {
  const pkg = readJson(new URL("../package.json", import.meta.url), {});
  return String((pkg && pkg.version) || "0.0.0");
}
function localManifest() { return readJson(new URL("../nexus-release.json", import.meta.url), null); }
function fail(code, message) { const e = new Error(message); e.code = code; return e; }
function errorResult(e) { return { code: String((e && e.code) || "update-error"), message: String((e && e.message) || e || "更新操作失败") }; }
function nowIso(now) { return new Date(now).toISOString(); }

/* ---------------- Strict stable-semver comparison ---------------- */
export function compareVersions(a, b) {
  const parse = (v) => { const m = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/.exec(String(v || "").trim()); return m ? { core: [+m[1], +m[2], +m[3]], pre: m[4] || "" } : null; };
  const A = parse(a), B = parse(b);
  if (!A || !B) return NaN;
  for (let i = 0; i < 3; i += 1) if (A.core[i] !== B.core[i]) return A.core[i] > B.core[i] ? 1 : -1;
  if (!A.pre || !B.pre) return A.pre === B.pre ? 0 : A.pre ? -1 : 1;
  const pa = A.pre.split("."), pb = B.pre.split(".");
  for (let i = 0; i < Math.max(pa.length, pb.length); i += 1) {
    if (pa[i] === undefined) return -1;
    if (pb[i] === undefined) return 1;
    const na = /^\d+$/.test(pa[i]), nb = /^\d+$/.test(pb[i]);
    if (na && nb && Number(pa[i]) !== Number(pb[i])) return Number(pa[i]) > Number(pb[i]) ? 1 : -1;
    if (na !== nb) return na ? -1 : 1;
    if (pa[i] !== pb[i]) return pa[i] > pb[i] ? 1 : -1;
  }
  return 0;
}

/* ---------------- Preferences and local-only authorization ---------------- */
function normalizePreferences(raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  const intervalHours = NEXUS_UPDATE_INTERVALS.includes(Number(r.intervalHours)) ? Number(r.intervalHours) : 6;
  return { autoCheck: r.autoCheck !== false, autoInstall: r.autoInstall === true, intervalHours };
}
export function readPreferences(home = defaultHome()) { return normalizePreferences(readJson(path.join(stateDir(home), "update-preferences.json"), {})); }
export function writePreferences(patch = {}, { home = defaultHome() } = {}) {
  const next = normalizePreferences(readPreferences(home));
  if (Object.prototype.hasOwnProperty.call(patch, "autoCheck")) next.autoCheck = patch.autoCheck === true;
  if (Object.prototype.hasOwnProperty.call(patch, "autoInstall")) next.autoInstall = patch.autoInstall === true;
  if (Object.prototype.hasOwnProperty.call(patch, "intervalHours")) {
    if (!NEXUS_UPDATE_INTERVALS.includes(Number(patch.intervalHours))) throw fail("invalid-interval", "自动检查间隔只能是 1 / 3 / 6 / 12 / 24 小时。");
    next.intervalHours = Number(patch.intervalHours);
  }
  writeJsonAtomic(path.join(stateDir(home), "update-preferences.json"), next);
  return next;
}
function envToken(env = process.env) {
  for (const key of ["LINGXU_GITHUB_TOKEN", "GITHUB_TOKEN", "GH_TOKEN"]) {
    const value = String((env && env[key]) || "").trim();
    if (value) return value;
  }
  return "";
}
function tokenFile(home) { return path.join(stateDir(home), "update-credential.json"); }
function storedToken(home) { const raw = readJson(tokenFile(home), {}); return String((raw && raw.token) || "").trim(); }
function resolveToken({ home = defaultHome(), env = process.env } = {}) {
  const fromEnv = envToken(env);
  if (fromEnv) return fromEnv;
  return storedToken(home);
}
export function authState({ home = defaultHome(), env = process.env } = {}) {
  if (envToken(env)) return { configured: true, mode: "env", canClearStored: false };
  if (storedToken(home)) return { configured: true, mode: "stored", canClearStored: true };
  return { configured: false, mode: "none", canClearStored: false };
}
export function saveAuthToken(token, { home = defaultHome() } = {}) {
  const value = String(token || "").trim();
  if (!/^[\x21-\x7e]{20,512}$/.test(value)) throw fail("invalid-token", "访问令牌格式不正确。请粘贴具有该私有仓库读取权限的 GitHub 令牌；内容不会回显。");
  writeJsonAtomic(tokenFile(home), { token: value, savedAt: new Date().toISOString() });
  releaseCache = { at: 0, value: null, release: null };
  return authState({ home, env: {} });
}
export function clearAuthToken({ home = defaultHome() } = {}) {
  try { fs.rmSync(tokenFile(home), { force: true }); } catch {}
  releaseCache = { at: 0, value: null, release: null };
  return authState({ home, env: {} });
}

/* ---------------- GitHub-only HTTPS transport ---------------- */
function authHeaders(url, token, accept) {
  const headers = { accept: accept || "application/vnd.github+json", "x-github-api-version": "2022-11-28", "user-agent": NEXUS_PACKAGE + "/" + localVersion() };
  if (token && new URL(url).hostname === "api.github.com") headers.authorization = "Bearer " + token;
  return headers;
}
function statusError(status, hasToken, headers) {
  if (status === 401) return fail("auth-rejected", "GitHub 拒绝了附加的访问令牌（HTTP 401）。可移除该令牌并使用公开通道。");
  if (status === 403) return fail("rate-limited", (headers && headers.get("x-ratelimit-remaining") === "0") ? "GitHub 匿名 API 速率限制已到，请稍后重试。" : "GitHub 暂时拒绝访问（HTTP 403），请稍后重试。");
  if (status === 404) return fail("release-not-found", "没有找到对应的 GitHub Release 或发行资产（HTTP 404）。");
  if (status === 429) return fail("rate-limited", "GitHub 请求过于频繁，请稍后重试。");
  return fail("github-http-" + status, "GitHub 返回 HTTP " + status + "，本次更新操作未完成。");
}
export async function fetchGithubBuffer(url, { token = "", fetchImpl = globalThis.fetch, timeout = NET_TIMEOUT_MS, maxBytes = MAX_ASSET_BYTES, accept = "", redirects = 0 } = {}) {
  if (typeof fetchImpl !== "function") throw fail("network-unavailable", "当前运行环境没有可用的 HTTPS 请求实现。");
  let current;
  try { current = new URL(url); } catch { throw fail("invalid-update-url", "更新地址不是有效的 HTTPS 地址。"); }
  if (current.protocol !== "https:" || !DOWNLOAD_HOSTS.has(current.hostname) || (current.port && current.port !== "443")) throw fail("untrusted-update-host", "更新通道只允许访问 GitHub 官方 HTTPS 主机。");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    let res;
    try { res = await fetchImpl(current.href, { method: "GET", redirect: "manual", headers: authHeaders(current.href, token, accept), signal: ctrl.signal }); }
    catch (e) { throw fail(e && e.name === "AbortError" ? "network-timeout" : "network-error", e && e.name === "AbortError" ? "连接 GitHub 超时，请稍后重试。" : "无法连接 GitHub，请检查网络或代理设置。"); }
    const status = Number(res && res.status) || 0;
    if ([301, 302, 303, 307, 308].includes(status)) {
      if (redirects >= 5) throw fail("too-many-redirects", "GitHub 下载重定向次数过多，已中止。");
      const location = res.headers && typeof res.headers.get === "function" ? res.headers.get("location") : "";
      if (!location) throw fail("invalid-redirect", "GitHub 返回的重定向缺少地址。");
      let next;
      try { next = new URL(location, current).href; } catch { throw fail("invalid-redirect", "GitHub 返回了无效的重定向地址。"); }
      clearTimeout(timer);
      return await fetchGithubBuffer(next, { token, fetchImpl, timeout, maxBytes, accept, redirects: redirects + 1 });
    }
    if (!res || status < 200 || status >= 300) throw statusError(status, Boolean(token), res && res.headers);
    const declared = Number(res.headers && typeof res.headers.get === "function" ? res.headers.get("content-length") : 0);
    if (Number.isFinite(declared) && declared > maxBytes) throw fail("asset-too-large", "更新资产超过允许的大小上限。");
    let buf;
    try { buf = Buffer.from(await res.arrayBuffer()); } catch (e) { throw fail(e && e.name === "AbortError" ? "network-timeout" : "download-interrupted", "读取更新内容时连接中断，请重试。"); }
    if (buf.length > maxBytes) throw fail("asset-too-large", "下载内容超过允许的大小上限。");
    return buf;
  } finally { clearTimeout(timer); }
}

/* ---------------- Release discovery ---------------- */
function assetDigest(asset) { const m = /^sha256:([a-f0-9]{64})$/i.exec(String((asset && asset.digest) || "").trim()); return m ? m[1].toLowerCase() : ""; }
export function releaseFromApi(row) {
  if (!row || row.draft || row.prerelease) return null;
  const m = TAG_RE.exec(String(row.tag_name || ""));
  if (!m) return null;
  const version = m[1], assets = Array.isArray(row.assets) ? row.assets : [];
  const pkg = assets.find((a) => a && a.name === NEXUS_PACKAGE + "-" + version + ".tgz");
  const sums = assets.find((a) => a && a.name === "SHA256SUMS.txt");
  if (!pkg || !sums || !Number.isSafeInteger(Number(pkg.id)) || Number(pkg.id) <= 0 || !Number.isSafeInteger(Number(sums.id)) || Number(sums.id) <= 0) return null;
  if (!Number.isSafeInteger(Number(pkg.size)) || Number(pkg.size) <= 0 || Number(pkg.size) > MAX_ASSET_BYTES || !Number.isSafeInteger(Number(sums.size)) || Number(sums.size) <= 0 || Number(sums.size) > 256 * 1024) return null;
  const body = String(row.body || "");
  return {
    tag: "v" + version, version, title: String(row.name || ("灵枢核心 Fusion v" + version)).slice(0, 180), publishedAt: String(row.published_at || ""),
    htmlUrl: NEXUS_RELEASES + "/tag/v" + version, notes: body.slice(0, 12000), fusionRelease: isFusionRelease(body),
    packageAsset: { id: Number(pkg.id), name: pkg.name, size: Number(pkg.size), digest: assetDigest(pkg) },
    checksumAsset: { id: Number(sums.id), name: sums.name, size: Number(sums.size), digest: assetDigest(sums) },
  };
}
function publicRelease(r) {
  if (!r) return null;
  return { tagName: r.tag, version: r.version, releaseName: r.title, releaseTitle: r.title, publishedAt: r.publishedAt, htmlUrl: r.htmlUrl, releaseNotes: r.notes, notes: r.notes, assetName: r.packageAsset.name, assetSize: r.packageAsset.size, checksumName: r.checksumAsset.name, checksumSha256: r.packageAsset.digest || "", fusionRelease: r.fusionRelease === true, distribution: r.fusionRelease === true ? "lingxu-fusion" : "nexus-official" };
}
function baseStatus(currentVersion, home, env) {
  const manifest = localManifest();
  const protectedBuild = isFusionInstall();
  return { source: NEXUS_UPDATE_SOURCE, currentVersion, repoSlug: NEXUS_REPO_SLUG, repoUrl: NEXUS_REPOSITORY, releasesUrl: NEXUS_RELEASES, commitsUrl: NEXUS_REPOSITORY + "/commits/main", visibility: "public", access: "anonymous", updateMode: "managed", canInstallAutomatically: !protectedBuild, fusionProtected: protectedBuild, auth: authState({ home, env }), preferences: readPreferences(home), history: manifest && Array.isArray(manifest.history) ? manifest.history.slice() : [] };
}
export async function listReleases({ home = defaultHome(), env = process.env, fetchImpl = globalThis.fetch, timeout = NET_TIMEOUT_MS } = {}) {
  const token = resolveToken({ home, env });
  const buf = await fetchGithubBuffer(API_ROOT + "/releases?per_page=30", { token, fetchImpl, timeout, maxBytes: 1024 * 1024 });
  let rows;
  try { rows = JSON.parse(buf.toString("utf8")); } catch { throw fail("invalid-github-response", "GitHub Releases 返回了无法解析的数据。"); }
  if (!Array.isArray(rows)) throw fail("invalid-github-response", "GitHub Releases 返回格式不正确。");
  return rows.map(releaseFromApi).filter(Boolean).sort((a, b) => compareVersions(b.version, a.version));
}
export function resetReleaseCache() { releaseCache = { at: 0, value: null, release: null }; }

export async function checkUpdate({ fresh = false, home = defaultHome(), env = process.env, fetchImpl = globalThis.fetch, now = Date.now() } = {}) {
  const currentVersion = localVersion();
  const base = baseStatus(currentVersion, home, env);
  if (!fresh && releaseCache.value && now - releaseCache.at < LIST_TTL_MS) return Object.assign({}, releaseCache.value, { cached: true, auth: base.auth, preferences: base.preferences });
  try {
    const releases = await listReleases({ home, env, fetchImpl });
    const latest = releases[0] || null;
    const checkedAt = nowIso(now);
    let value;
    if (!latest) {
      value = Object.assign({}, base, { ok: true, cached: false, remoteChecked: true, checkedAt, latestVersion: null, hasUpdate: false, noPublishedReleases: true, message: "仓库尚未发布正式版本。维护者发布 GitHub Release 后，此处会自动显示更新。", history: base.history });
    } else {
      const cmp = compareVersions(latest.version, currentVersion);
      const hasUpdate = Number.isFinite(cmp) && cmp > 0;
      const localHistory = base.history;
      const canReplace = !base.fusionProtected || latest.fusionRelease === true;
      value = Object.assign({}, base, { canInstallAutomatically: canReplace, ok: true, cached: false, remoteChecked: true, checkedAt, latestVersion: latest.version, hasUpdate, upToDate: !hasUpdate, installedNewer: Number.isFinite(cmp) && cmp < 0, release: publicRelease(latest), history: localHistory, message: hasUpdate ? (canReplace ? ("发现灵枢 Fusion 新版本 v" + latest.version + "；下载、校验并安装后，须重启当前便携版生效。") : ("上游发现新版本 v" + latest.version + "；非 Fusion 发行包不会替换当前融合版。" + FUSION_UPDATE_PROTECTED)) : (Number.isFinite(cmp) && cmp < 0 ? "当前融合版高于仓库最新正式版。" : "已是最新融合正式版本。") });
    }
    releaseCache = { at: now, value, release: latest };
    return value;
  } catch (e) {
    const error = errorResult(e);
    releaseCache = { at: 0, value: null, release: null };
    return Object.assign({}, base, { ok: false, cached: false, remoteChecked: false, checkedAt: nowIso(now), error: error.code, message: error.message, hasUpdate: false, latestVersion: null, history: base.history });
  }
}

/* ---------------- Checksums, bounded extraction, verification ---------------- */
export function parseChecksums(text, fileName) {
  let found = "";
  for (const line of String(text || "").split(/\r?\n/)) {
    const m = /^([a-fA-F0-9]{64})\s+[*]?(.+?)\s*$/.exec(line);
    if (!m || m[2].replace(/^\.\//, "") !== fileName) continue;
    const value = m[1].toLowerCase();
    if (found && found !== value) throw fail("ambiguous-checksum", "校验文件中同一安装包存在冲突的 SHA-256。");
    found = value;
  }
  return found;
}
export function sha256Hex(buffer) { return crypto.createHash("sha256").update(buffer).digest("hex"); }
function tarString(buf, start, len) { let end = start; while (end < start + len && buf[end] !== 0) end += 1; return buf.subarray(start, end).toString("utf8"); }
function paxRecords(buf) {
  const out = {};
  for (let pos = 0; pos < buf.length;) {
    let sp = pos; while (sp < buf.length && buf[sp] !== 0x20) sp += 1;
    if (sp >= buf.length) break;
    const length = Number.parseInt(buf.subarray(pos, sp).toString("ascii"), 10);
    if (!Number.isSafeInteger(length) || length <= sp - pos + 1 || pos + length > buf.length) throw fail("invalid-package-archive", "更新包的 PAX 扩展头无效。");
    const body = buf.subarray(sp + 1, pos + length - 1).toString("utf8");
    const eq = body.indexOf("=");
    if (eq > 0) out[body.slice(0, eq)] = body.slice(eq + 1);
    pos += length;
  }
  return out;
}
/** Pure-Node extraction for npm-pack USTAR/PAX archives. No links, traversal, or oversized members are accepted. */
export function extractTgzToDir(gz, destDir) {
  if (!Buffer.isBuffer(gz)) gz = Buffer.from(gz);
  const gzLimit = MAX_ASSET_BYTES + 1024;
  if (gz.length < 18 || gz.length > gzLimit || gz[0] !== 0x1f || gz[1] !== 0x8b) throw fail("invalid-package-archive", "下载的更新包不是有效的 gzip/.tgz 文件。");
  let tar;
  try { tar = zlib.gunzipSync(gz, { maxOutputLength: MAX_EXTRACT_BYTES }); }
  catch (e) { throw fail("invalid-package-archive", "更新包解压失败或展开后超过安全上限。"); }
  if (tar.length > MAX_EXTRACT_BYTES) throw fail("invalid-package-archive", "更新包展开后超过安全上限。");
  const destRoot = path.resolve(destDir);
  fs.rmSync(destRoot, { recursive: true, force: true });
  fs.mkdirSync(destRoot, { recursive: true });
  let offset = 0, paxPath = "", longPath = "", written = 0, total = 0;
  const seen = new Set();
  while (offset + 512 <= tar.length) {
    const hdr = tar.subarray(offset, offset + 512); offset += 512;
    if (hdr.every((b) => b === 0)) break;
    const octal = (start, len) => { const text = tarString(hdr, start, len).trim(); return text ? (/^[0-7]+$/.test(text) ? Number.parseInt(text, 8) : NaN) : 0; };
    let stored = 0; for (let i = 0; i < 512; i += 1) stored += (i >= 148 && i < 156) ? 32 : hdr[i];
    const declared = octal(148, 8), size = octal(124, 12);
    const padded = Math.ceil(size / 512) * 512;
    if (!Number.isSafeInteger(declared) || declared !== stored || !Number.isSafeInteger(size) || size < 0 || offset + padded > tar.length) throw fail("invalid-package-archive", "更新包 tar 头校验失败或内容被截断。");
    const type = hdr[156] ? String.fromCharCode(hdr[156]) : "0";
    const data = tar.subarray(offset, offset + size); offset += padded;
    if (type === "x" || type === "g") { const rec = paxRecords(data); if (rec.path && type === "x") paxPath = rec.path; if (rec.linkpath && type === "x") throw fail("unsupported-package-member", "更新包包含链接或特殊文件，已拒绝安装。"); continue; }
    if (type === "L") { longPath = data.toString("utf8").replace(/\0+$/, ""); continue; }
    const headerName = tarString(hdr, 0, 100), prefix = tarString(hdr, 345, 155);
    let fullName = paxPath || longPath || (prefix ? prefix + "/" + headerName : headerName); paxPath = ""; longPath = "";
    fullName = fullName.replace(/\\/g, "/");
    if (fullName.startsWith("/") || /^[A-Za-z]:/.test(fullName)) throw fail("unsafe-package-path", "更新包包含绝对路径，已拒绝安装。");
    const segments = fullName.split("/");
    if (segments.some((s) => s === "..")) throw fail("unsafe-package-path", "更新包包含越界路径，已拒绝安装。");
    if (segments[0] !== "package") throw fail("invalid-package-layout", "更新包顶层必须且只能是 package/。");
    const rel = segments.slice(1).filter((s) => s && s !== ".").join("/");
    if (type === "5") continue;
    if (type !== "0" && type !== "\0") throw fail("unsupported-package-member", "更新包包含链接或特殊文件，已拒绝安装。");
    if (!rel) throw fail("invalid-package-layout", "更新包包含无效文件名。");
    if (seen.has(rel)) throw fail("duplicate-package-member", "更新包包含重复文件，已拒绝安装。");
    seen.add(rel); total += size; written += 1;
    if (written > MAX_EXTRACT_FILES || total > MAX_EXTRACT_BYTES) throw fail("package-too-large", "更新包包含过多文件或超过解压上限。");
    const outPath = path.resolve(destRoot, ...rel.split("/"));
    if (!outPath.startsWith(destRoot + path.sep)) throw fail("unsafe-package-path", "更新包包含越界路径，已拒绝安装。");
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, data, { flag: "wx", mode: 0o644 });
  }
  if (!written || !fs.existsSync(path.join(destRoot, "package.json"))) throw fail("invalid-package-layout", "更新包中没有有效的 package.json。");
}
export function validatePackage(root, expectedVersion) {
  const pj = readJson(path.join(root, "package.json"), null);
  if (!pj || pj.name !== NEXUS_PACKAGE || pj.version !== expectedVersion || !pj.dsh || pj.dsh.id !== NEXUS_PACKAGE || pj.dsh.version !== expectedVersion) throw fail("package-identity-mismatch", "更新包的名称或版本与 GitHub Release 不一致，已拒绝安装。");
  for (const rel of ["index.js", "client.js", "nexus-seal.json", "lib/nexus-release.js", "THIRD-PARTY-MIT-LICENSE.txt"]) if (!fs.existsSync(path.join(root, rel))) throw fail("package-layout-incomplete", "更新包缺少必要运行文件：" + rel);
  const seal = readJson(path.join(root, "nexus-seal.json"), null);
  if (!seal || seal.version !== expectedVersion) throw fail("package-seal-mismatch", "更新包的签名清单版本不匹配，已拒绝安装。");
  return pj;
}
function pruneBackups(dir, keep = 3) {
  try { const names = fs.readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort(); for (const name of names.slice(0, Math.max(0, names.length - keep))) fs.rmSync(path.join(dir, name), { recursive: true, force: true }); } catch {}
}

/* ---------------- Verified extraction and installation ---------------- */
export async function applyUpdate({ version = "", home = defaultHome(), env = process.env, fetchImpl = globalThis.fetch, now = Date.now, trace = () => {}, installRoot = "" } = {}) {
  if (installInFlight) return { ok: false, applied: false, busy: true, error: "update-in-progress", message: "已有更新任务正在进行，请等待本次操作完成。" };
  installInFlight = (async () => {
    const checked = await checkUpdate({ fresh: true, home, env, fetchImpl, now: now() });
    if (!checked.ok) return Object.assign({}, checked, { applied: false });
    const release = releaseCache.release;
    if (!release || checked.latestVersion !== release.version) return { ok: false, applied: false, error: "no-update", message: "仓库当前没有已发布的正式版本。" };
    if (version && String(version).replace(/^v/, "") !== release.version) return { ok: false, applied: false, error: "version-mismatch", message: "目标版本与最新正式版不一致，请重新检查更新。" };
    if (!checked.hasUpdate) return { ok: true, applied: false, upToDate: !checked.installedNewer, installedVersion: checked.currentVersion, version: checked.currentVersion, message: checked.message };
    if (isFusionInstall(installRoot || pluginRoot()) && release.fusionRelease !== true) return { ok: true, applied: false, protected: true, installedVersion: checked.currentVersion, latestVersion: checked.latestVersion, version: checked.currentVersion, error: "fusion-update-protected", message: FUSION_UPDATE_PROTECTED };
    const token = resolveToken({ home, env });
    const asset = release.packageAsset, sumsAsset = release.checksumAsset;
    trace("update-download-start", "v" + release.version + " " + asset.name);
    let checksumRaw, packageRaw;
    try {
      checksumRaw = await fetchGithubBuffer(API_ROOT + "/releases/assets/" + sumsAsset.id, { token, fetchImpl, maxBytes: 256 * 1024, timeout: NET_TIMEOUT_MS, accept: "application/octet-stream" });
      if (sumsAsset.digest && sha256Hex(checksumRaw) !== sumsAsset.digest) throw fail("checksum-asset-digest-mismatch", "SHA256SUMS.txt 与 GitHub 记录的摘要不一致。");
      if (checksumRaw.length !== sumsAsset.size) throw fail("checksum-asset-size-mismatch", "SHA256SUMS.txt 的大小与 GitHub 发布的资产记录不一致，已中止安装。");
      const expected = parseChecksums(checksumRaw.toString("utf8"), asset.name);
      if (!expected) throw fail("checksum-missing", "SHA256SUMS.txt 中没有该安装包的 SHA-256，已拒绝安装。");
      if (asset.digest && asset.digest !== expected) throw fail("checksum-metadata-mismatch", "发布资产摘要与 SHA256SUMS.txt 不一致，已拒绝安装。");
      release.expectedSha256 = expected;
      trace("update-download", asset.name + " " + asset.size + " bytes");
      packageRaw = await fetchGithubBuffer(API_ROOT + "/releases/assets/" + asset.id, { token, fetchImpl, maxBytes: MAX_ASSET_BYTES, timeout: DOWNLOAD_TIMEOUT_MS, accept: "application/octet-stream" });
      if (packageRaw.length !== asset.size) throw fail("asset-size-mismatch", "下载大小与发布的资产大小不一致，已中止安装。");
      const actual = sha256Hex(packageRaw);
      if (actual !== expected) throw fail("sha256-mismatch", "安装包 SHA-256 校验失败，已拒绝安装且未改动现有文件。");
      trace("update-verify", "sha256-ok " + actual);
    } catch (e) {
      const er = errorResult(e);
      return { ok: false, applied: false, error: er.code, message: er.message, version: release.version };
    }
    const state = stateDir(home), artifactDir = path.join(state, "downloads", "v" + release.version);
    const artifactFile = path.join(artifactDir, asset.name), stagedRoot = path.join(artifactDir, "extracted");
    let backupDir = "";
    const root = path.resolve(installRoot || pluginRoot());
    try {
      fs.mkdirSync(artifactDir, { recursive: true });
      fs.writeFileSync(artifactFile, packageRaw, { mode: 0o600 });
      extractTgzToDir(packageRaw, stagedRoot);
      validatePackage(stagedRoot, release.version);
      const currentPkg = readJson(path.join(root, "package.json"), null);
      if (!currentPkg || currentPkg.name !== NEXUS_PACKAGE || !currentPkg.dsh || currentPkg.dsh.id !== NEXUS_PACKAGE) throw fail("install-root-invalid", "当前安装目录不是灵枢核心插件，已中止覆盖。");
      const stamp = nowIso(now()).replace(/[:.]/g, "-");
      const backups = path.join(state, "backups");
      fs.mkdirSync(backups, { recursive: true });
      backupDir = path.join(backups, stamp + "-from-v" + currentPkg.version);
      for (let n = 2; fs.existsSync(backupDir); n += 1) backupDir = path.join(backups, stamp + "-" + n + "-from-v" + currentPkg.version);
      trace("update-install", "v" + currentPkg.version + " -> v" + release.version);
      fs.renameSync(root, backupDir);
      try {
        fs.cpSync(stagedRoot, root, { recursive: true, force: false, errorOnExist: true });
        validatePackage(root, release.version);
      } catch (installError) {
        try { fs.rmSync(root, { recursive: true, force: true }); } catch {}
        try { fs.renameSync(backupDir, root); }
        catch (renameError) { try { fs.cpSync(backupDir, root, { recursive: true, force: true }); } catch (copyError) { throw fail("rollback-failed", "新版本安装失败，且自动恢复旧目录未完成；备份保留在 " + backupDir + "。"); } }
        trace("update-rollback", String((installError && installError.code) || installError));
        throw fail("install-rolled-back", "新版本安装或复核失败，已恢复为 v" + currentPkg.version + "。");
      }
      pruneBackups(backups, 3);
      trace("update-installed", "v" + release.version);
      return { ok: true, applied: true, updatedFrom: currentPkg.version, version: release.version, installedVersion: release.version, sha256: release.expectedSha256, backup: path.basename(backupDir), restartRequired: true, needsRestart: true, message: "已校验并安装 v" + release.version + "；重启 DSH 后载入新版本。旧版保留在备份目录，验证失败会自动恢复。" };
    } catch (e) {
      const er = errorResult(e);
      return { ok: false, applied: false, error: er.code, message: er.message, version: release.version };
    }
  })();
  try { return await installInFlight; } finally { installInFlight = null; }
}
export function applyUpdateLegacyMessage() { return "请使用新的更新中心下载、校验并安装版本。"; }

/* ---------------- Background auto-check / opt-in auto-install ---------------- */
export function readUpdateStatus(home = defaultHome()) { return readJson(path.join(stateDir(home), "update-status.json"), {}); }
function writeUpdateStatus(home, value) { try { writeJsonAtomic(path.join(stateDir(home), "update-status.json"), value); } catch {} }
export function startUpdateScheduler({ home = defaultHome(), env = process.env, fetchImpl = globalThis.fetch, trace = () => {}, initialDelayMs = 10000, intervalMs = 60000, now = Date.now, check = checkUpdate, apply = applyUpdate } = {}) {
  let stopped = false, timer = null, busy = false, first = true;
  const schedule = () => { if (stopped) return; timer = setTimeout(tick, first ? initialDelayMs : intervalMs); first = false; if (timer && typeof timer.unref === "function") timer.unref(); };
  async function tick() {
    if (stopped || busy) return;
    const prefs = readPreferences(home);
    if (!prefs.autoCheck) return schedule();
    // Only a successful check starts the interval. A failed check (including a
    // status written by an older build) must never silence the next attempt.
    const previous = readUpdateStatus(home), last = previous.ok === true ? (Date.parse(previous.lastCheckedAt || "") || 0) : 0;
    if (now() - last < prefs.intervalHours * 3600000) return schedule();
    busy = true;
    try {
      // check() consumes a numeric timestamp; apply() consumes the clock function for its own checkpoints.
      const stamp = now();
      const result = await check({ fresh: true, home, env, fetchImpl, now: stamp });
      const status = { lastCheckedAt: nowIso(stamp), currentVersion: result.currentVersion, ok: Boolean(result.ok), latestVersion: result.latestVersion || null, hasUpdate: Boolean(result.hasUpdate), error: result.error || "", message: result.message || "" };
      if (result.ok && result.hasUpdate) trace("update-available", "v" + result.latestVersion);
      if (!stopped && result.ok && result.hasUpdate && prefs.autoInstall && !result.canInstallAutomatically) {
        trace("update-auto-install-protected", "v" + result.latestVersion);
        status.autoInstall = { at: nowIso(stamp), ok: true, applied: false, protected: true, version: result.currentVersion, offeredVersion: result.latestVersion, error: "", message: FUSION_UPDATE_PROTECTED };
      } else if (!stopped && result.ok && result.hasUpdate && prefs.autoInstall) {
        trace("update-auto-install", "v" + result.latestVersion);
        const a = await apply({ home, env, fetchImpl, trace, now, version: result.latestVersion });
        status.autoInstall = { at: nowIso(stamp), ok: Boolean(a.ok), applied: Boolean(a.applied), version: a.version || result.latestVersion, error: a.error || "", message: a.message || "", restartRequired: Boolean(a.restartRequired) };
        trace("update-auto-install-result", (a.error ? "error " + a.error : "applied=" + Boolean(a.applied)));
      }
      if (!stopped) writeUpdateStatus(home, status);
    } catch (e) { if (!stopped) writeUpdateStatus(home, { lastCheckedAt: nowIso(now()), ok: false, error: "scheduler-error", message: String((e && e.message) || e) }); }
    finally { busy = false; schedule(); }
  }
  schedule();
  return () => { stopped = true; if (timer) clearTimeout(timer); };
}
