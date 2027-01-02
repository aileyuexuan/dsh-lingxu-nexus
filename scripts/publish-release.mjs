#!/usr/bin/env node
// Maintainer release publisher: verify local bytes -> draft GitHub Release -> upload -> verify -> publish.
// Usage: set LINGXU_GITHUB_TOKEN in the environment, then:
//   node scripts/publish-release.mjs --tgz ../../dist/dsh-lingxu-nexus-2.2.0.tgz
// The token is read from the environment and is never printed, persisted or placed in the release.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PACKAGE_ROOT = path.resolve(HERE, "..");
export const DEFAULT_REPOSITORY = "aileyuexuan/dsh-lingxu-nexus";
const MAX_ASSET_BYTES = 50 * 1024 * 1024;
const MAX_SUMS_BYTES = 256 * 1024;
const sha256 = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const isToken = (value) => /^[\x21-\x7e]{20,512}$/.test(String(value || ""));
const safeError = (error, token) => String((error && error.message) || error || "release failed").split(token || "\0").join("[redacted]");
const FUSION_VERSION_RE = /^(\d+\.\d+\.\d+)-fusion\.(\d+)$/;
const FUSION_MARKER_RE = /<!--\s*LINGXU_FUSION_RELEASE:(\d+\.\d+\.\d+-fusion\.\d+)\s*-->/g;
const FUSION_MARKER_ONE = /<!--\s*LINGXU_FUSION_RELEASE:(\d+\.\d+\.\d+-fusion\.\d+)\s*-->/;

/** Validate that package.json pins a Fusion version for this release and return it. */
export function fusionVersionFor(version, root = PACKAGE_ROOT) {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  const fusion = String((pkg.fusion && pkg.fusion.version) || "");
  const m = FUSION_VERSION_RE.exec(fusion);
  if (pkg.version !== version || !m || m[1] !== version) throw new Error(`package.json must declare fusion.version as ${version}-fusion.<n> matching the release version.`);
  return fusion;
}
export function fusionMarkerFor(version, root = PACKAGE_ROOT) {
  return `<!-- LINGXU_FUSION_RELEASE:${fusionVersionFor(version, root)} -->`;
}
/** Every published release body must carry the updater marker for the package's own Fusion version. */
export function verifyReleaseNotes(notes, version, root = PACKAGE_ROOT) {
  const fusion = fusionVersionFor(version, root);
  const found = [...String(notes || "").matchAll(FUSION_MARKER_RE)].map((m) => m[1]);
  if (!found.length || found.some((v) => v !== fusion)) throw new Error(`Release notes must carry the Fusion marker <!-- LINGXU_FUSION_RELEASE:${fusion} -->.`);
  return fusion;
}

/** Verify that the tgz, its sidecar SHA256SUMS.txt and the package identity agree. */
export function verifyReleaseAssets({ root = PACKAGE_ROOT, tgzPath, checksumsPath }) {
  if (!tgzPath) throw new Error("Missing --tgz path to the built release archive.");
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  if (pkg.name !== "dsh-lingxu-nexus" || !/^\d+\.\d+\.\d+$/.test(String(pkg.version || ""))) throw new Error("package.json must describe a stable dsh-lingxu-nexus version.");
  const version = pkg.version, tag = "v" + version, assetName = `${pkg.name}-${version}.tgz`;
  const fusion = fusionVersionFor(version, root);
  const resolvedTgz = path.resolve(tgzPath), resolvedSums = path.resolve(checksumsPath || path.join(path.dirname(resolvedTgz), "SHA256SUMS.txt"));
  if (path.basename(resolvedTgz) !== assetName) throw new Error(`Archive filename must be ${assetName}.`);
  const tgz = fs.readFileSync(resolvedTgz);
  if (tgz.length < 18 || tgz.length > MAX_ASSET_BYTES || tgz[0] !== 0x1f || tgz[1] !== 0x8b) throw new Error("The archive is not a bounded gzip/tgz file.");
  const tgzSha256 = sha256(tgz);
  const sums = fs.readFileSync(resolvedSums);
  if (sums.length <= 0 || sums.length > MAX_SUMS_BYTES) throw new Error("SHA256SUMS.txt is empty or too large.");
  const matches = sums.toString("utf8").split(/\r?\n/).map((line) => /^([a-fA-F0-9]{64})\s+[*]?(.+?)\s*$/.exec(line)).filter(Boolean).filter((m) => m[2].replace(/^\.\//, "") === assetName);
  if (!matches.length || matches.some((m) => m[1].toLowerCase() !== tgzSha256)) throw new Error("SHA256SUMS.txt does not contain the exact digest of the archive.");
  return { version, tag, fusion, repo: DEFAULT_REPOSITORY, assetName, assetSize: tgz.length, assetSha256: tgzSha256, checksumName: "SHA256SUMS.txt", checksumSize: sums.length, checksumSha256: sha256(sums), tgzPath: resolvedTgz, checksumsPath: resolvedSums, pkg };
}
export function renderReleaseNotes(version, root = PACKAGE_ROOT) {
  const marker = fusionMarkerFor(version, root);
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "nexus-release.json"), "utf8"));
  const entry = Array.isArray(manifest.history) ? manifest.history.find((h) => h.version === version) : null;
  if (!entry) throw new Error(`nexus-release.json has no release notes for v${version}.`);
  return [marker, "", `## 灵枢核心 Fusion v${version}`, "", entry.summary, "", ...(entry.changes || []).map((line) => "- " + line), "", "### 安装与更新", "", "在已安装的灵枢核心「更新」页检测并安装，公开仓库可直接访问。下载后校验 GitHub 资产摘要、校验和文件与安装包 SHA-256，备份并替换插件；重启 DSH 生效。"].join("\n");
}

export async function publishRelease({ root = PACKAGE_ROOT, tgzPath, checksumsPath, notesPath = "", repo = DEFAULT_REPOSITORY, token = process.env.LINGXU_GITHUB_TOKEN || process.env.GITHUB_TOKEN || "", fetchImpl = globalThis.fetch, log = () => {} } = {}) {
  if (typeof fetchImpl !== "function") throw new Error("fetch is unavailable in this Node runtime.");
  if (!isToken(token)) throw new Error("Set LINGXU_GITHUB_TOKEN (or GITHUB_TOKEN) to an authorized maintainer token. Tokens are never accepted as command-line arguments.");
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) throw new Error("Invalid repository slug.");
  const assets = verifyReleaseAssets({ root, tgzPath, checksumsPath });
  const notes = notesPath ? fs.readFileSync(path.resolve(notesPath), "utf8").trim() : renderReleaseNotes(assets.version, root);
  if (!notes || notes.length > 120000) throw new Error("Release notes must be between 1 and 120000 characters.");
  const fusion = verifyReleaseNotes(notes, assets.version, root);
  const api = `https://api.github.com/repos/${repo}`;
  const headers = { authorization: "Bearer " + token, accept: "application/vnd.github+json", "x-github-api-version": "2022-11-28", "user-agent": "lingxu-nexus-release-publisher/" + assets.version };
  async function request(method, url, body, contentType = "application/json") {
    if (!url.startsWith("https://api.github.com/") && !url.startsWith("https://uploads.github.com/")) throw new Error("Refusing unexpected upload endpoint.");
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), contentType === "application/octet-stream" ? 120000 : 20000);
    let response;
    try {
      const payload = body === undefined ? undefined : (Buffer.isBuffer(body) ? body : JSON.stringify(body));
      response = await fetchImpl(url, { method, headers: Object.assign({}, headers, { "content-type": contentType }), body: payload, signal: ctrl.signal });
      const text = await response.text();
      let json = null; try { json = text ? JSON.parse(text) : null; } catch {}
      if (!response.ok) throw new Error(`GitHub ${method} ${new URL(url).pathname} returned HTTP ${response.status}${json && json.message ? " (" + json.message + ")" : ""}.`);
      if (!json || typeof json !== "object") throw new Error("GitHub returned an invalid JSON response.");
      return json;
    } catch (e) {
      if (e && (e.name === "AbortError" || e.name === "TypeError")) throw new Error(`GitHub ${method} request failed: ${e.message}`);
      throw e;
    } finally { clearTimeout(timer); }
  }
  const repoInfo = await request("GET", api);
  if (repoInfo.full_name && String(repoInfo.full_name).toLowerCase() !== repo.toLowerCase()) throw new Error("GitHub returned an unexpected canonical repository name.");
  log(`Repository ${repo} (${repoInfo.private ? "private" : "public"}); asset ${assets.assetName} sha256 ${assets.assetSha256}.`);
  let release = null, existingPublished = false;
  try {
    release = await request("GET", `${api}/releases/tags/${assets.tag}`);
    existingPublished = !release.draft;
    if (release.prerelease) throw new Error("An existing prerelease uses this version tag; refusing to publish a stable version over it.");
    if (existingPublished) log(`Release ${assets.tag} already exists; verifying its assets instead of creating a duplicate.`);
  } catch (e) {
    if (!/returned HTTP 404/.test(String(e.message))) throw e;
  }
  if (existingPublished) {
    const marker = fusionMarkerFor(assets.version, root);
    const body = String(release.body || "");
    const found = [...body.matchAll(FUSION_MARKER_RE)].map((m) => m[1]);
    if (!found.length || found.some((v) => v !== fusion)) {
      const repaired = found.length ? body.replace(FUSION_MARKER_RE, marker) : (body ? body.replace(/\s+$/, "") + "\n\n" : "") + marker;
      release = await request("PATCH", `${api}/releases/${release.id}`, { body: repaired });
      log(`Restored the Fusion release marker on ${assets.tag}.`);
    }
  }
  if (!release) {
    release = await request("POST", `${api}/releases`, { tag_name: assets.tag, target_commitish: "main", name: `灵枢核心 Fusion ${assets.tag}`, body: notes, draft: true, prerelease: false, generate_release_notes: false });
    if (!release.id || !release.draft) throw new Error("GitHub did not create the expected draft release.");
    log(`Created draft release id ${release.id}; assets are checked before publication.`);
  }
  const releaseId = release.id;
  const getAssets = async () => { const fresh = await request("GET", `${api}/releases/${releaseId}`); if (fresh.tag_name !== assets.tag || fresh.prerelease) throw new Error("Release identity changed during publication."); return Array.isArray(fresh.assets) ? fresh.assets : []; };
  const expected = [
    { name: assets.checksumName, bytes: fs.readFileSync(assets.checksumsPath), sha: assets.checksumSha256 },
    { name: assets.assetName, bytes: fs.readFileSync(assets.tgzPath), sha: assets.assetSha256 },
  ];
  async function confirm(asset, want) {
    if (!asset || asset.name !== want.name || asset.state !== "uploaded" || Number(asset.size) !== want.bytes.length) throw new Error(`Remote asset verification failed for ${want.name}.`);
    if (asset.digest) { if (String(asset.digest).toLowerCase() !== "sha256:" + want.sha) throw new Error(`Remote digest mismatch for ${want.name}.`); return; }
    const download = await fetchImpl(`https://api.github.com/repos/${repo}/releases/assets/${asset.id}`, { headers: { authorization: "Bearer " + token, accept: "application/octet-stream", "x-github-api-version": "2022-11-28", "user-agent": headers["user-agent"] } });
    if (!download.ok) throw new Error(`Could not read back remote asset ${want.name} (HTTP ${download.status}).`);
    const bytes = Buffer.from(await download.arrayBuffer()); if (bytes.length !== want.bytes.length || sha256(bytes) !== want.sha) throw new Error(`Read-back hash mismatch for ${want.name}.`);
  }
  let remoteAssets = await getAssets();
  for (const want of expected) {
    let asset = remoteAssets.find((a) => a.name === want.name);
    if (asset) await confirm(asset, want);
    else {
      log(`Uploading ${want.name} (${want.bytes.length} bytes).`);
      asset = await request("POST", `https://uploads.github.com/repos/${repo}/releases/${releaseId}/assets?name=${encodeURIComponent(want.name)}`, want.bytes, "application/octet-stream");
      if (asset.name !== want.name) throw new Error(`GitHub uploaded an unexpected asset name for ${want.name}.`);
    }
    remoteAssets = await getAssets();
    await confirm(remoteAssets.find((a) => a.name === want.name), want);
  }
  if (remoteAssets.some((a) => a.name !== assets.checksumName && a.name !== assets.assetName)) {
    // Extra assets do not invalidate the updater; report them for operator awareness without deleting anything.
    log("Note: the release also contains assets other than the two managed channel files.");
  }
  if (release.draft) {
    release = await request("PATCH", `${api}/releases/${releaseId}`, { draft: false, prerelease: false, name: `灵枢核心 Fusion ${assets.tag}`, body: notes });
  }
  const final = await request("GET", `${api}/releases/tags/${assets.tag}`);
  if (!final || final.draft || final.prerelease || !final.published_at || final.tag_name !== assets.tag) throw new Error("Release did not become a published stable GitHub Release.");
  const finalMarkers = [...String(final.body || "").matchAll(FUSION_MARKER_RE)].map((m) => m[1]);
  if (!finalMarkers.length || finalMarkers.some((v) => v !== fusion) || !FUSION_MARKER_ONE.test(String(final.body || ""))) throw new Error("Published release body is missing the Fusion updater marker.");
  const summaryAssets = [];
  for (const want of expected) { const a = (final.assets || []).find((item) => item.name === want.name); await confirm(a, want); summaryAssets.push({ name: a.name, size: want.bytes.length, sha256: want.sha, digest: a.digest || null }); }
  return { ok: true, repo, tag: assets.tag, version: assets.version, name: final.name, draft: false, prerelease: false, publishedAt: final.published_at, htmlUrl: final.html_url, reusedExisting: existingPublished, assets: summaryAssets };
}

function parseCli(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--help" || a === "-h") { out.help = true; continue; }
    if (!["--tgz", "--checksums", "--notes", "--repo"].includes(a)) throw new Error(`Unknown option ${a}.`);
    if (!argv[i + 1] || argv[i + 1].startsWith("--")) throw new Error(`Missing value for ${a}.`);
    out[a.slice(2)] = argv[++i];
  }
  return out;
}
async function main() {
  const args = parseCli(process.argv.slice(2));
  if (args.help) { console.log("Usage: LINGXU_GITHUB_TOKEN=... node scripts/publish-release.mjs --tgz PATH [--checksums PATH] [--notes PATH] [--repo owner/name]"); return; }
  const result = await publishRelease({ tgzPath: args.tgz, checksumsPath: args.checksums, notesPath: args.notes, repo: args.repo || DEFAULT_REPOSITORY, log: (line) => console.log(line) });
  console.log(JSON.stringify(result, null, 2));
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error("Release publication failed: " + safeError(e, process.env.LINGXU_GITHUB_TOKEN || process.env.GITHUB_TOKEN)); process.exitCode = 1; });
}
