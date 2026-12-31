#!/usr/bin/env node
// Enable versioned hooks in this clone. Safe to run more than once.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const hook = path.join(root, ".githooks", "post-commit");
if (!fs.existsSync(hook)) {
  console.error("Missing versioned hook: .githooks/post-commit");
  process.exit(1);
}
const r = spawnSync("git", ["-C", root, "config", "--local", "core.hooksPath", ".githooks"], { stdio: "inherit", windowsHide: true });
if (r.status === 0) console.log("Auto-sync enabled: a successful commit on main pushes to origin/main. Override one commit with LINGXU_SKIP_AUTOSYNC=1.");
process.exitCode = r.status ?? 1;
