#!/usr/bin/env node
// Push-main synchronizer for the private Lingxu Nexus release repository.
// Runtime plugin code is offline; this maintenance helper only responds to an explicit git commit.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// GitHub reports this account/repository as the canonical location; the former
// lexuqun URL redirects here. Keep pushes on the canonical URL so a later
// account-alias change cannot silently break release synchronization.
const expectedRemote = "https://github.com/aileyuexuan/dsh-lingxu-nexus.git";
const branch = "main";
const args = new Set(process.argv.slice(2));
const fromHook = args.has("--from-hook");
const dryRun = args.has("--dry-run");
const gitDir = path.join(root, ".git");
const logFile = path.join(gitDir, "lingxu-autosync.log");
const stateFile = path.join(gitDir, "lingxu-autosync-state.json");
const redact = (text) => String(text || "").replace(/([a-z]+:\/\/)[^/@\s]+@/gi, "$1[redacted]@");

function git(argv, extra = {}) {
  return spawnSync("git", ["-C", root, ...argv], {
    encoding: "utf8",
    windowsHide: true,
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0", GCM_INTERACTIVE: "never" },
    maxBuffer: 8 * 1024 * 1024,
    ...extra,
  });
}

function record(level, message) {
  const line = `${new Date().toISOString()} [${level}] ${redact(message).trim()}\n`;
  try {
    if (fs.existsSync(logFile) && fs.statSync(logFile).size > 262144) {
      const tail = fs.readFileSync(logFile, "utf8").slice(-131072);
      fs.writeFileSync(logFile, tail, "utf8");
    }
    fs.appendFileSync(logFile, line, "utf8");
  } catch {}
  if (!fromHook || level === "ERROR" || level === "WARN") process.stderr.write(line);
}

function saveState(state) {
  try { fs.writeFileSync(stateFile, JSON.stringify(state, null, 2) + "\n", "utf8"); } catch {}
}

async function main() {
  if (!fs.existsSync(gitDir)) {
    record("ERROR", "This directory is not a Git work tree; run this helper from the delivery repository.");
    return 2;
  }
  const head = git(["rev-parse", "HEAD"]).stdout?.trim();
  const current = git(["symbolic-ref", "--quiet", "--short", "HEAD"]).stdout?.trim();
  const remote = git(["remote", "get-url", "origin"]).stdout?.trim();
  const base = { at: new Date().toISOString(), branch: current || null, commit: head || null, remote: redact(remote || null) };
  if (!head || current !== branch || remote !== expectedRemote) {
    const reason = !head ? "no commit yet" : current !== branch ? `branch is ${current || "detached"}, only ${branch} auto-syncs` : "origin is not the expected private repository";
    record(fromHook ? "INFO" : "ERROR", `sync skipped: ${reason}`);
    if (!fromHook) saveState({ ...base, ok: false, skipped: true, reason });
    return fromHook ? 0 : 2;
  }
  if (dryRun) {
    record("INFO", `dry-run: would push ${head} to origin/${branch}`);
    return 0;
  }
  let last = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    last = git(["push", "--porcelain", "--set-upstream", "origin", `HEAD:refs/heads/${branch}`], { timeout: 150000 });
    const output = `${last.stdout || ""}${last.stderr || ""}`.trim();
    if (last.status === 0) {
      const after = git(["rev-parse", "HEAD"]).stdout?.trim() || head;
      saveState({ ...base, at: new Date().toISOString(), ok: true, branch, commit: after, remote: expectedRemote, attempts: attempt });
      record("INFO", `synced ${after} to ${expectedRemote} (${attempt} attempt${attempt === 1 ? "" : "s"})${output ? "\n" + output : ""}`);
      if (!fromHook) process.stdout.write(`Synced ${after} to ${expectedRemote}\n`);
      return 0;
    }
    record("WARN", `push attempt ${attempt}/3 failed (status=${last.status}, error=${last.error?.code || "git"})\n${output}`);
    if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, 1500 * attempt));
  }
  const reason = `git push failed after 3 attempts (status=${last?.status}, error=${last?.error?.code || "git"}); local commit ${head} is retained and not lost`;
  saveState({ ...base, at: new Date().toISOString(), ok: false, branch, commit: head, remote: expectedRemote, attempts: 3, reason });
  record("ERROR", reason);
  return 1;
}

process.exitCode = await main();
