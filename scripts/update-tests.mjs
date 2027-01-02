// Offline updater contract tests. Network calls are injected; no GitHub request is made here.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import crypto from "node:crypto";

const hash = (b) => crypto.createHash("sha256").update(b).digest("hex");
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function tarHeader(name, size, type = "0") {
  const h = Buffer.alloc(512, 0);
  h.write(name, 0, Math.min(Buffer.byteLength(name), 100), "utf8");
  h.write("0000644\0", 100, 8, "ascii");
  h.write("0000000\0", 108, 8, "ascii");
  h.write("0000000\0", 116, 8, "ascii");
  h.write(size.toString(8).padStart(11, "0") + "\0", 124, 12, "ascii");
  h.write("00000000000\0", 136, 12, "ascii");
  h.fill(0x20, 148, 156);
  h.write(type, 156, 1, "ascii");
  h.write("ustar\0", 257, 6, "ascii");
  h.write("00", 263, 2, "ascii");
  let sum = 0;
  for (const byte of h) sum += byte;
  h.write(sum.toString(8).padStart(6, "0") + "\0 ", 148, 8, "ascii");
  return h;
}
function makeTar(entries) {
  const chunks = [];
  for (const entry of entries) {
    const data = Buffer.from(entry.body || "", "utf8");
    chunks.push(tarHeader(entry.name, data.length, entry.type || "0"));
    if (data.length) { chunks.push(data); chunks.push(Buffer.alloc((512 - data.length % 512) % 512)); }
  }
  chunks.push(Buffer.alloc(1024));
  return Buffer.concat(chunks);
}
const tgzOf = (entries) => zlib.gzipSync(makeTar(entries));
function fixtureFiles(version) {
  const pj = { name: "dsh-lingxu-nexus", version, type: "module", dsh: { id: "dsh-lingxu-nexus", version } };
  return {
    "package/package.json": JSON.stringify(pj),
    "package/index.js": "export const name = 'fixture';\n",
    "package/client.js": "/* fixture */\n",
    "package/nexus-seal.json": JSON.stringify({ package: "dsh-lingxu-nexus", version }),
    "package/lib/nexus-release.js": "/* fixture */\n",
    "package/THIRD-PARTY-MIT-LICENSE.txt": "fixture license\n",
  };
}
function releaseFixture(version = "9.9.9") {
  const tgz = tgzOf(Object.entries(fixtureFiles(version)).map(([name, body]) => ({ name, body })));
  const assetName = `dsh-lingxu-nexus-${version}.tgz`;
  let sums = `${hash(tgz)}  ${assetName}\n`;
  // Model the actual Fusion channel contract: maintenance installs require the explicit marker.
  const body = "Real release notes for " + version + "\n\n<!-- LINGXU_FUSION_RELEASE:" + version + "-fusion.1 -->";
  const release = { tag_name: "v" + version, name: "Nexus " + version, body, published_at: "2026-12-31T00:00:00Z", draft: false, prerelease: false, assets: [
    { id: 101, name: "SHA256SUMS.txt", size: Buffer.byteLength(sums), digest: "sha256:" + hash(Buffer.from(sums)) },
    { id: 102, name: assetName, size: tgz.length, digest: "sha256:" + hash(tgz) },
  ] };
  const state = { tgz, sums: Buffer.from(sums), release, assetName, calls: [] };
  state.fetchImpl = async (url, init = {}) => {
    state.calls.push({ url: String(url), headers: init.headers || {}, method: init.method || "GET" });
    if (String(url).includes("/releases?per_page=30")) return new Response(JSON.stringify([release]), { status: 200, headers: { "content-type": "application/json" } });
    if (String(url).endsWith("/releases/assets/101")) return new Response(state.sums, { status: 200, headers: { "content-length": String(state.sums.length), "content-type": "application/octet-stream" } });
    if (String(url).endsWith("/releases/assets/102")) return new Response(state.tgz, { status: 200, headers: { "content-length": String(state.tgz.length), "content-type": "application/octet-stream" } });
    return new Response("{}", { status: 404 });
  };
  return state;
}
    function oldInstall(tmp, version = "2.3.1") {
  const root = path.join(tmp, "installed", "dsh-lingxu-nexus");
  fs.mkdirSync(root, { recursive: true });
  fs.writeFileSync(path.join(root, "package.json"), JSON.stringify({ name: "dsh-lingxu-nexus", version, dsh: { id: "dsh-lingxu-nexus", version } }));
  fs.writeFileSync(path.join(root, "old-only.txt"), "KEEP-OLD-INSTALLATION");
  return root;
}

export async function runUpdateTests(test, { read, root }) {
  const u = await import("../lib/nexus-release.js");
  const temps = [];
  const tempHome = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), "nexus-update-test-")); temps.push(d); return d; };
  try {
    await test("release channel uses real GitHub Releases API, strict stable versions and a validated preference model", async () => {
      assert.equal(u.NEXUS_UPDATE_SOURCE, "github-release"); assert.equal(u.NEXUS_REPOSITORY, "https://github.com/aileyuexuan/dsh-lingxu-nexus"); assert.deepEqual(u.NEXUS_UPDATE_INTERVALS, [1, 3, 6, 12, 24]);
      assert.ok(u.compareVersions("2.1.1", "2.1.0") > 0); assert.ok(u.compareVersions("2.1.0", "2.1.0-rc.1") > 0); assert.ok(Number.isNaN(u.compareVersions("bad", "2.1.0")));
      const good = u.releaseFromApi({ tag_name: "v3.4.5", name: "Release", body: "notes", published_at: "2026-01-01T00:00:00Z", assets: [{ id: 8, name: "dsh-lingxu-nexus-3.4.5.tgz", size: 77, digest: "sha256:" + "a".repeat(64) }, { id: 9, name: "SHA256SUMS.txt", size: 88 }] });
      assert.equal(good.version, "3.4.5"); assert.equal(good.htmlUrl, u.NEXUS_RELEASES + "/tag/v3.4.5"); assert.equal(good.packageAsset.digest, "a".repeat(64));
      for (const bad of [{ draft: true }, { prerelease: true }, { tag_name: "v3.4.5-beta.1" }, { tag_name: "nightly" }, { assets: [] }, { assets: [{ id: 8, name: "wrong.tgz", size: 1 }, { id: 9, name: "SHA256SUMS.txt", size: 1 }] }, { assets: [{ id: 8, name: "dsh-lingxu-nexus-3.4.5.tgz", size: 0 }, { id: 9, name: "SHA256SUMS.txt", size: 1 }] }]) {
        const raw = Object.assign({ tag_name: "v3.4.5", assets: [{ id: 8, name: "dsh-lingxu-nexus-3.4.5.tgz", size: 77 }, { id: 9, name: "SHA256SUMS.txt", size: 88 }] }, bad); assert.equal(u.releaseFromApi(raw), null);
      }
      const home = tempHome(); assert.deepEqual(u.readPreferences(home), { autoCheck: true, autoInstall: false, intervalHours: 6 });
      const p = u.writePreferences({ autoCheck: false, autoInstall: true, intervalHours: 12 }, { home }); assert.deepEqual(p, { autoCheck: false, autoInstall: true, intervalHours: 12 }); assert.deepEqual(u.readPreferences(home), p);
      assert.throws(() => u.writePreferences({ intervalHours: 100 }, { home }), (e) => e.code === "invalid-interval");
      assert.equal(u.localVersion(), JSON.parse(read("package.json")).version);
    });

    await test("GitHub HTTPS transport pins hosts, redirects without forwarding tokens, and maps auth failures", async () => {
      const token = "github_pat_fixture_1234567890_SECRET"; const seen = [];
      const ok = new Response("signed", { status: 200, headers: { "content-length": "6" } });
      const redirected = async (url, init = {}) => { seen.push({ url: String(url), auth: init.headers && init.headers.authorization || "" }); if (String(url).includes("/assets/5")) return new Response(null, { status: 302, headers: { location: "https://objects.githubusercontent.com/signed?token=opaque" } }); return ok; };
      const body = await u.fetchGithubBuffer(u.NEXUS_REPOSITORY.replace("github.com", "api.github.com") + "/repos/aileyuexuan/dsh-lingxu-nexus/releases/assets/5", { token, fetchImpl: redirected }); assert.equal(body.toString(), "signed");
      assert.equal(seen[0].auth, "Bearer " + token); assert.equal(seen[1].auth, ""); assert.ok(seen[1].url.startsWith("https://objects.githubusercontent.com/"));
      for (const bad of ["http://api.github.com/repos/aileyuexuan/dsh-lingxu-nexus/releases", "https://evil.example/asset", "https://api.github.com.evil.example/asset", "https://api.github.com:8443/asset", "file:///etc/passwd"]) await assert.rejects(() => u.fetchGithubBuffer(bad, { token, fetchImpl: () => { throw new Error("must not fetch"); } }), (e) => e.code === "untrusted-update-host");
      await assert.rejects(() => u.fetchGithubBuffer("https://api.github.com/releases", { token, fetchImpl: async () => new Response(null, { status: 302, headers: { location: "https://evil.example/x" } }) }), (e) => e.code === "untrusted-update-host");
      for (const [status, code] of [[401, "auth-rejected"], [403, "rate-limited"], [404, "release-not-found"], [429, "rate-limited"], [500, "github-http-500"]]) await assert.rejects(() => u.fetchGithubBuffer("https://api.github.com/releases", { token, fetchImpl: async () => new Response("{}", { status }) }), (e) => e.code === code);
      await assert.rejects(() => u.fetchGithubBuffer("https://api.github.com/releases", { fetchImpl: async () => new Response("{}", { status: 404 }) }), (e) => e.code === "release-not-found");
      await assert.rejects(() => u.fetchGithubBuffer("https://api.github.com/releases", { fetchImpl: async () => new Response("123456", { status: 200, headers: { "content-length": "6" } }), maxBytes: 3 }), (e) => e.code === "asset-too-large");
    });

    await test("optional credential setup never echoes a token; env wins and clearing is local", async () => {
      const home = tempHome(), token = "github_pat_fixture_1234567890_SECRET"; assert.deepEqual(u.authState({ home, env: {} }), { configured: false, mode: "none", canClearStored: false });
      const saved = u.saveAuthToken(token, { home }); assert.deepEqual(saved, { configured: true, mode: "stored", canClearStored: true }); assert.ok(!JSON.stringify(saved).includes(token));
      const file = path.join(u.stateDir(home), "update-credential.json"); assert.equal(JSON.parse(fs.readFileSync(file, "utf8")).token, token); assert.ok(!JSON.stringify(u.authState({ home, env: {} })).includes(token));
      assert.deepEqual(u.authState({ home, env: { LINGXU_GITHUB_TOKEN: "env-fixture-token-1234567890" } }), { configured: true, mode: "env", canClearStored: false });
      for (const bad of ["", "short", "with spaces not valid token value", "a".repeat(513)]) assert.throws(() => u.saveAuthToken(bad, { home }), (e) => e.code === "invalid-token");
      assert.equal(u.clearAuthToken({ home }).configured, false); assert.equal(fs.existsSync(file), false); await assert.rejects(async () => u.saveAuthToken(bad, { home }), "invalid input must not replace an existing credential"); assert.equal(fs.existsSync(file), false);
    });

    await test("update check talks to the owned Releases API, maps no-release/auth failures and caches only successful results", async () => {
      const home = tempHome(), token = "github_pat_fixture_1234567890_SECRET", fake = releaseFixture(); u.resetReleaseCache();
      let info = await u.checkUpdate({ fresh: true, home, env: { LINGXU_GITHUB_TOKEN: token }, fetchImpl: fake.fetchImpl, now: 1000 });
        assert.equal(info.ok, true); assert.equal(info.source, "github-release"); assert.equal(info.visibility, "public"); assert.equal(info.access, "anonymous"); assert.equal(info.currentVersion, JSON.parse(read("package.json")).version); assert.equal(info.latestVersion, "9.9.9"); assert.equal(info.hasUpdate, true); assert.equal(info.canInstallAutomatically, true); assert.equal(info.release.assetName, fake.assetName); assert.equal(info.preferences.autoInstall, false); assert.equal(info.auth.mode, "env"); assert.equal(fake.calls.length, 1); assert.equal(fake.calls[0].headers.authorization, "Bearer " + token);
      info = await u.checkUpdate({ home, env: { LINGXU_GITHUB_TOKEN: token }, fetchImpl: fake.fetchImpl, now: 2000 }); assert.equal(info.cached, true); assert.equal(fake.calls.length, 1); assert.ok(!JSON.stringify(info).includes(token));
      u.resetReleaseCache(); const anonymous = releaseFixture();
      const publicInfo = await u.checkUpdate({ fresh: true, home, env: {}, fetchImpl: anonymous.fetchImpl, now: 2500 });
      assert.equal(publicInfo.ok, true); assert.equal(publicInfo.visibility, "public"); assert.equal(publicInfo.auth.mode, "none"); assert.equal(anonymous.calls[0].headers.authorization, undefined, "public checks must not require or send a credential");
      const empty = async () => new Response("[]", { status: 200 }); info = await u.checkUpdate({ fresh: true, home, env: {}, fetchImpl: empty, now: 3000 }); assert.equal(info.ok, true); assert.equal(info.noPublishedReleases, true); assert.equal(info.hasUpdate, false);
      info = await u.checkUpdate({ fresh: true, home, env: {}, fetchImpl: async () => new Response("{}", { status: 404 }), now: 4000 }); assert.equal(info.ok, false); assert.equal(info.error, "release-not-found"); assert.equal(info.hasUpdate, false); assert.ok(!info.message.includes("私有"));
      info = await u.checkUpdate({ fresh: true, home, env: { LINGXU_GITHUB_TOKEN: token }, fetchImpl: async () => new Response("{}", { status: 401 }), now: 5000 }); assert.equal(info.ok, false); assert.equal(info.error, "auth-rejected");
      info = await u.checkUpdate({ fresh: true, home, env: {}, fetchImpl: async () => new Response("not-json", { status: 200 }), now: 6000 }); assert.equal(info.ok, false); assert.equal(info.error, "invalid-github-response");
    });

    await test("SHA256SUMS parsing is strict and versioned archives are extracted within explicit bounds", async () => {
      const home = tempHome(), a = "a".repeat(64), b = "b".repeat(64); assert.equal(u.parseChecksums(`${a}  x.tgz\n`, "x.tgz"), a); assert.equal(u.parseChecksums(`${a.toUpperCase()} *./x.tgz\n`, "x.tgz"), a); assert.equal(u.parseChecksums(`${a}  other.tgz\n`, "x.tgz"), ""); assert.throws(() => u.parseChecksums(`${a} x.tgz\n${b} x.tgz\n`, "x.tgz"), (e) => e.code === "ambiguous-checksum");
      const good = fixtureFiles("9.9.9"), archive = tgzOf(Object.entries(good).map(([name, body]) => ({ name, body }))); let out = path.join(home, "out");
      u.extractTgzToDir(archive, out); assert.equal(JSON.parse(fs.readFileSync(path.join(out, "package.json"), "utf8")).version, "9.9.9"); u.validatePackage(out, "9.9.9"); assert.throws(() => u.validatePackage(out, "9.9.8"), (e) => e.code === "package-identity-mismatch");
      for (const [entries, code] of [[[{ name: "package/../escape.js", body: "x" }], "unsafe-package-path"], [[{ name: "/escape.js", body: "x" }], "unsafe-package-path"], [[{ name: "other/escape.js", body: "x" }], "invalid-package-layout"], [[{ name: "package/a.js", body: "x" }, { name: "package/a.js", body: "x" }], "duplicate-package-member"], [[{ name: "package/link", body: "target", type: "2" }], "unsupported-package-member"]]) {
        const bad = tgzOf(entries); assert.throws(() => u.extractTgzToDir(bad, path.join(home, "bad")), (e) => e.code === code, code);
      }
      assert.throws(() => u.extractTgzToDir(Buffer.from("not a gzip"), out), (e) => e.code === "invalid-package-archive");
      const tar = makeTar([{ name: "package/a.js", body: "hello" }]); tar[0] ^= 1; assert.throws(() => u.extractTgzToDir(zlib.gzipSync(tar), out), (e) => e.code === "invalid-package-archive");
      assert.throws(() => u.extractTgzToDir(zlib.gzipSync(makeTar([{ name: "package/a.js", body: "hello" }]).subarray(0, 520)), out), (e) => e.code === "invalid-package-archive");
      const many = Array.from({ length: 2001 }, (_, i) => ({ name: `package/f${i}.js`, body: "" })); assert.throws(() => u.extractTgzToDir(tgzOf(many), out), (e) => e.code === "package-too-large");
    });

    await test("verified update stages, verifies, backs up and swaps only after every gate passes", async () => {
      const home = tempHome(), root = oldInstall(tempHome()), fake = releaseFixture(), trace = []; u.resetReleaseCache();
      const info = await u.applyUpdate({ home, env: {}, fetchImpl: fake.fetchImpl, installRoot: root, now: () => 1760000000000, trace: (ev, detail) => trace.push([ev, detail]) });
      assert.equal(info.ok, true, JSON.stringify(info)); assert.equal(info.applied, true); assert.equal(info.updatedFrom, "2.3.1"); assert.equal(info.version, "9.9.9"); assert.equal(info.restartRequired, true); assert.equal(info.sha256, hash(fake.tgz));
      assert.equal(JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version, "9.9.9"); assert.equal(fs.existsSync(path.join(root, "old-only.txt")), false);
      const backup = path.join(u.stateDir(home), "backups", info.backup); assert.equal(fs.readFileSync(path.join(backup, "old-only.txt"), "utf8"), "KEEP-OLD-INSTALLATION"); assert.equal(hash(fs.readFileSync(path.join(u.stateDir(home), "downloads", "v9.9.9", fake.assetName))), hash(fake.tgz));
      assert.ok(trace.some(([e]) => e === "update-verify") && trace.some(([e]) => e === "update-installed")); assert.equal(fake.calls.length, 3, "one listing and two authorized asset requests");
    });

    await test("tampered downloads, checksum metadata and incomplete archives never alter the installed plugin", async () => {
      const scenarios = [
        ["sha256-mismatch", (s) => { const tampered = Buffer.from(s.tgz); tampered[tampered.length - 5] ^= 0x41; s.tgz = tampered; }],
        ["asset-size-mismatch", (s) => { s.tgz = s.tgz.subarray(0, s.tgz.length - 1); }],
        ["checksum-metadata-mismatch", (s) => { s.release.assets[1].digest = "sha256:" + "f".repeat(64); }],
        ["checksum-asset-digest-mismatch", (s) => { s.release.assets[0].digest = "sha256:" + "e".repeat(64); }],
        ["checksum-asset-size-mismatch", (s, r) => { r.assets[0].size += 1; }],
        ["checksum-missing", (s) => { s.sums = Buffer.from("a".repeat(64) + "  another.tgz\n"); s.release.assets[0].size = s.sums.length; s.release.assets[0].digest = "sha256:" + hash(s.sums); }],
        ["invalid-package-archive", (s) => { s.tgz = Buffer.from("not a package"); s.sums = Buffer.from(hash(s.tgz) + "  dsh-lingxu-nexus-9.9.9.tgz\n"); s.release.assets[1].size = s.tgz.length; s.release.assets[1].digest = "sha256:" + hash(s.tgz); s.release.assets[0].size = s.sums.length; s.release.assets[0].digest = "sha256:" + hash(s.sums); }],
        ["package-identity-mismatch", (s) => { const files = fixtureFiles("9.9.9"); files["package/package.json"] = JSON.stringify({ name: "dsh-lingxu-nexus", version: "9.9.8", dsh: { id: "dsh-lingxu-nexus", version: "9.9.8" } }); s.tgz = tgzOf(Object.entries(files).map(([name, body]) => ({ name, body }))); s.sums = Buffer.from(hash(s.tgz) + "  dsh-lingxu-nexus-9.9.9.tgz\n"); s.release.assets[1].size = s.tgz.length; s.release.assets[1].digest = "sha256:" + hash(s.tgz); s.release.assets[0].size = s.sums.length; s.release.assets[0].digest = "sha256:" + hash(s.sums); }],
      ];
      for (const [code, mutate] of scenarios) {
        const home = tempHome(), root = oldInstall(tempHome()), fake = releaseFixture(); u.resetReleaseCache(); mutate(fake, fake.release); const r = await u.applyUpdate({ home, env: {}, fetchImpl: fake.fetchImpl, installRoot: root });
        assert.equal(r.ok, false, code); assert.equal(r.applied, false, code); assert.equal(r.error, code, JSON.stringify(r)); assert.equal(fs.readFileSync(path.join(root, "old-only.txt"), "utf8"), "KEEP-OLD-INSTALLATION", code);
        const backups = path.join(u.stateDir(home), "backups"); assert.equal(fs.existsSync(backups) ? fs.readdirSync(backups).length : 0, 0, code + " must not create a backup before gates pass");
      }
    });

    await test("a failed swap verifies rollback and successful updates retain only the newest three backups", async () => {
      const home = tempHome(), root = oldInstall(tempHome()), fake = releaseFixture(); u.resetReleaseCache();
      const realCp = fs.cpSync; let copied = 0;
      try {
        fs.cpSync = (...args) => { copied += 1; realCp(...args); fs.writeFileSync(path.join(root, "nexus-seal.json"), JSON.stringify({ version: "wrong-after-copy" })); };
        const failed = await u.applyUpdate({ home, env: {}, fetchImpl: fake.fetchImpl, installRoot: root });
        assert.equal(failed.ok, false); assert.equal(failed.error, "install-rolled-back"); assert.equal(copied, 1); assert.equal(fs.readFileSync(path.join(root, "old-only.txt"), "utf8"), "KEEP-OLD-INSTALLATION"); const restored = fs.readdirSync(path.join(u.stateDir(home), "backups")).length; assert.equal(restored, 0, "the only backup was moved back into the live installation");
      } finally { fs.cpSync = realCp; }
      const realRename = fs.renameSync; let n = 0;
      try {
        fs.cpSync = realCp;
        for (let i = 0; i < 4; i += 1) {
          fs.writeFileSync(path.join(root, "old-only.txt"), "KEEP-OLD-INSTALLATION"); fs.rmSync(path.join(root, "package.json"), { force: true }); fs.writeFileSync(path.join(root, "package.json"), JSON.stringify({ name: "dsh-lingxu-nexus", version: "2.1.0", dsh: { id: "dsh-lingxu-nexus", version: "2.1.0" } }));
          // Make the next run appear as another older installed version to exercise retention.
          if (i > 0) fs.writeFileSync(path.join(root, "package.json"), JSON.stringify({ name: "dsh-lingxu-nexus", version: "2.0." + i, dsh: { id: "dsh-lingxu-nexus", version: "2.0." + i } }));
          const ok = await u.applyUpdate({ home, env: {}, fetchImpl: fake.fetchImpl, installRoot: root, now: () => 1760000000000 + i * 1000 }); assert.equal(ok.ok, true, JSON.stringify(ok));
        }
        assert.equal(fs.readdirSync(path.join(u.stateDir(home), "backups")).length, 3);
      } finally { fs.cpSync = realCp; fs.renameSync = realRename; }
    });

    await test("background scheduler respects auto-check and opt-in automatic installation", async () => {
      const baseHome = tempHome(); u.writePreferences({ autoCheck: false }, { home: baseHome }); let checkCount = 0, applyCount = 0;
      let stop = u.startUpdateScheduler({ home: baseHome, initialDelayMs: 1, intervalMs: 100000, check: async () => { checkCount += 1; return { ok: true, currentVersion: "2.1.0" }; } }); await pause(25); stop(); assert.equal(checkCount, 0);
      const home = tempHome(); let status;
      const result = { ok: true, hasUpdate: true, currentVersion: "2.1.0", latestVersion: "9.9.9", canInstallAutomatically: true, message: "found" };
      stop = u.startUpdateScheduler({ home, initialDelayMs: 1, intervalMs: 100000, check: async () => { checkCount += 1; return result; }, apply: async () => { applyCount += 1; return { ok: true, applied: true }; } });
      for (let i = 0; i < 20 && !fs.existsSync(path.join(u.stateDir(home), "update-status.json")); i += 1) await pause(10); stop(); status = u.readUpdateStatus(home); assert.equal(status.ok, true); assert.equal(status.latestVersion, "9.9.9"); assert.equal(status.autoInstall, undefined); assert.equal(applyCount, 0);
      const autoHome = tempHome(); u.writePreferences({ autoCheck: true, autoInstall: true, intervalHours: 1 }, { home: autoHome }); let autoApplied = false;
      stop = u.startUpdateScheduler({ home: autoHome, initialDelayMs: 1, intervalMs: 100000, check: async () => result, apply: async (opts) => { autoApplied = opts.version === "9.9.9"; return { ok: true, applied: true, version: "9.9.9", restartRequired: true }; } });
      for (let i = 0; i < 20 && !fs.existsSync(path.join(u.stateDir(autoHome), "update-status.json")); i += 1) await pause(10); stop(); status = u.readUpdateStatus(autoHome); assert.equal(autoApplied, true); assert.equal(status.autoInstall.ok, true); assert.equal(status.autoInstall.applied, true); assert.equal(status.autoInstall.restartRequired, true);
      const realHome = tempHome(); let seenNow; u.resetReleaseCache(); const realFake = releaseFixture();
      stop = u.startUpdateScheduler({ home: realHome, env: {}, fetchImpl: realFake.fetchImpl, initialDelayMs: 1, intervalMs: 100000 });
      for (let i = 0; i < 200 && !fs.existsSync(path.join(u.stateDir(realHome), "update-status.json")); i += 1) await pause(10);
      stop(); status = u.readUpdateStatus(realHome);
      assert.equal(status.ok, true, JSON.stringify(status)); assert.equal(status.error, "", "the default check must receive a numeric timestamp"); assert.equal(status.latestVersion, "9.9.9"); assert.ok(Number.isFinite(Date.parse(status.lastCheckedAt)));
    });

    await test("host wiring exposes managed update operations and keeps the legacy update route as an alias only", async () => {
      const idx = read("index.js"), routes = read("lib/web-routes.js"), cl = read("client.js");
      assert.ok(idx.includes('from "./lib/nexus-release.js"') && idx.includes("startUpdateScheduler({") && idx.includes("ctx.effect(() => stopUpdate"));
      // An upgraded host may still have a recent failed status written by an
      // older build. It must not suppress the first real check in 2.2.1.
      let stop;
      const retryHome = tempHome(); u.writePreferences({ autoCheck: true, autoInstall: false, intervalHours: 6 }, { home: retryHome });
      fs.writeFileSync(path.join(u.stateDir(retryHome), "update-status.json"), JSON.stringify({ lastCheckedAt: new Date().toISOString(), ok: false, error: "scheduler-error", message: "Invalid time value" }));
      let retried = 0;
      stop = u.startUpdateScheduler({ home: retryHome, initialDelayMs: 1, intervalMs: 100000, check: async () => { retried += 1; return { ok: true, currentVersion: "2.3.1", latestVersion: "2.3.1", hasUpdate: false, message: "already current" }; } });
      for (let i = 0; i < 30 && !retried; i += 1) await pause(10); stop();
      assert.equal(retried, 1, "historical failed status must not block the first automatic check"); assert.equal(u.readUpdateStatus(retryHome).ok, true);
      // A successful recent check still honors the configured cadence.
      await pause(12);
      stop = u.startUpdateScheduler({ home: retryHome, initialDelayMs: 1, intervalMs: 100000, check: async () => { retried += 1; return { ok: true }; } });
      await pause(24); stop(); assert.equal(retried, 1, "successful recent check remains cached for its interval");
      for (const t of ["DSH_NEXUS_LEGACY_UPDATE", "official-update.wscript", "plugin-updater.js"]) assert.ok(!idx.includes(t), t);
      for (const t of ['path: "/genn/release-info"', 'path: "/genn/update-check"', 'from "./nexus-release.js"', 'await applyUpdate({ version:', 'writePreferences(', 'saveAuthToken(', 'clearAuthToken(', 'authState()']) assert.ok(routes.includes(t), t);
      for (const t of ['op === "preferences"', 'op === "auth"', 'op === "apply"', 'op === "check"', 'authSaved: true', 'saved: true']) assert.ok(routes.includes(t), t);
      const updateUi = cl.slice(cl.indexOf("function UpdateTab(props)"), cl.indexOf("/* Skills Tab", cl.indexOf("function UpdateTab(props)")));
      for (const t of ['function UpdateTab(props)', 'genn-update-simple', 'data-genn-update-check', 'data-genn-update-apply', 'data-genn-update-pref', 'data-genn-update-interval', 'genn-us-notes', '自动检查更新', '自动安装更新', '已校验并安装，重启 DSH 后生效', 'SHA256SUMS.txt', 'data-genn-my-link']) assert.ok(cl.includes(t), t);
      for (const t of ['data-genn-update-token', 'data-genn-auth-state', '私有仓库访问', '访问令牌', 'GitHub · Private', '我的发布仓库']) assert.ok(!updateUi.includes(t), "public compact update UI must not expose: " + t);
      assert.ok(!cl.includes("本地清单") && !cl.includes("手动更新") && !cl.includes("升级 v"), "obsolete static-manual update copy must be gone");
      const manifest = JSON.parse(read("nexus-release.json")); assert.equal(manifest.version, JSON.parse(read("package.json")).version); assert.equal(manifest.repository, u.NEXUS_REPOSITORY); assert.equal(manifest.channel, "github-releases"); assert.equal(manifest.visibility, "public"); assert.equal(manifest.history[0].version, manifest.version); assert.equal(manifest.history.map((entry) => entry.version).join(","), "3.2.2,3.2.1,3.2.0,3.1.5,3.1.4,3.1.3,3.1.2,3.1.1,3.1.0,3.0.3,2.3.1,2.3.0,2.2.2,2.2.1,2.2.0,2.1.1,2.1.0,2.0.3,2.0.2,2.0.1,2.0.0");
      for (const t of ["op: \"apply\"", "autoInstall", "data-genn-update-pref\": \"autoInstall\""]) assert.ok(cl.includes(t), t);
    });

    await test("release publisher validates local bytes, uploads to a draft, reads back digests, then publishes idempotently", async () => {
      const pub = await import("./publish-release.mjs");
      const home = tempHome(), project = path.join(home, "project"), dist = path.join(home, "dist");
      fs.mkdirSync(project); fs.mkdirSync(dist);
      const version = "9.9.8", assetName = `dsh-lingxu-nexus-${version}.tgz`;
      const pkg = { name: "dsh-lingxu-nexus", version, fusion: { version: version + "-fusion.1" } };
      fs.writeFileSync(path.join(project, "package.json"), JSON.stringify(pkg));
      fs.writeFileSync(path.join(project, "nexus-release.json"), JSON.stringify({ history: [{ version, summary: "Fixture summary", changes: ["First verified change", "Second verified change"] }] }));
      const files = fixtureFiles(version);
      files["package/package.json"] = JSON.stringify({ name: "dsh-lingxu-nexus", version, dsh: { id: "dsh-lingxu-nexus", version } });
      const tgz = tgzOf(Object.entries(files).map(([name, body]) => ({ name, body })));
      const tgzPath = path.join(dist, assetName); fs.writeFileSync(tgzPath, tgz);
      const sums = `${hash(tgz)}  ${assetName}\n`;
      const checksumsPath = path.join(dist, "SHA256SUMS.txt"); fs.writeFileSync(checksumsPath, sums);
      const checked = pub.verifyReleaseAssets({ root: project, tgzPath, checksumsPath });
      assert.equal(checked.version, version); assert.equal(checked.assetSha256, hash(tgz)); assert.equal(checked.checksumSize, Buffer.byteLength(sums));
      const notes = pub.renderReleaseNotes(version, project);
      assert.match(notes, /First verified change/);
      assert.ok(notes.includes("<!-- LINGXU_FUSION_RELEASE:9.9.8-fusion.1 -->"), "release notes must carry the Fusion updater marker");
      assert.equal(pub.verifyReleaseNotes(notes, version, project), "9.9.8-fusion.1");
      assert.throws(() => pub.verifyReleaseNotes("## notes without marker", version, project), /Fusion marker/);
      assert.throws(() => pub.verifyReleaseNotes(notes.replace("9.9.8-fusion.1", "9.9.8-fusion.2"), version, project), /Fusion marker/);
      const badSums = path.join(home, "bad-sums.txt"); fs.writeFileSync(badSums, "0".repeat(64) + `  ${assetName}\n`);
      assert.throws(() => pub.verifyReleaseAssets({ root: project, tgzPath, checksumsPath: badSums }), /exact digest/);
      const token = "github_pat_fixture_publisher_SECRET_123456";
      let requests = 0;
      await assert.rejects(() => pub.publishRelease({ root: project, tgzPath, checksumsPath, token: "", fetchImpl: () => { requests += 1; } }), /Set LINGXU_GITHUB_TOKEN/);
      assert.equal(requests, 0, "missing credentials must be rejected before network access");
      const remote = { release: null, uploads: [], creates: 0, patches: 0 }, base = "https://api.github.com/repos/" + pub.DEFAULT_REPOSITORY;
      remote.fetchImpl = async (url, init = {}) => {
        requests += 1; const method = init.method || "GET", u = String(url);
        assert.equal(init.headers.authorization, "Bearer " + token, "every publisher call must be authenticated without putting the token in the URL");
        assert.ok(!u.includes(token));
        if (u === base) return Response.json({ full_name: pub.DEFAULT_REPOSITORY, private: true });
        if (u === `${base}/releases/tags/v${version}`) return remote.release && !remote.release.draft ? Response.json(remote.release) : Response.json({ message: "Not Found" }, { status: 404 });
        if (u === `${base}/releases` && method === "POST") { remote.creates += 1; const request = JSON.parse(init.body); assert.equal(request.draft, true); remote.release = { id: 500, tag_name: request.tag_name, name: request.name, draft: true, prerelease: false, assets: [] }; return Response.json(remote.release, { status: 201 }); }
        if (u === `${base}/releases/500` && method === "GET") return Response.json(remote.release);
        if (u.startsWith(`https://uploads.github.com/repos/${pub.DEFAULT_REPOSITORY}/releases/500/assets?name=`) && method === "POST") {
          const name = decodeURIComponent(u.split("name=")[1]); assert.ok(Buffer.isBuffer(init.body)); assert.equal(init.headers["content-type"], "application/octet-stream");
          const asset = { id: 501 + remote.uploads.length, name, size: init.body.length, digest: "sha256:" + hash(init.body), state: "uploaded" }; remote.uploads.push({ name, bytes: init.body }); remote.release.assets.push(asset); return Response.json(asset, { status: 201 });
        }
        if (u === `${base}/releases/500` && method === "PATCH") { const request = JSON.parse(init.body); assert.equal(request.draft, false); assert.equal(request.prerelease, false); remote.patches += 1; Object.assign(remote.release, request, { published_at: "2026-12-31T00:00:00Z", html_url: "https://github.com/" + pub.DEFAULT_REPOSITORY + "/releases/tag/v" + version }); return Response.json(remote.release); }
        throw new Error(`Unexpected publisher request ${method} ${u}`);
      };
      const lines = [];
      const result = await pub.publishRelease({ root: project, tgzPath, checksumsPath, token, fetchImpl: remote.fetchImpl, log: (line) => lines.push(line) });
      assert.equal(result.ok, true); assert.equal(result.draft, false); assert.equal(result.prerelease, false); assert.equal(result.tag, "v" + version); assert.equal(result.reusedExisting, false);
      assert.ok(String(remote.release.body).includes("<!-- LINGXU_FUSION_RELEASE:9.9.8-fusion.1 -->"), "published body keeps the Fusion updater marker");
      assert.equal(remote.creates, 1); assert.equal(remote.patches, 1); assert.equal(remote.uploads.length, 2); assert.equal(remote.uploads[0].name, "SHA256SUMS.txt"); assert.equal(remote.uploads[1].name, assetName);
      assert.equal(remote.uploads[1].bytes.length, tgz.length); assert.equal(hash(remote.uploads[1].bytes), hash(tgz)); assert.equal(result.assets.find((a) => a.name === assetName).sha256, hash(tgz));
      assert.ok(!JSON.stringify(result).includes(token) && !lines.join("\n").includes(token), "the publisher must never echo credentials");
      const before = requests;
      const repeated = await pub.publishRelease({ root: project, tgzPath, checksumsPath, token, fetchImpl: remote.fetchImpl });
      assert.equal(repeated.reusedExisting, true); assert.equal(repeated.tag, result.tag); assert.equal(remote.creates, 1); assert.equal(remote.uploads.length, 2); assert.ok(requests > before, "an existing published release is verified, not duplicated");
    });
  } finally {
    u.resetReleaseCache();
    for (const dir of temps) { try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} }
  }
}
