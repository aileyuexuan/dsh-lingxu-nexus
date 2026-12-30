import fs from "node:fs"; import path from "node:path"; import { spawnSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."); const files = [];
(function walk(dir) { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { if (e.name === "node_modules" || e.name === ".git") continue; const p = path.join(dir, e.name); if (e.isDirectory()) walk(p); else if (/\.(?:m?js|cjs)$/.test(e.name)) files.push(p); } })(root);
let bad = 0; for (const f of files) { const r = spawnSync(process.execPath, ["--check", f], { encoding: "utf8" }); if (r.status !== 0) { bad++; console.error("FAIL", path.relative(root, f), r.stderr); } }
console.log(`${files.length - bad}/${files.length} JavaScript files passed syntax check`); process.exitCode = bad ? 1 : 0;
