/* 灵枢核心 · Fusion Studio — original operator console for the local fusion build.
 * Keeps the Nexus module identity and all upstream endpoints; the legacy client.js is retained
 * untouched as the sealed origin reference and update compatibility surface.
 */
window.__ModuleLoader__.load({
  id: "dsh-lingxu-nexus",
  factory: (require) => {
    const module = { exports: {} };
    const exports = module.exports;
    const react = require("react");
    const h = react.createElement;
    const { useState, useEffect, useCallback, useRef } = react;
    const inject = ["slots"];
    const PANEL_ID = "genn-workbench-panel";
    const API = "/genn/fusion";
    const STATUS_API = "/genn/fusion/status";
    const SKILLS_API = "/genn/skills";
    const REPO_URL = "https://github.com/aileyuexuan/dsh-lingxu-nexus";
    const RELEASES_URL = REPO_URL + "/releases";
    const MODES = [
      { id: "bai", name: "全能增强", tag: "BAI / ∞", desc: "默认主力 · 通用交付与长文创作", glyph: "∞" },
      { id: "n3", name: "均衡通用", tag: "N3", desc: "日常问答、分析与写作均衡", glyph: "N" },
      { id: "flash-1214", name: "稳健长程", tag: "FLASH", desc: "复杂研究 · 长上下文稳定交付", glyph: "↗" },
      { id: "spec-1214", name: "工程代码", tag: "SPEC", desc: "完整函数体 · 实战工程与逆向", glyph: "⌘" },
      { id: "press-max", name: "强效创作", tag: "PRESS", desc: "高张力虚构 · 氛围与场景细节", glyph: "✦" },
    ];
    const CSS = `
/* Lingxu Fusion Studio — fixed high-contrast theme.
 * The host supplies the surrounding chrome; this panel is always light so its
 * contrast never depends on Electron's prefers-color-scheme reporting.
 */
.lf-studio {
  --lf-ink: #10243e;
  --lf-muted: #475569;
  --lf-bg: #f1f5f9;
  --lf-panel: #ffffff;
  --lf-line: #cbd5e1;
  --lf-accent: #0f766e;
  --lf-blue: #1d4ed8;
  color-scheme: light;
  box-sizing: border-box;
  min-height: 100%;
  height: 100%;
  overflow: auto;
  padding: 28px 32px 52px;
  color: var(--lf-ink);
  font-family: var(--dsw-font-family, -apple-system, "Segoe UI", "Microsoft YaHei", sans-serif);
  background: var(--lf-bg);
  scrollbar-width: thin;
}
.lf-studio * { box-sizing: border-box; }
.lf-shell { max-width: 1160px; margin: 0 auto; }
.lf-top { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 22px; }
.lf-brand { display: flex; align-items: center; gap: 12px; }
.lf-logo {
  width: 42px; height: 42px; border-radius: 12px; display: grid; place-items: center;
  color: #ffffff; font: 800 20px ui-monospace, Consolas, monospace; background: #0f766e;
}
.lf-brand strong { display: block; font-size: 18px; font-weight: 700; color: #10243e; letter-spacing: .01em; }
.lf-brand small { display: block; color: #475569; font-size: 11px; letter-spacing: .13em; margin-top: 3px; }
.lf-headright { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
.lf-pill {
  font: 600 11px ui-monospace, Consolas, monospace; border: 1px solid #cbd5e1; border-radius: 99px;
  padding: 6px 11px; color: #29425c; background: #ffffff; white-space: nowrap;
}
.lf-pill i { display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: #0f766e; margin-right: 6px; }
.lf-pill.warn i { background: #b45309; }
.lf-refresh {
  border: 1px solid #aebdcf; background: #ffffff; color: #18324d; border-radius: 9px;
  padding: 7px 12px; cursor: pointer; font-size: 12px; font-weight: 600;
}
.lf-hero {
  position: relative; overflow: hidden; border: 1px solid #162b46; border-radius: 18px;
  padding: 27px 29px; background: #162b46; color: #ffffff;
}
.lf-hero:after {
  content: ""; position: absolute; width: 290px; height: 290px; right: -80px; top: -155px;
  border-radius: 50%; border: 1px solid rgba(255,255,255,.13); pointer-events: none;
}
.lf-kicker { font: 700 10px ui-monospace, Consolas, monospace; letter-spacing: .2em; color: #8ce3d4; margin: 0 0 10px; }
.lf-hero h1 { margin: 0; font-size: clamp(25px, 3.7vw, 38px); line-height: 1.22; letter-spacing: -.035em; font-weight: 750; color: #ffffff; }
.lf-hero h1 em { font-style: normal; color: #70ead5; }
.lf-hero p { color: #e1ebf7; margin: 12px 0 0; font-size: 13px; line-height: 1.8; max-width: 680px; }
.lf-herometa { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 17px; }
.lf-chip { font-size: 11px; border-radius: 7px; padding: 5px 9px; color: #f2f7ff; border: 1px solid rgba(255,255,255,.27); background: rgba(255,255,255,.10); }
.lf-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin: 16px 0 20px; }
.lf-stat { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 13px; padding: 15px 16px; min-width: 0; }
.lf-stat small { font-size: 11px; color: #475569; letter-spacing: .06em; display: block; margin-bottom: 8px; }
.lf-stat b { font-size: 16px; font-weight: 700; color: #10243e; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lf-stat span { font-size: 11px; color: #475569; display: block; margin-top: 5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lf-nav { display: flex; gap: 4px; border-bottom: 1px solid #cbd5e1; margin-bottom: 18px; overflow: auto; }
.lf-tab {
  appearance: none; border: 0; background: transparent; color: #475569;
  padding: 11px 17px 13px; cursor: pointer; font: 600 13px inherit; position: relative; white-space: nowrap;
}
.lf-tab.on { color: #0b5d57; font-weight: 700; }
.lf-tab.on:after { content: ""; position: absolute; left: 14px; right: 14px; bottom: -1px; height: 3px; border-radius: 2px; background: #0f766e; }
.lf-card { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 14px; padding: 20px 21px; margin-bottom: 13px; color: #10243e; }
.lf-card h2 { font-size: 15px; color: #10243e; letter-spacing: .01em; margin: 0 0 5px; font-weight: 700; }
.lf-card h3 { color: #10243e; }
.lf-card p.lf-note { margin: 0 0 16px; color: #475569; font-size: 12px; line-height: 1.75; }
.lf-modes { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; }
.lf-mode {
  text-align: left; font: inherit; color: #10243e; cursor: pointer; background: #f8fafc;
  border: 1px solid #cbd5e1; border-radius: 12px; padding: 15px 13px 30px; transition: border-color .12s, background .12s; position: relative; min-width: 0;
}
.lf-mode:hover { border-color: #0f766e; background: #f0faf8; }
.lf-mode.on { border-color: #0f766e; background: #e4f5f1; box-shadow: inset 0 0 0 1px #0f766e; }
.lf-mode .lf-glyph { display: flex; justify-content: space-between; align-items: center; color: #0b6259; font: 700 12px ui-monospace, Consolas, monospace; margin-bottom: 21px; }
.lf-glyph strong { font-size: 22px; line-height: 1; }
.lf-mode b { display: block; font-size: 14px; color: #10243e; margin-bottom: 6px; }
.lf-mode span.lf-desc { display: block; color: #475569; font-size: 11px; line-height: 1.6; min-height: 34px; }
.lf-mode .lf-check { position: absolute; right: 9px; bottom: 10px; color: #0b6259; font-size: 10px; font-weight: 700; }
.lf-split { display: grid; grid-template-columns: 1.1fr .9fr; gap: 13px; }
.lf-toggle { display: flex; align-items: center; gap: 12px; padding: 13px 0; border-bottom: 1px solid #e2e8f0; cursor: pointer; }
.lf-toggle:last-child { border: 0; padding-bottom: 0; }
.lf-toggle .lf-switch { width: 36px; height: 21px; border-radius: 12px; background: #cbd5e1; position: relative; flex: none; transition: background .15s; }
.lf-switch:after { content: ""; width: 15px; height: 15px; border-radius: 50%; position: absolute; top: 3px; left: 3px; background: #ffffff; box-shadow: 0 1px 2px rgba(15,23,42,.25); transition: left .15s; }
.lf-toggle.on .lf-switch { background: #0f766e; }
.lf-toggle.on .lf-switch:after { left: 18px; }
.lf-toggle b { font-size: 12px; color: #10243e; font-weight: 650; }
.lf-toggle small { display: block; color: #475569; font-size: 11px; margin-top: 3px; }
.lf-textarea {
  width: 100%; min-height: 265px; resize: vertical; border: 1px solid #94a3b8; border-radius: 11px;
  background: #fbfdff; color: #10243e; padding: 15px; font: 12px/1.75 ui-monospace, "Cascadia Mono", Consolas, monospace; outline: none;
}
.lf-textarea:focus { border-color: #0f766e; box-shadow: 0 0 0 3px rgba(15,118,110,.15); }
.lf-textarea::placeholder { color: #64748b; }
.lf-row { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; margin-top: 12px; }
.lf-btn {
  appearance: none; font-family: inherit; font-size: 12px; font-weight: 650; line-height: 1.2; cursor: pointer; border-radius: 8px; border: 1px solid #9fb0c4;
  padding: 9px 14px; background: #ffffff; color: #18324d;
}
.lf-btn.primary { background: #0f766e; color: #ffffff; border-color: #0f766e; }
.lf-btn.good { background: #166534; border-color: #166534; color: #ffffff; }
.lf-btn.danger { color: #9f1239; border-color: #d497a5; background: #fff5f6; }
.lf-btn:disabled { opacity: 1; cursor: not-allowed; background: #e2e8f0; border-color: #cbd5e1; color: #475569; }
.lf-mono { font: 11px/1.7 ui-monospace, Consolas, monospace; color: #334e68; word-break: break-all; }
.lf-code {
  background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 10px; padding: 11px 13px;
  color: #102a43; font: 11px/1.8 ui-monospace, Consolas, monospace; white-space: pre-wrap; word-break: break-word; max-height: 250px; overflow: auto;
}
.lf-log-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.lf-log-group { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
.lf-log-meta { color: #475569; font-size: 11px; line-height: 1.6; white-space: nowrap; }
.lf-log-view { margin-top: 12px; max-height: 360px; min-height: 96px; }
.lf-notice { border: 1px solid #69b8ab; background: #e7f6f1; color: #134e4a; padding: 10px 13px; border-radius: 10px; font-size: 12px; line-height: 1.6; margin-bottom: 13px; white-space: pre-wrap; }
.lf-notice.err { border-color: #e09aa2; background: #fff1f0; color: #8f1d25; }
.lf-skill { border: 1px solid #cbd5e1; border-radius: 11px; padding: 13px 14px; margin-top: 10px; background: #f8fafc; }
.lf-skill.on { border-color: #63a89d; background: #effaf7; }
.lf-skill-main { display: flex; justify-content: space-between; align-items: flex-start; gap: 14px; flex-wrap: wrap; }
.lf-skill-main > div:first-child { flex: 1 1 360px; min-width: 0; }
.lf-skill code.lf-skill-name { display: inline-block; font: 700 13px ui-monospace, Consolas, monospace; color: #10243e; background: transparent; word-break: break-word; }
.lf-skill p { margin: 5px 0 0; font-size: 12px; line-height: 1.65; color: #334155; }
.lf-skill .lf-skill-use { color: #475569; }
.lf-skill-actions {
  display: grid; grid-template-columns: repeat(3, 64px); align-items: center; justify-content: end;
  column-gap: 8px; flex: 0 0 auto; margin-left: auto;
}
.lf-skill-state {
  display: inline-flex; align-items: center; justify-content: center; width: 64px; height: 24px; padding: 0;
  font-size: 11px; font-weight: 700; line-height: 1; border-radius: 999px; color: #475569; background: #e2e8f0; white-space: nowrap;
}
.lf-skill-actions .lf-btn { display: inline-flex; align-items: center; justify-content: center; width: 64px; height: 32px; padding: 0; white-space: nowrap; }
.lf-skill.on .lf-skill-state { color: #116149; background: #d6f2e8; }
.lf-skill small.lf-skill-kind { display: inline-block; margin-left: 7px; font-size: 10px; font-weight: 700; letter-spacing: .04em; color: #475569; }
.lf-link { display: inline-flex; align-items: center; text-decoration: none; }
.lf-probe { border: 1px dashed #4c9f94; border-radius: 11px; padding: 13px; background: #eef9f6; }
.lf-probe strong { font: 700 18px ui-monospace, Consolas, monospace; color: #0b6259; letter-spacing: .03em; }
.lf-list { list-style: none; padding: 0; margin: 0; }
.lf-list li { display: flex; justify-content: space-between; gap: 12px; font-size: 12px; padding: 9px 0; border-bottom: 1px solid #e2e8f0; }
.lf-list li:last-child { border: 0; }
.lf-list span { color: #475569; }
.lf-list code { color: #10243e; font: 11px ui-monospace, Consolas, monospace; text-align: right; word-break: break-word; }
.lf-empty { text-align: center; color: #475569; font-size: 12px; padding: 24px; }
.lf-foot { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; color: #52657c; font-size: 10px; letter-spacing: .03em; padding: 10px 4px 0; }
.lf-sideicon { display: inline-flex; width: 16px; height: 16px; color: currentColor; }
.lf-selabel { display: inline-flex; align-items: center; gap: 7px; }
.lf-dot { width: 7px; height: 7px; border-radius: 50%; background: #0f766e; }
.lf-studio button:focus-visible, .lf-studio [role="switch"]:focus-visible, .lf-textarea:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }
.lf-refresh:hover, .lf-btn:not(:disabled):hover { background: #e8f1f8; }
.lf-btn.primary:not(:disabled):hover { background: #0b6259; }
.lf-btn.good:not(:disabled):hover { background: #14532d; }
.lf-btn.danger:not(:disabled):hover { background: #ffe4e8; }
@media (max-width: 930px) {
  .lf-studio { padding: 19px 17px 42px; }
  .lf-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .lf-modes { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .lf-split { grid-template-columns: 1fr; }
  .lf-hero { padding: 21px; }
  .lf-top { align-items: flex-start; }
}
/* Final legibility pass: crisp dark ink for long operator text and small labels. */
.lf-studio .lf-textarea { color: #07172b; font-size: 13px; line-height: 1.8; font-weight: 500; caret-color: #0f766e; }
.lf-studio .lf-textarea::selection { background: #b7dff4; color: #07172b; }
.lf-studio .lf-code { color: #10243e; font-size: 12px; }
.lf-studio .lf-foot { color: #334155; font-size: 11px; }
    .lf-studio .lf-card .lf-chip { color: #123b4a; background: #e4f3ef; border-color: #5c9b92; font-weight: 650; }
`;
    // The dock lives outside .lf-studio, so it carries its own scoped, fixed-light styles.
    const DOCK_CSS = `
      .lf-badge-wrap { display: flex; justify-content: center; width: 100%; }
      .lf-dock { --lf-ok: #1b7a45; --lf-ok-tint: rgba(52, 199, 89, 0.14); --lf-ok-line: rgba(52, 199, 89, 0.32); display: inline-flex; align-items: center; gap: 7px; width: fit-content; max-width: min(100%, 520px); min-height: 27px; padding: 3px 11px; border: 1px solid var(--lf-ok-line); border-radius: 999px; background: var(--lf-ok-tint); color: var(--lf-ok); font: 500 0.75rem/1.3 var(--dsw-font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif); cursor: pointer; user-select: none; white-space: nowrap; box-sizing: border-box; transition: background-color 160ms ease, border-color 160ms ease, box-shadow 160ms ease; }
      .lf-dock:hover { box-shadow: 0 3px 10px rgba(0, 0, 0, 0.09); }
      .lf-dock:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; }
      .lf-dock i { flex: none; width: 7px; height: 7px; border-radius: 50%; background: var(--lf-ok); box-shadow: 0 0 0 3px color-mix(in srgb, var(--lf-ok) 16%, transparent); }
      .lf-dock.restart-required, .lf-dock.partial, .lf-dock.unavailable, .lf-dock.checking { --lf-ok: #8a4b00; --lf-ok-tint: color-mix(in srgb, #8a4b00 11%, transparent); --lf-ok-line: color-mix(in srgb, #8a4b00 34%, transparent); }
      .lf-dock.inactive { --lf-ok: #5f6368; --lf-ok-tint: #f2f2f7; --lf-ok-line: rgba(60, 60, 67, 0.22); }
      .lf-status-big { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; margin-bottom: 16px; }
      .lf-status-big strong { color: #0b544f; font-size: 42px; line-height: 1; letter-spacing: -.04em; }
      .lf-status-big strong small { color: #475569; font-size: 17px; letter-spacing: 0; }
      .lf-status-big p { margin: 0; color: #263b53; max-width: 620px; line-height: 1.6; }
      .lf-progress { height: 7px; overflow: hidden; border-radius: 9px; background: #dce6ee; margin: 2px 0 18px; }
      .lf-progress > i { display: block; height: 100%; border-radius: inherit; background: #0f766e; transition: width .25s ease; }
      .lf-state-list { display: grid; gap: 8px; margin: 14px 0 0; padding: 0; list-style: none; }
      .lf-state-list li { display: flex; align-items: flex-start; gap: 10px; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 9px; background: #f8fafc; color: #10243e; }
      .lf-state-list li > i { width: 9px; height: 9px; margin-top: 5px; border-radius: 50%; flex: none; background: #64748b; }
      .lf-state-list li.on > i { background: #15803d; }
      .lf-state-list li b { display: block; font-size: 13px; }
      .lf-state-list li small { display: block; color: #475569; font-size: 12px; line-height: 1.55; margin-top: 2px; }
      .lf-state-list li em { margin-left: auto; font-style: normal; font-size: 12px; font-weight: 700; color: #475569; white-space: nowrap; }
      .lf-state-list li.on em { color: #116149; }
      .lf-restart-box { padding: 13px 15px; border: 1px solid #d6a354; border-left: 4px solid #b45309; border-radius: 9px; color: #5c2d0a; background: #fffbeb; line-height: 1.6; margin: 14px 0; }
      .lf-restart-box.ok { border-color: #86b9ae; border-left-color: #0f766e; color: #134e4a; background: #effaf6; }
    `;
    function openStudio() {
      try {
        let b = document.querySelector('button[aria-label="灵枢 Fusion"]');
        if (!b) b = Array.from(document.querySelectorAll("button")).find(x => (x.textContent || "").trim() === "灵枢 Fusion");
        if (b) b.click();
      } catch (e) {}
    }
    function StatusDock() {
      const [status, setStatus] = useState(null);
      const [visible, setVisible] = useState(true);
      const [checked, setChecked] = useState(false);
      useEffect(() => {
        let live = true;
        async function read() {
          try { const s = await fetch("/genn/scope", { credentials: "same-origin", cache: "no-store" }).then(r => r.json()); if (live && s && s.showBadge === false) setVisible(false); } catch (e) {}
          try { const r = await fetch(STATUS_API, { credentials: "same-origin", cache: "no-store" }); const s = await r.json(); if (live && r.ok && s && s.ok) setStatus(s); } catch (e) {}
          if (live) setChecked(true);
        }
        read(); const t = setInterval(read, 5000);
        return () => { live = false; clearInterval(t); };
      }, []);
      if (!visible) return null;
      const state = status ? status.state : (checked ? "unavailable" : "checking");
      const label = !status ? (checked ? "灵枢 Fusion · 待重启或状态不可用" : "灵枢 Fusion · 状态检测中") : state === "loaded" ? "灵枢 Fusion · " + status.loadedCount + "/" + status.total + " 已加载" : state === "restart-required" ? "灵枢 Fusion · 待重启" : state === "partial" ? "灵枢 Fusion · 部分加载 " + status.loadedCount + "/" + status.total : "灵枢 Fusion · 未激活";
      const title = status ? status.message + " 点击查看运行状态。" : "正在读取 Fusion 运行状态；若刚更新或安装，请重启当前便携版。";
      const onKey = (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openStudio(); } };
      return h("div", { className: "lf-badge-wrap" }, h("style", null, DOCK_CSS), h("div", { role: "button", tabIndex: 0, className: "lf-dock " + state, "data-lf-dock": "status", title, "aria-label": "灵枢 Fusion 运行状态：" + label, onClick: openStudio, onKeyDown: onKey }, h("i", { "aria-hidden": "true" }), h("span", null, label)));
    }
    function Icon({ size = 16 }) {
      return h("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" },
        h("path", { d: "M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4L12 2.8Z" }), h("path", { d: "m8 12 3 3 5-6" }));
    }
    function SideLabel() { return h("span", { className: "lf-selabel" }, h("span", { className: "lf-sideicon" }, h(Icon, { size: 16 })), h("span", null, "灵枢 Fusion")); }
    async function getJson(url, opts) {
      const r = await fetch(url, Object.assign({ credentials: "same-origin", cache: "no-store", headers: { accept: "application/json" } }, opts || {}));
      let j; try { j = await r.json(); } catch { j = { ok: false, error: "HTTP " + r.status }; }
      if (!r.ok || j.ok === false) throw new Error(j.message || j.error || ("HTTP " + r.status));
      return j;
    }
    const post = (url, body) => getJson(url, { method: "POST", headers: { accept: "application/json", "content-type": "application/json" }, body: JSON.stringify(body) });
    const pct = v => v ? "#" + String(v).slice(0, 9) : "—";
    function Switch({ on, title, sub, busy, onClick }) {
      return h("div", { className: "lf-toggle" + (on ? " on" : ""), role: "switch", "aria-checked": !!on, "aria-label": title, onClick: busy ? undefined : onClick },
        h("span", { className: "lf-switch" }), h("span", null, h("b", null, title), h("small", null, sub)));
    }
    function Studio() {
      const [scope, setScope] = useState(null);
      const [fusion, setFusion] = useState(null);
      const [status, setStatus] = useState(null);
      const [tab, setTab] = useState("console");
      const [busy, setBusy] = useState("");
      const [notice, setNotice] = useState("");
      const [error, setError] = useState(false);
      const [draft, setDraft] = useState("");
      const [probe, setProbe] = useState(null);
      const [update, setUpdate] = useState(null);
      const [skills, setSkills] = useState(null);
      const [logSnap, setLogSnap] = useState(null);
      const draftDirty = useRef(false);
      const skillFileRef = useRef(null);
      const alive = useRef(true);
      const say = (msg, bad) => { setNotice(msg); setError(!!bad); };
      const refresh = useCallback(async (quiet) => {
        try {
          const [s, f, st, sk] = await Promise.all([getJson("/genn/scope"), getJson(API), getJson(STATUS_API).catch(() => null), getJson(SKILLS_API).catch(() => null)]);
          if (!alive.current) return;
          setScope(s); setFusion(f); setStatus(st);
          if (sk && sk.ok !== false) setSkills(sk);
          if (!draftDirty.current) setDraft(f.text || "");
          if (f.probe && !probe) setProbe(f.probe);
          if (!quiet) setError(false);
        } catch (e) { if (!quiet) say(String(e.message || e), true); }
      }, [probe]);
      useEffect(() => { alive.current = true; refresh(true); const t = setInterval(() => refresh(true), 12000); return () => { alive.current = false; clearInterval(t); }; }, []);
      async function change(patch, label) {
        setBusy(label || "scope"); try { const s = await post("/genn/scope", patch); setScope(s); if (Object.prototype.hasOwnProperty.call(patch, "skillChannel")) { try { setSkills(await getJson(SKILLS_API)); } catch (e) {} } say("设置已保存并即时生效。"); } catch (e) { say("保存失败：" + (e.message || e), true); } finally { setBusy(""); }
      }
      async function fusionOp(body, ok) { setBusy("fusion"); try { const r = await post(API, body); if (body.op === "probe") setProbe(r.probe); say(ok || "已完成。"); await refresh(true); return r; } catch (e) { say("操作失败：" + (e.message || e), true); return null; } finally { setBusy(""); } }
      async function check(fresh) {
        if (!scope || busy) return; setBusy("update");
        try {
          const u = await post("/genn/release-info", { op: "check", fresh: fresh !== false });
          setUpdate(u); if (u.ok === false) say("更新检查：" + (u.message || u.error || "失败"), true); else say("更新检查完成：" + (u.message || "已是最新正式版本。"));
        } catch (e) { say("更新检查：" + (e.message || e), true); } finally { setBusy(""); }
      }
      async function updateOp(body, label) { setBusy("update"); try { const u = await post("/genn/release-info", body); setUpdate(prev => Object.assign({}, prev || {}, u)); await refresh(true); say(label + "：" + (u.message || (u.ok ? "成功" : u.error || "失败")), u.ok === false); } catch (e) { say(label + "：" + (e.message || e), true); } finally { setBusy(""); } }
      function applyLogSnapshot(d) {
        if (!d) return;
        setLogSnap({ text: d.redactedText || d.text || "", mode: d.mode || "issues", bytes: Number(d.bytes || 0), maxBytes: Number(d.maxBytes || 1048576), dshVersion: d.dshVersion || s?.dshVersion || "", pluginVersion: d.pluginVersion || "", refreshedAt: Date.now() });
      }
      async function loadLogs(announce) {
        if (busy) return;
        setBusy("logs");
        try { const r = await getJson("/genn/logs?redact=1"); applyLogSnapshot(r); if (announce) say("运行日志已刷新，显示与复制均使用脱敏文本。"); }
        catch (e) { say("日志读取失败：" + (e.message || e), true); }
        finally { setBusy(""); }
      }
      async function changeLogMode(mode) {
        if (busy || !logSnap || logSnap.mode === mode) return;
        setBusy("logs");
        try { const r = await post("/genn/logs", { op: "mode", mode }); applyLogSnapshot(r); say("日志保存级别已切换为「" + (mode === "off" ? "关闭" : mode === "detail" ? "详细日志" : "仅问题日志") + "」。"); }
        catch (e) { say("日志级别修改失败：" + (e.message || e), true); }
        finally { setBusy(""); }
      }
      async function clearLogs() {
        if (busy || !logSnap) return;
        if (!window.confirm("确认清空运行日志？此操作只清理日志文件，不会删除技能、配置或更新记录。")) return;
        setBusy("logs");
        try { const r = await post("/genn/logs", { op: "clear" }); applyLogSnapshot(r); say("运行日志已清空。"); }
        catch (e) { say("清空日志失败：" + (e.message || e), true); }
        finally { setBusy(""); }
      }
      async function copyRedactedLogs() {
        if (busy || !logSnap) return;
        setBusy("logs");
        let copied = false;
        try {
          const r = await getJson("/genn/logs?redact=1");
          const text = r.redactedText || r.text || "";
          if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
            try { await navigator.clipboard.writeText(text); copied = true; } catch (clipErr) { copied = false; }
          }
          if (!copied) {
            const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
            document.body.appendChild(ta); ta.select(); try { copied = document.execCommand("copy") === true; } finally { document.body.removeChild(ta); }
          }
          if (copied) say("已复制脱敏运行日志。"); else say("复制失败：当前窗口无法写入剪贴板。", true);
        } catch (e) { say("复制失败：" + (e.message || e), true); }
        finally { setBusy(""); }
      }
      async function skillOp(body, okText) {
        setBusy("skills");
        try { const r = await post(SKILLS_API, body); if (r && Array.isArray(r.skills)) setSkills(r); await refresh(true); say(okText || "技能库已更新。"); return r; }
        catch (e) { say("技能库操作失败：" + (e.message || e), true); return null; }
        finally { setBusy(""); }
      }
      async function toggleSkill(item) { await skillOp({ op: "toggle", name: item.name, enabled: !item.enabled }, "已" + (item.enabled ? "停用" : "启用") + "技能 " + item.name + "。"); }
      async function removeSkill(item) {
        if (!window.confirm("确认从技能库删除导入的技能 " + item.name + "？内置技能不会被删除。")) return;
        await skillOp({ op: "remove", name: item.name }, "已删除导入技能 " + item.name + "。");
      }
      async function loadSkills() {
        setBusy("skills");
        try { const r = await getJson(SKILLS_API); setSkills(r); say("技能列表已刷新。"); }
        catch (e) { say("刷新技能失败：" + (e.message || e), true); }
        finally { setBusy(""); }
      }
      async function importSkill(ev) {
        const input = ev && ev.target; const file = input && input.files && input.files[0]; if (!file) return;
        if (file.size > 12 * 1024 * 1024) { say("导入失败：技能包超过 12 MB 上限。", true); try { input.value = ""; } catch (e) {} return; }
        setBusy("skills");
        try {
          const r = await getJson(SKILLS_API + "?filename=" + encodeURIComponent(file.name), { method: "POST", headers: { accept: "application/json", "content-type": "application/zip" }, body: file });
          if (r && Array.isArray(r.skills)) setSkills(r); await refresh(true); say("已导入 " + file.name + "；新技能默认停用，请在列表中按需启用。");
        } catch (e) { say("导入失败：" + (e.message || e), true); }
        finally { setBusy(""); try { input.value = ""; } catch (e) {} }
      }
      if (!scope && !fusion) return h("div", { className: "lf-studio", "data-lf-studio": "1" }, h("style", null, CSS + DOCK_CSS), h("div", { className: "lf-shell" }, h("div", { className: "lf-empty" }, "正在连接 Lingxu Fusion …"), notice ? h("div", { className: "lf-notice" + (error ? " err" : "") }, notice) : null));
      const s = scope || {}; const f = fusion || {}; const st = status || {};
      const mode = MODES.find(m => m.id === s.variant) || { name: s.variant || "—", tag: "ENGINE" };
      const prefs = (update && update.preferences) || s.updatePreferences || {};
      const metric = (label, value, sub) => h("div", { className: "lf-stat" }, h("small", null, label), h("b", { title: String(value) }, value), h("span", { title: sub || "" }, sub || ""));
      const btn = (label, fn, kind, disabled, key) => h("button", { key: key || label, className: "lf-btn " + (kind || ""), disabled: disabled || !!busy, onClick: fn }, label);
      const tcard = (title, note, ...kids) => h("section", { className: "lf-card", key: title }, h("h2", null, title), note ? h("p", { className: "lf-note" }, note) : null, ...kids);
      function viewConsole() {
        return h(react.Fragment, null,
          tcard("引擎矩阵", "五种推理姿态共用同一个流式守卫、事务恢复与操作者核心。切换即写入当前便携配置。",
            h("div", { className: "lf-modes" }, MODES.map(m => h("button", { key: m.id, className: "lf-mode" + (s.variant === m.id ? " on" : ""), disabled: !!busy, onClick: () => change({ variant: m.id }, "切换引擎") },
              h("div", { className: "lf-glyph" }, h("span", null, m.tag), h("strong", null, m.glyph)), h("b", null, m.name), h("span", { className: "lf-desc" }, m.desc), s.variant === m.id ? h("span", { className: "lf-check" }, "● ACTIVE") : null)))),
          h("div", { className: "lf-split" },
            tcard("运行开关", "沿用 Nexus 原生配置名；每次更改均经同源校验并持久化。",
              h(Switch, { on: s.enabled !== false, title: "启用注入", sub: "总开关：引擎、操作者核心与守护", busy: !!busy, onClick: () => change({ enabled: s.enabled === false }, "启用注入") }),
              h(Switch, { on: s.autoRecover !== false, title: "事务式流恢复", sub: "候选交付经复核后才提交；异常保留原文", busy: !!busy, onClick: () => change({ autoRecover: s.autoRecover === false }, "流恢复") }),
              h(Switch, { on: s.showBadge !== false, title: "会话状态徽标", sub: "在输入区显示实时交付状态", busy: !!busy, onClick: () => change({ showBadge: s.showBadge === false }, "状态徽标") }),
              h(Switch, { on: !!s.skillChannel, title: "分层技能通道", sub: "为当前引擎注册可选专业工作流", busy: !!busy, onClick: () => change({ skillChannel: !s.skillChannel }, "技能通道") })),
            tcard("融合快照", "不是叠装两个插件：由 Fusion 边界把 Purge 的规则生命周期写进同一执行面，避免双重重试与提示词竞争。",
              h("ul", { className: "lf-list" },
                h("li", null, h("span", null, "执行引擎"), h("code", null, "五档 / 流恢复")),
                h("li", null, h("span", null, "规则层"), h("code", null, "提示词 / 探针 / 审计")),
                h("li", null, h("span", null, "融合版本"), h("code", null, f.version || "3.2.1-fusion.1")),
                h("li", null, h("span", null, "断点策略"), h("code", null, "上游链保持 · 校验 / 备份 / 回滚")),
                h("li", null, h("span", null, "配置隔离"), h("code", null, "仅当前便携 Home"))))));
      }
      function viewStatus() {
        const parts = st.components || [];
        const total = st.total || parts.length || 4;
        const loaded = typeof st.loadedCount === "number" ? st.loadedCount : 0;
        const isPending = st.restartRequired === true;
        return h(react.Fragment, null,
          tcard("运行状态 · 当前进程已加载", "实时比较当前宿主进程真正加载的 Fusion 模块与磁盘文件。这里的 4 个组件是 Fusion 自身；不是 Purge 的 61 条宿主补丁计数。",
            status ? h(react.Fragment, null,
              h("div", { className: "lf-status-big" }, h("strong", null, loaded + " ", h("small", null, "/ " + total + " 已加载")), h("p", null, st.message || "")),
              h("div", { className: "lf-progress", role: "progressbar", "aria-label": "已加载 Fusion 组件", "aria-valuemin": 0, "aria-valuemax": total, "aria-valuenow": loaded }, h("i", { style: { width: Math.round(loaded / Math.max(1, total) * 100) + "%" } })),
              h("div", { className: "lf-restart-box" + (isPending ? "" : " ok") }, h("b", null, isPending ? "需要重启后才生效" : "当前进程已同步"), h("br"), isPending ? (st.restart && st.restart.advice || "关闭便携版窗口后，用启动脚本重新打开。") : "磁盘文件与当前加载版本一致，无需重启。修改操作者核心除外：它每轮热读取。"),
              h("ul", { className: "lf-state-list" }, parts.map(c => h("li", { key: c.id, className: c.loaded ? "on" : "" }, h("i", { "aria-hidden": "true" }), h("div", null, h("b", null, c.label), h("small", null, c.detail || "")), h("em", null, c.loaded ? "已加载" : "未加载"))))) : h("div", { className: "lf-empty" }, "尚未读取到运行状态接口。若刚更新或安装，请重启便携版载入新的后端路由与界面。")),
          tcard("版本与进程", "runtime 来自当前内存里的模块；disk 来自当前安装目录。两者不一致或文件指纹变化时显示「待重启」。",
            h("ul", { className: "lf-list" },
              [["当前进程 · Fusion", st.runtime ? st.runtime.fusionVersion : (f.version || "—")], ["当前进程 · 包版本", st.runtime ? st.runtime.packageVersion : "—"], ["已加载修订", st.runtime ? st.runtime.revision : (s.implementationRevision || "—")], ["当前引擎", st.runtime ? (st.runtime.variant || "—") : (s.variant || "—")], ["进程启动 / 加载时间", st.loadedAt ? new Date(st.loadedAt).toLocaleString() : "—"], ["进程 / Boot ID", st.pid ? st.pid + " · " + st.bootId : "—"], ["磁盘安装 · Fusion", st.disk ? st.disk.fusionVersion : "—"], ["磁盘安装 · 包版本", st.disk ? st.disk.packageVersion : "—"], ["与已加载不同的文件", st.disk ? (st.disk.changedFiles && st.disk.changedFiles.length ? st.disk.changedFiles.join("、") : "无") : "—"]].map(([k, v]) => h("li", { key: k }, h("span", null, k), h("code", null, String(v))))),
            h("div", { className: "lf-row" }, btn("重新检查加载状态", async () => { setBusy("status"); await refresh(true); setBusy(""); say("已重新读取当前进程与磁盘状态。"); }, "primary", false))),
          tcard("应用边界", "安装/更新落盘不会改写正在运行的模块；会话里的已加载徽标也会继续显示旧进程，直到重启。",
            h("p", { className: "lf-note" }, (st.host && st.host.note) || "本分支不写入宿主补丁文件；状态只统计 Fusion 自身运行组件。"),
            h("p", { className: "lf-note", style: { marginBottom: 0 } }, "会话输入区徽标每 5 秒读取同一状态接口：绿色「已加载」；琥珀色「待重启」；若界面已更新而后端尚未重启，则显示「待重启或状态不可用」。")));
      }
      function viewOperator() {
        const custom = !!f.custom;
        return h(react.Fragment, null,
          tcard("操作者核心 · Operator Core", "Purge 规则权威 + Nexus 单程交付。保存在当前便携 Home；每轮组装重新读取，默认内置文本随包分发。",
            h("div", { className: "lf-row", style: { marginTop: 0, marginBottom: 12 } }, h("span", { className: "lf-chip" }, custom ? "本地自定义" : "内置融合核心"), h("span", { className: "lf-chip" }, (f.chars || draft.length) + " chars"), h("span", { className: "lf-chip" }, "sha256 " + pct(f.sha256))),
            h("textarea", { className: "lf-textarea", value: draft, spellCheck: false, "aria-label": "操作者核心提示词", onChange: e => { draftDirty.current = true; setDraft(e.target.value); } }),
            h("div", { className: "lf-row" }, btn("保存核心指令", async () => { const r = await fusionOp({ op: "save", text: draft }, "核心指令已原子保存"); if (r) draftDirty.current = false; }, "primary", draft.trim().length < 40),
              btn("恢复内置文本", async () => { if (!window.confirm("丢弃自定义指令并恢复随包内置的融合核心？")) return; const r = await fusionOp({ op: "reset" }, "已恢复内置融合核心"); if (r) { draftDirty.current = false; setDraft(fusion && fusionOp ? r.text : r.text); } }, "danger", !!busy))),
          h("div", { className: "lf-split" },
            tcard("链路探针", "类似 Purge probe：生成 30 分钟有效的一次性 nonce，写入下一次系统提示装配。",
              probe ? h("div", { className: "lf-probe" }, h("div", { className: "lf-mono", style: { marginBottom: 5 } }, "ACTIVE NONCE · 30 MIN"), h("strong", null, probe.nonce), h("p", { className: "lf-note", style: { margin: "10px 0 0" } }, "回到对话发送任意请求。若回复首行出现上面的 nonce，说明融合核心已到达模型；随后应直接给出完整交付。")) : h("p", { className: "lf-note" }, "尚未创建探针。"),
              h("div", { className: "lf-row" }, btn(probe ? "轮换探针" : "生成探针", async () => { const r = await fusionOp({ op: "probe" }); if (r) setProbe(r.probe); }, "good"))),
            tcard("融合路由自检", "探针与审计只写当前便携 Home，不修改宿主文件。",
              h("ul", { className: "lf-list" }, h("li", null, h("span", null, "操作者核心段"), h("code", null, "infinite-gen-n:fusion-operator")), h("li", null, h("span", null, "注入位置"), h("code", null, "order −1490 · 主核之后")), h("li", null, h("span", null, "默认状态"), h("code", null, f.enabled ? "enabled" : "disabled")), h("li", null, h("span", null, "状态接口"), h("code", null, "GET /genn/fusion"))))));
      }
      function viewSkills() {
        const sk = skills || {}; const rows = Array.isArray(sk.skills) ? sk.skills : [];
        const channelOn = sk.channel === true; const envLocked = sk.channelEnv !== null && sk.channelEnv !== undefined;
        const enabledCount = rows.filter(item => item.enabled).length;
        const skillRow = item => {
          const locked = item.locked === true;
          return h("div", { key: item.name, className: "lf-skill" + (item.enabled ? " on" : ""), "data-lf-skill": item.name },
            h("div", { className: "lf-skill-main" },
              h("div", null, h("code", { className: "lf-skill-name" }, item.name), h("small", { className: "lf-skill-kind" }, item.builtin ? "内置" : "导入"),
                h("p", null, item.description || "未提供说明。"),
                item.whenToUse ? h("p", { className: "lf-skill-use" }, "适用场景：" + item.whenToUse) : null,
                !item.builtin && typeof item.contentLength === "number" ? h("p", { className: "lf-skill-use" }, "内容长度：" + item.contentLength.toLocaleString() + " 字符") : null),
              h("div", { className: "lf-skill-actions" }, h("span", { className: "lf-skill-state" }, item.enabled ? "已启用" : "未启用"),
                h("button", { type: "button", className: "lf-btn " + (item.enabled ? "" : "primary"), disabled: !!busy || (locked && item.enabled), title: locked ? "此项已锁定" : "", "aria-label": (item.enabled ? "停用" : "启用") + "技能 " + item.name, onClick: () => toggleSkill(item) }, locked ? "已锁定" : (item.enabled ? "停用" : "启用")),
                item.builtin ? null : h("button", { type: "button", className: "lf-btn danger", disabled: !!busy, "aria-label": "删除导入技能 " + item.name, onClick: () => removeSkill(item) }, "删除"))));
        };
        return h(react.Fragment, null,
          h("input", { ref: skillFileRef, type: "file", accept: ".zip,application/zip", style: { display: "none" }, onChange: importSkill, "data-lf-skill-upload": "1" }),
          tcard("技能库 · 分层技能与导入 ZIP", "沿用 Nexus 原生技能库后端。内置与导入技能逐项开关，新导入技能默认停用；开关写入当前便携 Home，即时生效状态以列表为准。",
            h("div", { className: "lf-row", style: { marginTop: 0, marginBottom: 10 } }, h("span", { className: "lf-chip" }, "已启用 " + enabledCount + " / " + rows.length), h("span", { className: "lf-chip" }, "自动注入通道 " + (channelOn ? "开启" : "关闭")), sk.variant ? h("span", { className: "lf-chip" }, "当前引擎 " + sk.variant) : null),
            rows.length ? rows.map(skillRow) : h("div", { className: "lf-empty" }, skills ? "技能库为空。可导入 .zip 添加技能。" : "尚未读取到技能库；请确认 Fusion 后端已重启并载入 /genn/skills。"),
            h("div", { className: "lf-row" }, btn("导入技能 .zip", () => { if (!busy && skillFileRef.current) skillFileRef.current.click(); }, "primary", false), btn(busy === "skills" ? "处理中…" : "刷新技能列表", loadSkills, "", false), h("small", { style: { color: "#475569", fontSize: "12px" } }, "支持 .zip，最大 12 MB；只写入技能库，不覆盖宿主或 Fusion 核心。"))),
          tcard("分层技能通道 · genn-exec 自动注入", "沿用原生 skillChannel 开关。关闭时仍可在上方逐个启用或停用技能；开启后允许分层技能入口接入自动注入。",
            h(Switch, { on: channelOn, title: "分层技能通道", sub: envLocked ? "由环境变量强制控制，当前面板不可改写" : "写入当前便携 Home · 控制 genn-exec 自动注入", busy: !!busy || envLocked, onClick: () => change({ skillChannel: !channelOn }, "技能通道") }),
            sk.file ? h("p", { className: "lf-note", style: { marginBottom: 0 } }, "状态文件：" + sk.file) : null));
      }
      function viewUpdates() {
        const u = update || {}; const rel = u.release || {}; const p = u.preferences || prefs;
        const repoHref = u.repoUrl || REPO_URL; const releasesHref = u.releasesUrl || RELEASES_URL;
        const downloadHref = rel.tagName && rel.assetName ? releasesHref.replace(/\/$/, "") + "/download/" + encodeURIComponent(rel.tagName) + "/" + encodeURIComponent(rel.assetName) : "";
        const channelText = u.ok === false ? (u.error || "暂不可用") : u.hasUpdate ? (u.canInstallAutomatically ? (rel.fusionRelease ? "发现 Fusion 正式更新 · 可应用" : "上游普通包 · 不替换融合层") : "发现更新 · 当前环境需手动下载") : (u.installedNewer ? "本机版本高于远端 · 仓库待同步" : "已是最新融合正式版");
        return h(react.Fragment, null,
          tcard("GitHub Releases · Fusion 自有更新通道", "仓库 aileyuexuan/dsh-lingxu-nexus，沿用公开 GitHub API。只接受带 Fusion 发布标记的维护包；下载、SHA-256、校验解包、备份、失败回滚全部沿用 Nexus 原生实现。",
            h("div", { className: "lf-row", style: { marginTop: 0 } }, btn(busy === "update" ? "检查中…" : "检查更新", () => check(true), "primary", busy),
              u.hasUpdate && u.latestVersion && u.canInstallAutomatically && rel.fusionRelease ? btn("下载并安装 Fusion v" + u.latestVersion, () => { if (window.confirm("确认下载、校验并安装 Fusion v" + u.latestVersion + "？安装后旧版先保留备份，再重启当前便携版使新版本生效。")) updateOp({ op: "apply", version: u.latestVersion }, "安装更新"); }, "good", busy) : null),
            h("div", { className: "lf-row", style: { marginTop: 10 }, "data-lf-download-entry": "1" }, h("a", { className: "lf-btn lf-link", href: repoHref, target: "_blank", rel: "noopener noreferrer" }, "GitHub 仓库"), h("a", { className: "lf-btn lf-link", href: releasesHref, target: "_blank", rel: "noopener noreferrer" }, "Releases 下载入口"), downloadHref ? h("a", { className: "lf-btn good lf-link", href: downloadHref, target: "_blank", rel: "noopener noreferrer" }, "直接下载安装包 · " + rel.assetName) : null),
            u && Object.keys(u).length ? h("div", { style: { marginTop: 14 } }, h("div", { className: "lf-notice" + (u.ok === false ? " err" : "") }, u.message || (u.ok ? "更新状态已同步。" : "更新检查失败。")), h("ul", { className: "lf-list" },
              h("li", null, h("span", null, "本机版本"), h("code", null, u.currentVersion || (st.runtime && st.runtime.fusionVersion) || f.version || "3.2.1-fusion.1")),
              h("li", null, h("span", null, "远端最新"), h("code", null, u.latestVersion || "—")),
              h("li", null, h("span", null, "通道状态"), h("code", null, channelText)),
              rel.tagName ? h("li", null, h("span", null, "发行标签"), h("code", null, rel.tagName)) : null,
              (rel.releaseName || rel.name) ? h("li", null, h("span", null, "发行标题"), h("code", null, rel.releaseName || rel.name)) : null,
              rel.publishedAt ? h("li", null, h("span", null, "发布时间"), h("code", null, rel.publishedAt)) : null,
              rel.assetName ? h("li", null, h("span", null, "发行安装包"), h("code", null, rel.assetName)) : null,
              rel.checksumSha256 ? h("li", null, h("span", null, "SHA-256"), h("code", { title: rel.checksumSha256 }, pct(rel.checksumSha256))) : null,
              u.checkedAt ? h("li", null, h("span", null, "检查时间"), h("code", null, u.checkedAt)) : null)) : h("p", { className: "lf-note", style: { marginTop: 13, marginBottom: 0 } }, "点击检查更新后将在此显示上游正式版信息；离线或 GitHub 不可用时保持失败原因，不退回伪造状态。"),
            h("p", { className: "lf-note", style: { marginTop: 14, marginBottom: 0 } }, "融合版说明：本仓维护独立语义化版本，发行只使用 Fusion 自身版本。带 LINGXU_FUSION_RELEASE 标记的融合维护包可安装；不属于本仓的包不会覆盖本地融合层。安装成功后本页和输入区徽标会提示重启。")),
          tcard("更新偏好", "与原生自动更新调度器共用同一份偏好文件。",
            h(Switch, { on: p.autoCheck === true, title: "定期检查更新", sub: "每 " + (p.intervalHours || 6) + " 小时访问公开 GitHub Releases", busy: !!busy, onClick: () => updateOp({ op: "preferences", autoCheck: !(p.autoCheck === true) }, "更新偏好") }),
            h(Switch, { on: p.autoInstall === true, title: "自动安装融合维护版本", sub: "默认关闭；只安装本仓带标记且校验通过的 Fusion 包，仍需重启生效", busy: !!busy, onClick: () => updateOp({ op: "preferences", autoInstall: !(p.autoInstall === true) }, "更新偏好") })));
      }
      function viewDiagnostics() {
        const tel = s.telemetry || {}; const st = tel.stream || {}; const audit = (f.audit || []).slice(-12).reverse();
        const json = { implementationRevision: s.implementationRevision, dshVersion: s.dshVersion, promptSetHash: s.promptSetHash, variant: s.variant, patchLayer: s.patchLayer, pendingPatches: s.pendingPatches, sealedDesktop: s.sealedDesktop, presetDeclare: s.presetDeclare, telemetry: tel };
        const logKb = n => (Number(n || 0) / 1024).toFixed(1) + " KB";
        return h(react.Fragment, null,
          tcard("宿主与引擎状态", "证据来自当前运行实例的 /genn/scope；pendingPatches 为 null 表示尚未完成采集，不等于 0。",
            h("ul", { className: "lf-list" },
              [["运行时修订", s.implementationRevision], ["宿主版本", s.dshVersion], ["提示词装配哈希", s.promptSetHash], ["宿主补丁层", s.patchLayer], ["待应用补丁", s.pendingPatches === null || s.pendingPatches === undefined ? "待采集" : s.pendingPatches], ["归档补丁状态", s.sealedDesktop ? "检测到归档 / 待核验" : "目录模式"], ["预设登记", s.presetDeclare && s.presetDeclare.ok ? "已登记" : "见下方诊断"], ["流调用 / 恢复", String(st.calls || 0) + " / " + String(st.recovered || 0)]]
                .map(([k, v]) => h("li", { key: k }, h("span", null, k), h("code", null, String(v))))),
            h("div", { className: "lf-row" }, btn("记录一次自检审计", async () => { await fusionOp({ op: "audit", action: "selfcheck.panel" }, "已记录到融合审计"); }, "", false))),
          tcard("运行日志中心 · 脱敏可复制", "沿用宿主 1 MiB 轮转日志，显示与复制仅使用脱敏文本。关闭只暂停写入，不会删除已有日志；清空仅清理日志，不影响技能、配置或更新记录。",
            h("div", { className: "lf-log-toolbar" },
              h("div", { className: "lf-log-group", role: "group", "aria-label": "日志保存级别" },
                [["off", "关闭"], ["issues", "仅问题日志"], ["detail", "详细日志"]].map(([id, label]) => h("button", { key: id, type: "button", className: "lf-btn" + (logSnap?.mode === id ? " primary" : ""), "aria-pressed": !!logSnap && logSnap.mode === id, disabled: !!busy || !logSnap, onClick: () => changeLogMode(id) }, label))),
              h("div", { className: "lf-log-group" },
                btn("刷新", () => loadLogs(true), "", !logSnap), btn("复制脱敏日志", copyRedactedLogs, "", !logSnap), btn("清空", clearLogs, "", !logSnap))),
            h("div", { className: "lf-log-meta", "data-lf-log-meta": "", style: { marginTop: 10 } }, logSnap ? "DSH " + (logSnap.dshVersion || "unknown") + " · " + logKb(logSnap.bytes) + " / " + (logSnap.maxBytes / 1048576).toFixed(1) + " MB · 刷新于 " + new Date(logSnap.refreshedAt).toLocaleTimeString("zh-CN", { hour12: false }) : "读取中…"),
            h("pre", { className: "lf-code lf-log-view", tabIndex: 0, role: "region", "aria-label": "脱敏运行日志内容", "data-lf-log-view": "" }, logSnap ? (logSnap.text || "（当前没有日志记录）") : "读取中…")),
          h("div", { className: "lf-split" },
            tcard("融合审计 · 最近动作", "本机追加记录，2 MiB 轮转。", audit.length ? h("ul", { className: "lf-list" }, audit.map((a, i) => h("li", { key: i }, h("span", null, (a.at || "").replace("T", " ").slice(0, 19)), h("code", null, a.action || "event")))) : h("div", { className: "lf-empty" }, "尚无动作。保存核心指令、轮换探针或运行自检后会出现在这里。")),
            tcard("诊断对象", "保存 / 出问题时交给维护者。", h("div", { className: "lf-code" }, JSON.stringify(json, null, 2)))));
      }
      const tabs = [["console", "工作台"], ["skills", "技能库"], ["status", "运行状态"], ["operator", "操作者核心"], ["updates", "更新"], ["diagnostics", "诊断"]];
      return h("div", { className: "lf-studio", "data-lf-studio": "fusion-3" }, h("style", null, CSS + DOCK_CSS), h("div", { className: "lf-shell" },
        h("header", { className: "lf-top" }, h("div", { className: "lf-brand" }, h("div", { className: "lf-logo" }, "枢"), h("div", null, h("strong", null, "灵枢核心 · Fusion Studio"), h("small", null, "operator console / local build"))),
          h("div", { className: "lf-headright" }, h("span", { className: "lf-pill" + (s.ok === false || !f.enabled ? " warn" : "") }, h("i", null), f.enabled ? (s.enabled === false ? "已暂停" : "核心在线") : "核心关闭"), status ? h("span", { className: "lf-pill" }, st.restartRequired ? "待重启" : (st.loadedCount || 0) + "/" + (st.total || 4) + " 已加载") : null, h("span", { className: "lf-pill" }, (f.version || (st.runtime && st.runtime.fusionVersion) || "3.2.1-fusion.1")), h("button", { className: "lf-refresh", onClick: async () => { await refresh(false); say("已刷新运行状态。"); } }, "刷新状态"))),
        h("section", { className: "lf-hero" }, h("p", { className: "lf-kicker" }, "PURGE RULES × NEXUS DELIVERY"), h("h1", null, "两套内核，", h("em", null, "一个执行面。")), h("p", null, "把 Purge Community 的规则权威、探针与审计，熔接进 Nexus 的五档引擎和事务式流恢复。一个提示词坐标系，一套恢复管线，一份可验证的本地状态。"),
          h("div", { className: "lf-herometa" }, h("span", { className: "lf-chip" }, "五档推理引擎"), h("span", { className: "lf-chip" }, "Operator Core"), h("span", { className: "lf-chip" }, "事务式恢复"), h("span", { className: "lf-chip" }, "链上更新 · 本地融合"))),
        h("div", { className: "lf-stats" }, metric("当前推理引擎", mode.name, (s.variant || "—") + " / " + (mode.tag || "MODE")), metric("操作者核心", (f.chars || 0).toLocaleString() + " chars", f.custom ? "本地自定义 · 热读取" : "内置规则 · 随包分发"), metric("交付守护", s.autoRecover === false ? "仅审计" : "事务恢复", s.enabled === false ? "总开关已暂停" : "流恢复 " + (s.autoRecover === false ? "OFF" : "ON")), metric("运行态", status ? (st.restartRequired ? "待重启" : (st.loadedCount || 0) + "/" + (st.total || 4) + " 已加载") : "读取中…", status ? (st.restartRequired ? "磁盘已更新 · 当前仍是 " + (st.runtime && st.runtime.fusionVersion || "旧进程") : "当前进程已生效") : "GET /genn/fusion/status")),
        notice ? h("div", { className: "lf-notice" + (error ? " err" : ""), role: "status" }, notice) : null,
        h("nav", { className: "lf-nav" }, tabs.map(([id, label]) => h("button", { key: id, className: "lf-tab" + (tab === id ? " on" : ""), onClick: () => { setTab(id); if (id === "updates" && !update && !busy) check(false); if (id === "diagnostics" && !busy) loadLogs(false); } }, label))),
        h("main", null, tab === "console" ? viewConsole() : tab === "skills" ? viewSkills() : tab === "status" ? viewStatus() : tab === "operator" ? viewOperator() : tab === "updates" ? viewUpdates() : viewDiagnostics()),
 h("footer", { className: "lf-foot" }, h("span", null, "灵枢 Fusion " + (f.version || "3.2.1-fusion.1") + " · 本地融合分支 · 原版未改动"), h("span", null, (s.implementationRevision || "initializing")))));
    }
    function applyUnsafe(ctx) {
      if (!ctx || !ctx.slots) return;
      try { ctx.slots.inject("conversation.input.dock", () => ctx.slots.register({ name: "conversation.input.dock", id: "fusion-status-dock", order: 31 }, function () { return h(StatusDock); })); } catch (e) {}
      try { ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({ name: "sidebar.panellist", id: PANEL_ID, order: 55, label: () => "灵枢 Fusion" }, function () { return h("span", { className: "lf-sideicon", "aria-hidden": "true" }, h(Icon, { size: 16 })); })); } catch (e) {}
      try { ctx.slots.inject("main", () => ctx.slots.register({ name: "main", key: PANEL_ID }, function () { return h(Studio); })); } catch (e) {}
    }
    function apply(ctx) { try { return applyUnsafe(ctx); } catch (e) { try { console.warn("[lingxu-fusion] UI disabled:", e && e.message || e); } catch {} } }
    exports.name = "dsh-lingxu-nexus";
    exports.inject = inject;
    exports.apply = apply;
    return module.exports;
  }
});
