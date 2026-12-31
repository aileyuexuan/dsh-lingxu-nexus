// Fork-owned release information. No upstream release feed, generic installer,
// GitHub credential access, or background network polling lives in this module.
import fs from "node:fs";

export const NEXUS_REPOSITORY = "https://github.com/aileyuexuan/dsh-lingxu-nexus";
export const NEXUS_RELEASES = NEXUS_REPOSITORY + "/releases";

function readJson(url) {
  try {
    return JSON.parse(fs.readFileSync(url, "utf8"));
  } catch {
    return null;
  }
}

export function localVersion() {
  const pkg = readJson(new URL("../package.json", import.meta.url));
  return String((pkg && pkg.version) || "0.0.0");
}

/**
 * Return the signed local release manifest. This deliberately does not fetch
 * GitHub: the delivery repository is private and the runtime holds no tokens.
 * hasUpdate:false therefore means "no newer version is claimed by this local
 * manifest", not "GitHub confirmed that the installation is current".
 */
export async function checkUpdate() {
  const pkg = readJson(new URL("../package.json", import.meta.url));
  const manifest = readJson(new URL("../nexus-release.json", import.meta.url));
  const currentVersion = String((pkg && pkg.version) || "0.0.0");
  if (!manifest || !Array.isArray(manifest.history) || String(manifest.version) !== currentVersion) {
    return {
      ok: false,
      source: "nexus-bundled-manifest",
      currentVersion,
      repoUrl: NEXUS_REPOSITORY,
      releasesUrl: NEXUS_RELEASES,
      error: "release-manifest-mismatch",
    };
  }
  const current = manifest.history.find((entry) => entry && entry.version === currentVersion) || null;
  const releaseNotes = current ? {
    ...current,
    title: current.title || ("灵枢核心 NEXUS v" + currentVersion),
    changes: Array.isArray(current.changes) ? current.changes.slice() : [],
  } : null;
  return {
    ok: true,
    source: "nexus-bundled-manifest",
    currentVersion,
    latestVersion: currentVersion,
    hasUpdate: false,
    remoteChecked: false,
    updateMode: "manual",
    visibility: "private",
    repoUrl: NEXUS_REPOSITORY,
    releasesUrl: NEXUS_RELEASES,
    commitsUrl: NEXUS_REPOSITORY + "/commits/main",
    releaseName: "灵枢核心 NEXUS v" + currentVersion,
    releaseNotes,
    notes: current ? current.changes.map((line) => "• " + line).join("\n") : "",
    history: manifest.history.slice(),
    canInstallAutomatically: false,
    updateNotice: "此页面只展示随当前安装包签发的版本记录，不联网检查或自动安装更新。新版本由维护者提交并同步到私有仓库，再由用户手动安装。",
  };
}

/** Legacy write endpoint: fail closed, with no download, extraction, or child process. */
export function applyUpdate() {
  return {
    ok: false,
    applied: false,
    disabled: true,
    error: "自动安装已停用。请从私有仓库获取新版本并手动安装。",
  };
}
