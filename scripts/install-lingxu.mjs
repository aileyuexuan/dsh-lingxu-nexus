#!/usr/bin/env node
// Fresh-install helper for DSH users. Works offline from a downloaded/cloned verified archive,
// or fetches the latest stable asset from the owned GitHub Releases channel with a private-repo token.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import * as release from "../lib/nexus-release.js";

const sha256 = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const PACKAGE = "dsh-lingxu-nexus";
const ASSET_RE = /^dsh-lingxu-nexus-(\d+\.\d+\.\d+)\.tgz$/;
export function parseInstallerArgs(argv) {
  const out = { profile: "desktop" };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--help" || a === "-h") { out.help = true; continue; }
    if (!["--dsh-home", "--profile", "--archive", "--checksums", "--release"].includes(a)) throw new Error(`Unknown option ${a}.`);
    if (!argv[i + 1] || argv[i + 1].startsWith("--")) throw new Error(`Missing value for ${a}.`);
    out[a.slice(2)] = argv[++i];
  }
  if (!out.help) {
    if (!out["dsh-home"]) throw new Error("Missing --dsh-home: pass the Home directory of the DSH installation you want to update.");
    if (Boolean(out.archive) === Boolean(out.release)) throw new Error("Choose exactly one source: --archive PATH (downloaded or cloned) or --release latest.");
    if (out.release && out.release !== "latest") throw new Error("Only --release latest is supported; for an older version pass its verified --archive and --checksums.");
    if (out.profile && !/^[A-Za-z0-9_-]+$/.test(out.profile)) throw new Error("Invalid profile name.");
  }
  return out;
}

/** Read, match sidecar checksums, extract into a private staging directory and verify plugin identity. */
export function prepareVerifiedArchive({ archivePath, checksumsPath, workRoot, expectedVersion = "", fetchBytes, expectedDigest = "" }) {
  const archiveBytes = fs.readFileSync(archivePath);
  const match = ASSET_RE.exec(path.basename(archivePath));
  if (!match) throw new Error("Archive must be named dsh-lingxu-nexus-X.Y.Z.tgz.");
  const version = match[1];
  if (expectedVersion && expectedVersion !== version) throw new Error("Archive version does not match the selected release.");
  if (expectedDigest && sha256(archiveBytes) !== expectedDigest) throw new Error("GitHub digest does not match the downloaded archive.");
  const sumBytes = fetchBytes ? fetchBytes() : fs.readFileSync(checksumsPath || path.join(path.dirname(archivePath), "SHA256SUMS.txt"));
  const sumDigest = release.parseChecksums(sumBytes.toString("utf8"), path.basename(archivePath));
  if (!sumDigest || sumDigest !== sha256(archiveBytes)) throw new Error("SHA256SUMS.txt does not match this archive; nothing was installed.");
  const stage = fs.mkdtempSync(path.join(workRoot || os.tmpdir(), "lingxu-install-"));
  release.extractTgzToDir(archiveBytes, stage);
  release.validatePackage(stage, version);
  return { version, stage, expectedDigest: expectedDigest || "", digest: sha256(archiveBytes), archiveBytes, sumBytes };
}

/** Deploy only into a stopped, existing DSH profile; retain old plugin bytes and roll back on any failure. */
export function installPreparedPackage({ dshHome, profile = "desktop", stage, version, previous = null }) {
  const home = path.resolve(dshHome), profileDir = path.join(home, "profiles", profile), pkgPath = path.join(profileDir, "package.json");
  if (!fs.existsSync(pkgPath)) throw new Error(`DSH profile not found: ${pkgPath}. Check --dsh-home, --profile and whether this DSH version uses the standard profiles/desktop layout.`);
  const original = fs.readFileSync(pkgPath, "utf8");
  let profilePkg;
  try { profilePkg = JSON.parse(original); } catch { throw new Error("DSH profile package.json is not valid JSON; refusing to change it."); }
  if (!profilePkg.dsh || !profilePkg.dsh.profile || !Array.isArray(profilePkg.dsh.profile.bundles) || typeof profilePkg.dependencies !== "object") throw new Error("Unsupported DSH profile format: expected dependencies and dsh.profile.bundles.");
  const pluginDir = path.join(home, "plugins", PACKAGE), nodeModules = path.join(profileDir, "node_modules"), linkPath = path.join(nodeModules, PACKAGE);
  const backupRoot = path.join(home, "plugin-backups"), stamp = new Date().toISOString().replace(/[:.]/g, "-");
  fs.mkdirSync(path.dirname(pluginDir), { recursive: true });
  let backupDir = backupRoot ? path.join(backupRoot, `lingxu-install-${stamp}`) : null, swapStarted = false, putNew = false, linkMoved = null, linkCreated = false, profileChanged = false;
  try {
    if (fs.existsSync(pluginDir)) { fs.mkdirSync(backupRoot, { recursive: true }); if (previous && fs.existsSync(backupDir)) throw new Error("Backup path already exists."); fs.renameSync(pluginDir, backupDir); } else backupDir = null;
    swapStarted = true;
    fs.cpSync(stage, pluginDir, { recursive: true, force: false, errorOnExist: true }); putNew = true;
    release.validatePackage(pluginDir, version);
    fs.mkdirSync(nodeModules, { recursive: true });
    let linkPresent = false;
    try {
      fs.lstatSync(linkPath);
      let same = false;
      try { same = fs.realpathSync(linkPath) === fs.realpathSync(pluginDir); } catch {}
      if (same) linkPresent = true;
      else { fs.mkdirSync(backupRoot, { recursive: true }); linkMoved = path.join(backupRoot, `lingxu-old-link-${stamp}`); fs.renameSync(linkPath, linkMoved); }
    } catch (e) { if (e.code !== "ENOENT") throw e; }
    if (!linkPresent) { fs.symlinkSync(path.resolve(pluginDir), linkPath, process.platform === "win32" ? "junction" : "dir"); linkCreated = true; }
    profilePkg.dependencies[PACKAGE] = "file:../../plugins/dsh-lingxu-nexus";
    if (!profilePkg.dsh.profile.bundles.includes(PACKAGE)) profilePkg.dsh.profile.bundles.push(PACKAGE);
    const updated = JSON.stringify(profilePkg, null, 2) + "\n";
    if (updated !== original) { const temp = pkgPath + `.lingxu-${process.pid}.tmp`; fs.writeFileSync(temp, updated, "utf8"); fs.renameSync(temp, pkgPath); profileChanged = true; }
    return { ok: true, installedVersion: version, pluginDirectory: pluginDir, profilePackage: pkgPath, backup: backupDir ? path.relative(home, backupDir) : null, registrationUpdated: profileChanged, restartRequired: true, digest: previous ? previous.digest : null };
  } catch (error) {
    try {
      if (linkCreated) fs.unlinkSync(linkPath);
      if (linkMoved) fs.renameSync(linkMoved, linkPath);
      if (profileChanged) fs.writeFileSync(pkgPath, original, "utf8");
      if (putNew) fs.rmSync(pluginDir, { recursive: true, force: true });
      if (swapStarted && backupDir && fs.existsSync(backupDir)) fs.renameSync(backupDir, pluginDir);
    } catch (rollbackError) { throw new Error(`Install failed (${error.message}) and rollback needs attention: ${rollbackError.message}. Old plugin backup: ${backupDir || "none"}.`); }
    throw new Error(`Install failed; the previous installation was restored: ${error.message}`);
  }
}

export async function installLingxu({ dshHome, profile = "desktop", archivePath = "", checksumsPath = "", fromRelease = "", env = process.env, fetchImpl = globalThis.fetch, workDir = "", log = () => {} }) {
  const work = workDir || fs.mkdtempSync(path.join(os.tmpdir(), "lingxu-install-work-"));
  let archive = archivePath, sums = checksumsPath, expectedVersion = "", expectedDigest = "";
  if (fromRelease) {
    if (fromRelease !== "latest") throw new Error("Only the latest stable release can be fetched automatically.");
    let r;
    try { r = (await release.listReleases({ home: work, env, fetchImpl }))[0]; }
    catch (e) { throw new Error(`Could not read the release channel (${e.code || "update-error"}): ${e.message || "no details"}. Set LINGXU_GITHUB_TOKEN for a private repository.`); }
    if (!r) throw new Error("The owned repository has no published stable release yet.");
    const jar = path.join(work, "channel"); fs.mkdirSync(jar, { recursive: true });
    archive = path.join(jar, r.packageAsset.name); sums = path.join(jar, r.checksumAsset.name); expectedVersion = r.version; expectedDigest = r.packageAsset.digest || "";
    const token = env.LINGXU_GITHUB_TOKEN || env.GITHUB_TOKEN || env.GH_TOKEN || "";
    const fetchOne = async (asset, target) => {
      const bytes = await release.fetchGithubBuffer(`https://api.github.com/repos/${release.NEXUS_REPO_SLUG}/releases/assets/${asset.id}`, { token, fetchImpl, timeout: 120000, maxBytes: asset.size, accept: "application/octet-stream" });
      if (bytes.length !== asset.size) throw new Error(`Downloaded size mismatch for ${asset.name}.`);
      if (asset.digest && sha256(bytes) !== String(asset.digest).toLowerCase()) throw new Error(`GitHub digest mismatch for ${asset.name}.`); fs.writeFileSync(target, bytes, { mode: 0o600 }); return bytes;
    };
    await fetchOne(r.checksumAsset, sums); await fetchOne(r.packageAsset, archive); log(`Downloaded ${r.packageAsset.name} and checksum sidecar from GitHub Releases.`);
  }
  const prepared = prepareVerifiedArchive({ archivePath: archive, checksumsPath: sums, workRoot: work, expectedVersion, expectedDigest });
  const result = installPreparedPackage({ dshHome, profile, stage: prepared.stage, version: prepared.version, previous: prepared });
  return Object.assign(result, { digest: prepared.digest, channel: fromRelease ? "github-releases" : "verified-local-archive" });
}
async function main() {
  const args = parseInstallerArgs(process.argv.slice(2));
  if (args.help) { console.log("Usage: node scripts/install-lingxu.mjs --dsh-home PATH [--profile desktop] (--archive PATH [--checksums PATH] | --release latest)"); return; }
  let result;
  try { result = await installLingxu({ dshHome: args["dsh-home"], profile: args.profile, archivePath: args.archive, checksumsPath: args.checksums, fromRelease: args.release, log: (line) => console.log(line) }); }
  catch (e) { console.error(String(e.message || e).split(process.env.LINGXU_GITHUB_TOKEN || "\0").join("[redacted]")); process.exitCode = 1; return; }
  console.log(JSON.stringify({ ok: result.ok, installedVersion: result.installedVersion, channel: result.channel, digest: result.digest, pluginDirectory: result.pluginDirectory, profilePackage: result.profilePackage, backup: result.backup, restartRequired: result.restartRequired, registrationUpdated: result.registrationUpdated }, null, 2));
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
