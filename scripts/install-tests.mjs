// Offline fresh-install contract tests. No real DSH profile or network endpoint is touched.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import crypto from "node:crypto";
const hash = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
function header(name, size) {
  const h = Buffer.alloc(512); h.write(name, 0, 100); h.write("0000644\0", 100); h.write("0000000\0", 108); h.write("0000000\0", 116); h.write(size.toString(8).padStart(11, "0") + "\0", 124); h.write("00000000000\0", 136); h.fill(0x20, 148, 156); h.write("0", 156); h.write("ustar\0", 257); h.write("00", 263); let sum = 0; for (const b of h) sum += b; h.write(sum.toString(8).padStart(6, "0") + "\0 ", 148); return h;
}
function archiveFor(version = "9.9.8") {
  const files = {
    "package/package.json": JSON.stringify({ name: "dsh-lingxu-nexus", version, dsh: { id: "dsh-lingxu-nexus", version } }), "package/index.js": "export default 1;",
    "package/client.js": "// fixture", "package/nexus-seal.json": JSON.stringify({ version }), "package/lib/nexus-release.js": "// fixture", "package/THIRD-PARTY-MIT-LICENSE.txt": "MIT fixture",
  };
  const chunks = [];
  for (const [name, text] of Object.entries(files)) { const b = Buffer.from(text); chunks.push(header(name, b.length), b, Buffer.alloc((512 - b.length % 512) % 512)); }
  chunks.push(Buffer.alloc(1024)); return zlib.gzipSync(Buffer.concat(chunks));
}
function profileFixture() {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "nexus-install-home-")), dir = path.join(home, "profiles", "desktop"); fs.mkdirSync(dir, { recursive: true });
  const profile = { name: "dsh-profile-desktop", private: true, dependencies: { "some-other-plugin": "1.0.0" }, dsh: { profile: { bundles: ["@deepseek-ai/dsh-base", "some-other-plugin"] } } };
  fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify(profile, null, 2) + "\n"); return home;
}
export async function runInstallerTests(test) {
  const inst = await import("./install-lingxu.mjs");
  const temps = [];
  try {
    await test("fresh installer accepts archive or release sources, requires an explicit DSH Home and never accepts tokens as arguments", async () => {
      assert.throws(() => inst.parseInstallerArgs(["--release", "latest"]), /Missing --dsh-home/); assert.throws(() => inst.parseInstallerArgs(["--dsh-home", "X", "--archive", "a.tgz", "--release", "latest"]), /exactly one source/);
      assert.equal(inst.parseInstallerArgs(["--dsh-home", "X", "--archive", "a.tgz"]).profile, "desktop"); assert.equal(inst.parseInstallerArgs(["--dsh-home", "X", "--release", "latest", "--profile", "work"]).profile, "work"); assert.throws(() => inst.parseInstallerArgs(["--dsh-home", "X", "--release", "latest", "--token", "secret"]), /Unknown option/);
      const work = fs.mkdtempSync(path.join(os.tmpdir(), "nexus-install-src-")); temps.push(work); const bytes = archiveFor(), archive = path.join(work, "dsh-lingxu-nexus-9.9.8.tgz"), sums = path.join(work, "SHA256SUMS.txt"); fs.writeFileSync(archive, bytes); fs.writeFileSync(sums, hash(bytes) + "  dsh-lingxu-nexus-9.9.8.tgz\n");
      const good = inst.prepareVerifiedArchive({ archivePath: archive, checksumsPath: sums, workRoot: work }); assert.equal(good.version, "9.9.8"); assert.equal(JSON.parse(fs.readFileSync(path.join(good.stage, "package.json"), "utf8")).version, "9.9.8");
      const bad = path.join(work, "bad.txt"); fs.writeFileSync(bad, "0".repeat(64) + "  dsh-lingxu-nexus-9.9.8.tgz\n"); assert.throws(() => inst.prepareVerifiedArchive({ archivePath: archive, checksumsPath: bad, workRoot: work }), /does not match this archive/);
      assert.throws(() => inst.prepareVerifiedArchive({ archivePath: archive, checksumsPath: sums, workRoot: work, expectedVersion: "9.9.9" }), /does not match the selected release/);
    });

    await test("fresh installer registers only its own bundle, creates the profile link and backs up an existing installation", async () => {
      const src = fs.mkdtempSync(path.join(os.tmpdir(), "nexus-install-stage-")); temps.push(src); const home = profileFixture(); temps.push(home); const bytes = archiveFor(), digest = hash(bytes);
      fs.writeFileSync(path.join(src, "package.json"), JSON.stringify({ name: "dsh-lingxu-nexus", version: "9.9.8", dsh: { id: "dsh-lingxu-nexus", version: "9.9.8" } })); fs.writeFileSync(path.join(src, "nexus-seal.json"), JSON.stringify({ version: "9.9.8" })); for (const f of ["index.js", "client.js", "lib/nexus-release.js", "THIRD-PARTY-MIT-LICENSE.txt"]) { fs.mkdirSync(path.dirname(path.join(src, f)), { recursive: true }); fs.writeFileSync(path.join(src, f), "fixture"); }
      const r = inst.installPreparedPackage({ dshHome: home, stage: src, version: "9.9.8", previous: { digest } });
      assert.equal(r.ok, true); assert.equal(r.backup, null); assert.equal(r.registrationUpdated, true); assert.equal(r.restartRequired, true);
      const plugin = path.join(home, "plugins", "dsh-lingxu-nexus"), link = path.join(home, "profiles", "desktop", "node_modules", "dsh-lingxu-nexus");
      assert.equal(fs.realpathSync(link), fs.realpathSync(plugin)); assert.equal(fs.lstatSync(link).isSymbolicLink(), true);
      const pkgPath = path.join(home, "profiles", "desktop", "package.json"), p = JSON.parse(fs.readFileSync(pkgPath, "utf8")); assert.equal(p.dependencies["dsh-lingxu-nexus"], "file:../../plugins/dsh-lingxu-nexus"); assert.equal(p.dependencies["some-other-plugin"], "1.0.0"); assert.deepEqual(p.dsh.profile.bundles.filter((x) => x === "dsh-lingxu-nexus").length, 1);
      fs.writeFileSync(path.join(plugin, "old-marker.txt"), "KEEP-ME"); const oldBytes = fs.readFileSync(pkgPath);
      const up = inst.installPreparedPackage({ dshHome: home, stage: src, version: "9.9.8" }); assert.ok(up.backup); assert.equal(fs.readFileSync(path.join(home, up.backup, "old-marker.txt"), "utf8"), "KEEP-ME"); assert.equal(fs.existsSync(path.join(plugin, "old-marker.txt")), false); assert.equal(fs.realpathSync(link), fs.realpathSync(plugin)); assert.equal(fs.readFileSync(pkgPath, "utf8"), oldBytes.toString("utf8"), "idempotent registration does not rewrite package.json");
    });

    await test("fresh installer restores previous bytes if registration fails and refuses unknown DSH layouts", async () => {
      const src = fs.mkdtempSync(path.join(os.tmpdir(), "nexus-install-stage-")); temps.push(src); const home = profileFixture(); temps.push(home); const plugin = path.join(home, "plugins", "dsh-lingxu-nexus");
      fs.writeFileSync(path.join(src, "package.json"), JSON.stringify({ name: "dsh-lingxu-nexus", version: "9.9.8", dsh: { id: "dsh-lingxu-nexus", version: "9.9.8" } })); fs.writeFileSync(path.join(src, "nexus-seal.json"), JSON.stringify({ version: "9.9.8" })); for (const f of ["index.js", "client.js", "lib/nexus-release.js", "THIRD-PARTY-MIT-LICENSE.txt"]) { fs.mkdirSync(path.dirname(path.join(src, f)), { recursive: true }); fs.writeFileSync(path.join(src, f), "fixture"); }
      inst.installPreparedPackage({ dshHome: home, stage: src, version: "9.9.8" }); fs.writeFileSync(path.join(plugin, "old-marker.txt"), "RESTORE-ME"); const pkgPath = path.join(home, "profiles", "desktop", "package.json"); fs.writeFileSync(pkgPath, JSON.stringify({ name: "dsh-profile-desktop", dependencies: {}, dsh: { profile: { bundles: [] } } }));
      const realRename = fs.renameSync; let hold;
      try { fs.renameSync = (from, to) => { if (String(to) === pkgPath) throw new Error("simulated profile write failure"); return realRename(from, to); }; assert.throws(() => inst.installPreparedPackage({ dshHome: home, stage: src, version: "9.9.8" }), /previous installation was restored/); } finally { fs.renameSync = realRename; }
      assert.equal(fs.readFileSync(path.join(plugin, "old-marker.txt"), "utf8"), "RESTORE-ME"); assert.equal(JSON.stringify(JSON.parse(fs.readFileSync(pkgPath, "utf8")).dsh.profile.bundles), "[]"); assert.ok(!fs.existsSync(path.join(home, "plugin-backups", "lingxu-old-link-anything")));
      assert.equal(fs.readFileSync(pkgPath, "utf8"), JSON.stringify({ name: "dsh-profile-desktop", dependencies: {}, dsh: { profile: { bundles: [] } } }));
      assert.throws(() => inst.installPreparedPackage({ dshHome: home, profile: "missing", stage: src, version: "9.9.8" }), /DSH profile not found/);
      const odd = fs.mkdtempSync(path.join(os.tmpdir(), "nexus-install-odd-")); temps.push(odd); fs.mkdirSync(path.join(odd, "profiles", "desktop"), { recursive: true }); fs.writeFileSync(path.join(odd, "profiles", "desktop", "package.json"), "{}"); assert.throws(() => inst.installPreparedPackage({ dshHome: odd, stage: src, version: "9.9.8" }), /Unsupported DSH profile format/);
    });

    await test("installer fetches only the owned GitHub Release assets with a private token, verifies them and installs into the selected DSH Home", async () => {
      const targetHome = profileFixture(), work = fs.mkdtempSync(path.join(os.tmpdir(), "nexus-install-work-")); temps.push(targetHome, work); const tgz = archiveFor(), assetName = "dsh-lingxu-nexus-9.9.8.tgz", sums = Buffer.from(hash(tgz) + "  " + assetName + "\n");
      const rel = { tag_name: "v9.9.8", name: "v9.9.8", body: "verified release", published_at: "2026-12-31T00:00:00Z", draft: false, prerelease: false, assets: [{ id: 101, name: "SHA256SUMS.txt", size: sums.length, digest: "sha256:" + hash(sums) }, { id: 102, name: assetName, size: tgz.length, digest: "sha256:" + hash(tgz) }] };
      const token = "github_pat_fixture_installer_SECRET_123456", seen = [];
      const fetchImpl = async (url, init = {}) => { const auth = init.headers && init.headers.authorization; seen.push({ url: String(url), auth }); if (auth !== "Bearer " + token) return new Response("{}", { status: 404 }); if (String(url).endsWith("/releases?per_page=30")) return Response.json([rel]); if (String(url).endsWith("/assets/101")) return new Response(sums, { status: 200, headers: { "content-length": String(sums.length) } }); if (String(url).endsWith("/assets/102")) return new Response(tgz, { status: 200, headers: { "content-length": String(tgz.length) } }); return new Response("{}", { status: 404 }); };
      await assert.rejects(() => inst.installLingxu({ dshHome: targetHome, fromRelease: "latest", env: {}, fetchImpl, workDir: work }), /Could not read the release channel \(auth-required\)/);
      seen.length = 0;
      const installed = await inst.installLingxu({ dshHome: targetHome, fromRelease: "latest", env: { LINGXU_GITHUB_TOKEN: token }, fetchImpl, workDir: work });
      assert.equal(installed.ok, true); assert.equal(installed.channel, "github-releases"); assert.equal(installed.installedVersion, "9.9.8"); assert.equal(installed.digest, hash(tgz)); assert.equal(JSON.parse(fs.readFileSync(path.join(targetHome, "plugins", "dsh-lingxu-nexus", "package.json"), "utf8")).version, "9.9.8");
      assert.ok(seen.length >= 3 && seen.every((call) => call.auth === "Bearer " + token), "release listing and both asset downloads must use the token only in the Authorization header");
      assert.ok(seen.every((call) => call.url.startsWith("https://api.github.com/repos/aileyuexuan/dsh-lingxu-nexus/releases")), "the installer must not access upstream repositories or arbitrary links");
      assert.equal(JSON.parse(fs.readFileSync(path.join(targetHome, "profiles", "desktop", "package.json"), "utf8")).dependencies["dsh-lingxu-nexus"], "file:../../plugins/dsh-lingxu-nexus");
    });
  } finally { for (const d of temps) { try { fs.rmSync(d, { recursive: true, force: true }); } catch {} } }
}
