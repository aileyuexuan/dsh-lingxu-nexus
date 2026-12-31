/* 灵枢核心 (dsh-lingxu-nexus) client UI
 * Design principle: Avoid unnecessary secondary labels and descriptions. Let the layout do the explaining.
 */
window.__ModuleLoader__.load({
  id: "dsh-lingxu-nexus",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

    var react = require("react");
    var inject = ["slots"];

    var WORKBENCH_CSS = "[data-conversation-content]:has([data-genn-workbench]) [data-width-handle]{display:none !important}";
    var PLUGIN_CSS = `
.genn-workbench, .genn-badge-wrap, .genn-rewind {
  --genn-font: var(--dsw-font-family, -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Segoe UI", "Microsoft YaHei", sans-serif);
  --genn-mono: ui-monospace, "SF Mono", "Cascadia Mono", Menlo, Consolas, monospace;
  --genn-fg: var(--dsw-alias-label-primary, #1d1d1f);
  --genn-fg-2: var(--dsw-alias-label-secondary, #515154);
  --genn-fg-3: var(--dsw-alias-label-tertiary, #6e6e73);
  --genn-bg: var(--dsw-alias-bg-base, #f5f5f7);
  --genn-surface: var(--dsw-alias-bg-layer-1, #ffffff);
  --genn-surface-2: var(--dsw-alias-bg-layer-2, #f2f2f7);
  --genn-raised: var(--dsw-alias-bg-layer-3, #ffffff);
  --genn-border: var(--dsw-alias-border-l2, rgba(60, 60, 67, 0.13));
  --genn-border-strong: var(--dsw-alias-border-l4, rgba(60, 60, 67, 0.22));
  --genn-accent-fill: var(--dsw-alias-button-primary-fill, #0071ec);
  --genn-accent-hover: var(--dsw-alias-button-primary-hover, #0062ce);
  --genn-on-accent: var(--dsw-alias-label-primary-inverted, #ffffff);
  --genn-link: var(--dsw-alias-link, #0062ce);
  --genn-ok: var(--dsw-alias-state-success-primary, #137a3a);
  --genn-warn: var(--dsw-alias-state-warn-label, #8a4b00);
  --genn-danger: var(--dsw-alias-state-error-primary, #b42318);
  --genn-ok-tint: color-mix(in srgb, var(--genn-ok) 11%, transparent);
  --genn-ok-line: color-mix(in srgb, var(--genn-ok) 32%, transparent);
  --genn-warn-tint: color-mix(in srgb, var(--genn-warn) 11%, transparent);
  --genn-warn-line: color-mix(in srgb, var(--genn-warn) 34%, transparent);
  --genn-danger-tint: color-mix(in srgb, var(--genn-danger) 10%, transparent);
  --genn-danger-line: color-mix(in srgb, var(--genn-danger) 32%, transparent);
  --genn-hover: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.09));
  --genn-shadow: 0 1px 2px rgba(0, 0, 0, 0.03), 0 6px 18px rgba(0, 0, 0, 0.03);
  --genn-ease: cubic-bezier(0.32, 0.72, 0, 1);
}
@media (prefers-color-scheme: dark) {
  .genn-workbench, .genn-badge-wrap, .genn-rewind {
    --genn-fg: var(--dsw-alias-label-primary, #f5f5f7);
    --genn-fg-2: var(--dsw-alias-label-secondary, #c7c7cc);
    --genn-fg-3: var(--dsw-alias-label-tertiary, #98989f);
    --genn-bg: var(--dsw-alias-bg-base, #111214);
    --genn-surface: var(--dsw-alias-bg-layer-1, #1c1c1e);
    --genn-surface-2: var(--dsw-alias-bg-layer-2, #28282b);
    --genn-raised: var(--dsw-alias-bg-layer-3, #363639);
    --genn-border: var(--dsw-alias-border-l2, rgba(255, 255, 255, 0.11));
    --genn-border-strong: var(--dsw-alias-border-l4, rgba(255, 255, 255, 0.20));
    --genn-accent-fill: var(--dsw-alias-button-primary-fill, #0974df);
    --genn-accent-hover: var(--dsw-alias-button-primary-hover, #0a84ff);
    --genn-on-accent: var(--dsw-alias-label-primary-inverted, #ffffff);
    --genn-link: var(--dsw-alias-link, #6cb6ff);
    --genn-ok: var(--dsw-alias-state-success-primary, #5ed18a);
    --genn-warn: var(--dsw-alias-state-warn-label, #ffc857);
    --genn-danger: var(--dsw-alias-state-error-primary, #ff6961);
    --genn-shadow: 0 1px 2px rgba(0, 0, 0, 0.24);
  }
}
.genn-workbench { display: flex; flex-direction: column; flex: 1; min-height: 0; container-type: inline-size; color: var(--genn-fg); background: var(--genn-bg); font-family: var(--genn-font); font-size: 0.8125rem; line-height: 1.45; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }
.genn-workbench *, .genn-workbench *::before, .genn-workbench *::after { box-sizing: border-box; }
.genn-tabs { flex: none; display: flex; align-items: flex-end; gap: 2px; padding: 8px 12px 0; border-bottom: 1px solid var(--genn-border); background: color-mix(in srgb, var(--genn-surface) 90%, transparent); -webkit-backdrop-filter: saturate(180%) blur(20px); backdrop-filter: saturate(180%) blur(20px); overflow-x: auto; scrollbar-width: none; position: relative; z-index: 2; }
.genn-tabs::-webkit-scrollbar { display: none; }
.genn-tab { position: relative; display: inline-flex; align-items: center; justify-content: center; min-height: 34px; padding: 0 10px 8px; border: 0; border-radius: 8px 8px 0 0; background: transparent; color: var(--genn-fg-2); font: 500 0.8125rem/1.2 var(--genn-font); letter-spacing: -0.006em; white-space: nowrap; cursor: pointer; -webkit-appearance: none; appearance: none; transition: color 150ms ease, background-color 150ms ease; }
.genn-tab:hover { color: var(--genn-fg); background: var(--genn-hover); }
.genn-tab.is-active { color: var(--genn-fg); font-weight: 600; }
.genn-tab.is-active::after { content: ""; position: absolute; left: 9px; right: 9px; bottom: -1px; height: 2px; border-radius: 2px 2px 0 0; background: var(--genn-link); }
.genn-lang-toggle { flex: none; margin: 0 0 6px auto; min-width: 34px; min-height: 26px; padding: 0 9px; border: 1px solid var(--genn-border-strong); border-radius: 999px; background: var(--genn-surface); color: var(--genn-fg-2); font: 600 0.6875rem/1 var(--genn-font); letter-spacing: 0.02em; cursor: pointer; transition: color 150ms ease, background-color 150ms ease; }
.genn-lang-toggle:hover { color: var(--genn-fg); background: var(--genn-surface-2); }
.genn-body { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 14px clamp(12px, 4cqw, 18px) 22px; scrollbar-width: thin; scrollbar-color: var(--genn-border-strong) transparent; }
.genn-body > div { display: flex; flex-direction: column; gap: 10px; }
.genn-card { margin: 0; padding: 13px 15px; border: 1px solid var(--genn-border); border-radius: 14px; background: var(--genn-surface); color: var(--genn-fg); box-shadow: var(--genn-shadow); font-size: 0.8125rem; line-height: 1.45; }
.genn-card-warn { border-color: var(--genn-warn-line); background: color-mix(in srgb, var(--genn-warn) 5%, var(--genn-surface)); }
.genn-card-danger { border-color: var(--genn-danger-line); background: color-mix(in srgb, var(--genn-danger) 4%, var(--genn-surface)); }
.genn-card p { margin: 0; }
.genn-row-between { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 12px; }
.genn-card-title { margin: 0 !important; color: var(--genn-fg); font-size: 0.8125rem; font-weight: 600; line-height: 1.35; letter-spacing: -0.006em; }
.genn-section-head { margin: 0 0 10px !important; }
.genn-control-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 9px 0; border-top: 1px solid var(--genn-border); }
.genn-control-row:first-child { padding-top: 0; border-top: 0; }
.genn-control-row:last-child { padding-bottom: 0; }
.genn-control-label { display: inline-flex; align-items: center; gap: 6px; color: var(--genn-fg); font-size: 0.8125rem; font-weight: 500; white-space: nowrap; }
.genn-pill-hint { display: inline-flex; align-items: center; height: 18px; padding: 0 6px; border-radius: 999px; background: var(--genn-surface-2); color: var(--genn-fg-2); font: 600 0.65rem/1 var(--genn-font); letter-spacing: 0.01em; }
.genn-pill-ok { background: var(--genn-ok-tint); color: var(--genn-ok); }
.genn-pill-warn { background: var(--genn-warn-tint); color: var(--genn-warn); }
.genn-muted { color: var(--genn-fg-2); }
.genn-note { margin: 8px 0 0 !important; color: var(--genn-fg-2); font-size: 0.75rem; line-height: 1.45; overflow-wrap: anywhere; }
.genn-note.is-ok { color: var(--genn-ok); }
.genn-note.is-warn { color: var(--genn-warn); }
.genn-note.is-danger { color: var(--genn-danger); }
.genn-loading { margin: 0; padding: 14px 4px; font-size: 0.8125rem; }
.genn-status-head { display: inline-flex; align-items: center; gap: 8px; font-size: 0.8125rem; font-weight: 600; color: var(--genn-fg); }
.genn-status-dot { flex: none; width: 8px; height: 8px; border-radius: 50%; background: var(--genn-fg-3); }
.genn-status-head.is-ok .genn-status-dot { background: var(--genn-ok); box-shadow: 0 0 0 3px var(--genn-ok-tint); }
.genn-status-head.is-warn .genn-status-dot { background: var(--genn-warn); box-shadow: 0 0 0 3px var(--genn-warn-tint); }
.genn-status-head.is-ok { color: var(--genn-ok); }
.genn-status-head.is-warn { color: var(--genn-warn); }
.genn-status-head.is-off { color: var(--genn-fg-2); }
.genn-host-box { margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--genn-border); }
.genn-path { margin: 0 0 8px !important; color: var(--genn-fg-3); font: 500 0.6875rem/1.4 var(--genn-mono); overflow-wrap: anywhere; word-break: break-word; }
.genn-metric-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
.genn-metric-grid-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.genn-metric { display: flex; flex-direction: column; gap: 2px; padding: 7px 9px; border-radius: 10px; background: var(--genn-surface-2); font-variant-numeric: tabular-nums; }
.genn-metric-val { color: var(--genn-fg); font-size: 0.9375rem; font-weight: 600; line-height: 1.2; }
.genn-metric-val.is-ok { color: var(--genn-ok); }
.genn-metric-val.is-warn { color: var(--genn-warn); }
.genn-metric-key { color: var(--genn-fg-3); font-size: 0.6875rem; line-height: 1.2; }
.genn-pending { margin: 8px 0 0 !important; padding: 6px 9px; border-radius: 8px; background: var(--genn-warn-tint); color: var(--genn-warn); font: 500 0.72rem/1.45 var(--genn-mono); overflow-wrap: anywhere; }
.genn-tone-ok { color: var(--genn-ok) !important; }
.genn-tone-warn { color: var(--genn-warn) !important; }
.genn-tone-danger { color: var(--genn-danger) !important; }
.genn-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 30px; padding: 0 12px; border: 1px solid transparent; border-radius: 9px; font: 600 0.78125rem/1.2 var(--genn-font); letter-spacing: -0.005em; white-space: nowrap; cursor: pointer; -webkit-appearance: none; appearance: none; user-select: none; transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease, transform 120ms var(--genn-ease), opacity 150ms ease; }
.genn-btn:active:not(:disabled) { transform: scale(0.98); }
.genn-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.genn-btn-primary { background: var(--genn-accent-fill); color: var(--genn-on-accent); }
.genn-btn-primary:hover:not(:disabled) { background: var(--genn-accent-hover); }
.genn-btn-secondary { background: var(--genn-surface); color: var(--genn-fg); border-color: var(--genn-border-strong); }
.genn-btn-secondary:hover:not(:disabled) { background: var(--genn-surface-2); }
.genn-btn-danger-ghost { background: transparent; color: var(--genn-danger); border-color: transparent; }
.genn-btn-danger-ghost:hover:not(:disabled) { background: var(--genn-danger-tint); border-color: var(--genn-danger-line); }
.genn-btn-on { background: var(--genn-ok-tint); color: var(--genn-ok); border-color: var(--genn-ok-line); }
.genn-btn-on:hover:not(:disabled) { background: color-mix(in srgb, var(--genn-ok) 18%, transparent); }
.genn-btn-sm { min-height: 26px; padding: 0 9px; border-radius: 7px; font-size: 0.75rem; font-weight: 500; }
.genn-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.genn-segmented { display: inline-flex; gap: 2px; padding: 2px; border: 1px solid var(--genn-border); border-radius: 9px; background: var(--genn-surface-2); }
.genn-segmented-full { display: flex; width: 100%; }
.genn-seg { flex: 1 1 auto; min-width: 0; min-height: 26px; padding: 0 10px; border: 0; border-radius: 7px; background: transparent; color: var(--genn-fg-2); font: 500 0.75rem/1.2 var(--genn-font); white-space: nowrap; cursor: pointer; -webkit-appearance: none; appearance: none; transition: background-color 150ms ease, color 150ms ease, box-shadow 150ms ease; }
.genn-seg:hover:not(:disabled):not(.is-active) { color: var(--genn-fg); }
.genn-seg.is-active { background: var(--genn-raised); color: var(--genn-fg); font-weight: 600; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.10), 0 0 0 0.5px var(--genn-border); }
.genn-seg:disabled { opacity: 0.55; cursor: not-allowed; }
.genn-preset-grid { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
.genn-chip { display: inline-flex; align-items: center; justify-content: center; min-height: 28px; padding: 0 11px; border: 1px solid var(--genn-border-strong); border-radius: 999px; background: var(--genn-surface); color: var(--genn-fg-2); font: 500 0.75rem/1.2 var(--genn-font); cursor: pointer; -webkit-appearance: none; appearance: none; transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease, transform 120ms var(--genn-ease); }
.genn-chip:hover:not(:disabled) { color: var(--genn-fg); background: var(--genn-surface-2); }
.genn-chip.is-active { color: var(--genn-fg); font-weight: 600; border-color: color-mix(in srgb, var(--genn-link) 62%, var(--genn-border-strong)); background: color-mix(in srgb, var(--genn-link) 13%, var(--genn-surface)); }
.genn-chip:active:not(:disabled) { transform: scale(0.98); }
.genn-check { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 0; border-top: 1px solid var(--genn-border); color: var(--genn-fg); font-size: 0.8125rem; cursor: pointer; }
.genn-check input { flex: none; width: 15px; height: 15px; margin: 0; accent-color: var(--genn-accent-fill); }
.genn-kv { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 6px 0; border-top: 1px solid var(--genn-border); font-size: 0.75rem; line-height: 1.4; }
.genn-kv:first-of-type { border-top: 0; padding-top: 2px; }
.genn-kv-label { color: var(--genn-fg-2); flex: none; }
.genn-kv-value { color: var(--genn-fg); text-align: right; overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
.genn-mono-val { font-family: var(--genn-mono); font-size: 0.72rem; }
.genn-link { color: var(--genn-link); text-decoration: none; border-radius: 4px; transition: color 140ms ease; }
.genn-link:hover { text-decoration: underline; text-underline-offset: 2px; }
.genn-meta-strip { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; margin-top: 8px; color: var(--genn-fg-2); font-size: 0.75rem; }
.genn-pre { margin: 10px 0 0; max-height: 200px; overflow: auto; padding: 9px 11px; border: 1px solid var(--genn-border); border-radius: 10px; background: var(--genn-surface-2); color: var(--genn-fg-2); font: 0.6875rem/1.5 var(--genn-mono); white-space: pre-wrap; overflow-wrap: anywhere; }
.genn-log-view { margin: 0; min-height: 160px; max-height: min(52vh, 460px); overflow: auto; padding: 12px 14px; border: 1px solid var(--genn-border); border-radius: 12px; background: var(--genn-surface-2); color: var(--genn-fg-2); font: 0.6875rem/1.55 var(--genn-mono); white-space: pre-wrap; overflow-wrap: anywhere; user-select: text; -webkit-user-select: text; tab-size: 2; }
.genn-log-meta { font-variant-numeric: tabular-nums; }
.genn-skill-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 9px 0; border-top: 1px solid var(--genn-border); }
.genn-skill-info { flex: 1; min-width: 0; }
.genn-skill-name { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; color: var(--genn-fg); font-size: 0.8125rem; font-weight: 600; line-height: 1.35; }
.genn-skill-tag { display: inline-flex; align-items: center; height: 17px; padding: 0 6px; border-radius: 999px; background: var(--genn-surface-2); color: var(--genn-fg-3); font-size: 0.65rem; font-weight: 500; }
.genn-skill-desc { margin-top: 2px; color: var(--genn-fg-2); font-size: 0.72rem; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.genn-skill-actions { display: flex; flex: none; align-items: center; gap: 5px; }
.genn-file-hidden { display: none; }
.genn-lock-note { margin: 12px; padding: 12px 14px; border: 1px solid var(--genn-danger-line); border-radius: 12px; background: var(--genn-danger-tint); color: var(--genn-danger); font-size: 0.8125rem; }
.genn-tab:focus-visible, .genn-lang-toggle:focus-visible, .genn-btn:focus-visible, .genn-seg:focus-visible, .genn-chip:focus-visible, .genn-link:focus-visible, .genn-check input:focus-visible, .genn-badge:focus-visible, .genn-rewind:focus-visible { outline: 2px solid var(--genn-link); outline-offset: 2px; }
.genn-badge-wrap { display: flex; justify-content: center; width: 100%; }
.genn-badge { display: inline-flex; align-items: center; gap: 7px; width: fit-content; max-width: min(100%, 520px); min-height: 27px; padding: 3px 11px; border: 1px solid var(--genn-border-strong); border-radius: 999px; background: var(--genn-surface); color: var(--genn-fg); font: 500 0.75rem/1.3 var(--genn-font); cursor: pointer; user-select: none; transition: background-color 160ms ease, border-color 160ms ease, box-shadow 160ms ease, transform 120ms var(--genn-ease), opacity 160ms ease; }
.genn-badge:hover { box-shadow: 0 3px 10px rgba(0, 0, 0, 0.09); transform: translateY(-1px); }
.genn-badge:active { transform: translateY(0) scale(0.99); }
.genn-badge.is-ok { background: var(--genn-ok-tint); border-color: var(--genn-ok-line); }
.genn-badge.is-warn { background: var(--genn-warn-tint); border-color: var(--genn-warn-line); }
.genn-badge.is-off { background: var(--genn-surface-2); border-color: var(--genn-border); color: var(--genn-fg-2); }
.genn-badge.is-busy { opacity: 0.6; cursor: progress; }
.genn-dot { flex: none; width: 7px; height: 7px; border-radius: 50%; background: var(--genn-ok); box-shadow: 0 0 0 3px color-mix(in srgb, var(--genn-ok) 16%, transparent); }
.genn-badge.is-warn .genn-dot { background: var(--genn-warn); box-shadow: 0 0 0 3px color-mix(in srgb, var(--genn-warn) 16%, transparent); }
.genn-badge.is-off .genn-dot { background: var(--genn-fg-3); box-shadow: 0 0 0 3px color-mix(in srgb, var(--genn-fg-3) 14%, transparent); }
.genn-rewind { display: inline-flex; align-items: center; justify-content: center; gap: 4px; min-width: 28px; min-height: 28px; padding: 0 6px; border: 0; border-radius: 8px; background: transparent; color: var(--genn-fg-3); font: 500 0.75rem/1 var(--genn-font); cursor: pointer; user-select: none; white-space: nowrap; transition: background-color 150ms ease, color 150ms ease, opacity 150ms ease; }
.genn-rewind:hover:not(:disabled) { background: var(--genn-hover); color: var(--genn-fg); }
.genn-rewind:disabled { opacity: 0.5; cursor: progress; }
.genn-rewind-msg { font-size: 0.6875rem; }
@container (max-width: 340px) {
  .genn-tab { padding-left: 8px; padding-right: 8px; }
  .genn-metric-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .genn-control-row { flex-wrap: wrap; }
  .genn-skill-row { flex-wrap: wrap; }
  .genn-skill-actions { width: 100%; justify-content: flex-end; }
}
@media (prefers-contrast: more) {
  .genn-workbench, .genn-badge-wrap, .genn-rewind { --genn-border: var(--genn-border-strong); --genn-fg-2: var(--genn-fg); }
  .genn-card, .genn-btn-secondary, .genn-chip, .genn-segmented { border-width: 1.5px; }
}
@media (prefers-reduced-motion: reduce) {
  .genn-workbench *, .genn-workbench *::before, .genn-workbench *::after, .genn-badge, .genn-rewind { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; }
  .genn-badge:hover, .genn-badge:active, .genn-btn:active:not(:disabled), .genn-chip:active:not(:disabled) { transform: none !important; }
}
/* ===== 灵枢核心 v2.0 · Settings Control Center ===== */
.genn-body > div.genn-settings { gap: 0; }
.genn-hero { position: relative; overflow: hidden; margin: -2px 0 14px; padding: 20px 20px 16px; border: 1px solid var(--genn-border); border-radius: 20px; background: radial-gradient(120% 150% at 100% 0%, color-mix(in srgb, var(--genn-accent-fill) 15%, transparent) 0%, transparent 55%), radial-gradient(100% 130% at 0% 100%, color-mix(in srgb, var(--genn-ok) 9%, transparent) 0%, transparent 58%), var(--genn-surface); box-shadow: var(--genn-shadow); }
.genn-hero::after { content: ""; position: absolute; inset: 0; pointer-events: none; background-image: radial-gradient(color-mix(in srgb, var(--genn-fg) 9%, transparent) 0.7px, transparent 0.8px); background-size: 13px 13px; opacity: .35; mask-image: linear-gradient(to left, black, transparent 58%); }
.genn-hero.is-paused { filter: saturate(.65); }
.genn-hero-top, .genn-hero-foot { position: relative; z-index: 1; display: flex; align-items: center; }
.genn-hero-top { gap: 13px; flex-wrap: wrap; }
.genn-emblem { flex: none; display: grid; place-items: center; width: 48px; height: 48px; border-radius: 15px; background: linear-gradient(145deg, #1769ff, #0a3cb5 55%, #112151); color: #fff; box-shadow: 0 7px 18px rgba(12, 83, 211, .3), inset 0 1px 0 rgba(255,255,255,.3); font: 700 1.35rem/1 "Songti SC", "STSong", "Noto Serif SC", "Microsoft YaHei", serif; }
.genn-hero-copy { flex: 1; min-width: 150px; }
.genn-eyebrow { color: var(--genn-link); font: 700 0.58rem/1.2 var(--genn-mono); letter-spacing: .18em; margin-bottom: 5px; }
.genn-hero-title { display: flex; align-items: center; gap: 8px; margin: 0; color: var(--genn-fg); font-size: 1.42rem; font-weight: 700; line-height: 1.15; letter-spacing: .02em; }
.genn-version { display: inline-flex; align-items: center; height: 20px; padding: 0 7px; border: 1px solid color-mix(in srgb, var(--genn-link) 35%, transparent); border-radius: 6px; background: color-mix(in srgb, var(--genn-link) 8%, transparent); color: var(--genn-link); font: 650 0.67rem/1 var(--genn-mono); letter-spacing: 0; }
.genn-hero-sub { margin-top: 6px; color: var(--genn-fg-2); font-size: 0.7125rem; line-height: 1.45; }
.genn-hero-power { flex: none; display: flex; align-items: center; gap: 9px; margin-left: auto; padding: 5px 6px 5px 11px; border: 1px solid var(--genn-border); border-radius: 999px; background: color-mix(in srgb, var(--genn-surface) 82%, transparent); }
.genn-power-state { display: inline-flex; align-items: center; gap: 6px; color: var(--genn-fg-2); font-size: 0.6875rem; font-weight: 600; white-space: nowrap; }
.genn-power-state.is-live { color: var(--genn-ok); }
.genn-power-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--genn-fg-3); }
.genn-power-state.is-live .genn-power-dot { background: var(--genn-ok); box-shadow: 0 0 0 3px var(--genn-ok-tint); }
.genn-hero-foot { gap: 7px; flex-wrap: wrap; margin-top: 16px; padding-top: 11px; border-top: 1px solid var(--genn-border); color: var(--genn-fg-3); font-size: 0.67rem; }
.genn-hero-foot [data-genn-active-mode] { color: var(--genn-fg-2); font-weight: 600; }
.genn-hero-dot { opacity: .55; }
.genn-hero-grow { flex: 1; }
.genn-toast { margin: -2px 0 12px; padding: 9px 12px; border: 1px solid var(--genn-border); border-radius: 11px; background: var(--genn-surface-2); color: var(--genn-fg-2); font-size: 0.725rem; font-weight: 600; }
.genn-toast.is-ok { border-color: var(--genn-ok-line); background: var(--genn-ok-tint); color: var(--genn-ok); }
.genn-toast.is-danger { border-color: var(--genn-danger-line); background: var(--genn-danger-tint); color: var(--genn-danger); }
.genn-env-banner { display: flex; flex-direction: column; gap: 3px; margin-bottom: 12px; padding: 10px 12px; border: 1px solid var(--genn-warn-line); border-radius: 11px; background: var(--genn-warn-tint); color: var(--genn-warn); font-size: 0.7rem; line-height: 1.45; overflow-wrap: anywhere; }
.genn-env-banner strong { font-weight: 650; }
.genn-settings-section { margin-bottom: 14px; padding: 16px 17px; border: 1px solid var(--genn-border); border-radius: 17px; background: var(--genn-surface); box-shadow: var(--genn-shadow); }
.genn-section-title-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 13px; }
.genn-kicker { margin-bottom: 4px; color: var(--genn-link); font: 700 0.6rem/1.3 var(--genn-mono); letter-spacing: .075em; text-transform: uppercase; }
.genn-h3 { margin: 0; color: var(--genn-fg); font-size: 1rem; font-weight: 650; line-height: 1.3; letter-spacing: -.01em; }
.genn-section-desc { max-width: 42em; margin: 5px 0 0; color: var(--genn-fg-2); font-size: 0.725rem; line-height: 1.55; }
.genn-pill-accent { background: color-mix(in srgb, var(--genn-link) 9%, var(--genn-surface-2)); color: var(--genn-link); }
/* Host patching lives in Settings, directly beneath the hero. */
.genn-host-panel { display: flex; flex-direction: column; gap: 8px; margin: 0 0 14px; }
.genn-host-panel > .genn-card { padding: 14px 17px; border-radius: 17px; box-shadow: var(--genn-shadow); }
.genn-host-panel .genn-loading { margin: 0; padding: 16px 17px; border: 1px solid var(--genn-border); border-radius: 17px; background: var(--genn-surface); box-shadow: var(--genn-shadow); }
.genn-about-panel { margin-top: 2px; }
/* Five low-profile engines share one row. Narrow panes scroll horizontally instead of stacking. */
.genn-mode-grid { display: grid; grid-template-columns: repeat(5, minmax(100px, 1fr)); gap: 6px; margin: -2px -2px -5px; padding: 2px 2px 6px; overflow-x: auto; overscroll-behavior-x: contain; scroll-snap-type: x proximity; scrollbar-width: thin; scrollbar-color: var(--genn-border-strong) transparent; }
.genn-mode-card { position: relative; display: flex; flex-direction: column; align-items: flex-start; min-width: 0; min-height: 92px; padding: 8px 9px; border: 1px solid var(--genn-border); border-radius: 11px; background: var(--genn-surface-2); color: var(--genn-fg); text-align: left; font-family: var(--genn-font); cursor: pointer; scroll-snap-align: start; -webkit-appearance: none; appearance: none; transition: border-color 160ms ease, background-color 160ms ease, box-shadow 160ms ease, transform 140ms var(--genn-ease); }
.genn-mode-card:hover:not(:disabled):not(.is-selected) { border-color: var(--genn-border-strong); background: color-mix(in srgb, var(--genn-surface-2) 72%, var(--genn-surface)); transform: translateY(-1px); }
/* One continuous, light blue tint on the complete card makes the active engine unmistakable. */
.genn-mode-card.is-selected { border-color: color-mix(in srgb, var(--genn-link) 58%, var(--genn-border)); background: color-mix(in srgb, var(--genn-link) 13%, var(--genn-surface)); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--genn-link) 20%, transparent), 0 3px 10px color-mix(in srgb, var(--genn-link) 12%, transparent); }
@media (prefers-color-scheme: dark) { .genn-mode-card.is-selected { background: color-mix(in srgb, var(--genn-link) 7%, var(--genn-surface)); } }
.genn-mode-card:disabled { opacity: .56; cursor: not-allowed; }
.genn-mode-top { display: flex; align-items: center; gap: 4px; width: 100%; min-height: 18px; margin-bottom: 5px; }
.genn-mode-index { flex: none; display: inline-grid; place-items: center; width: 18px; height: 18px; border-radius: 5px; background: color-mix(in srgb, var(--genn-fg) 6%, transparent); color: var(--genn-fg-3); font: 700 0.6rem/1 var(--genn-mono); transition: background-color 150ms ease, color 150ms ease; }
.genn-mode-card.is-selected .genn-mode-index { background: var(--genn-link); color: #fff; }
.genn-mode-accessory { display: inline-flex; align-items: center; margin-left: auto; }
.genn-mode-check { display: grid; place-items: center; width: 17px; height: 17px; border-radius: 50%; background: var(--genn-link); color: #fff; font-size: 0.62rem; font-weight: 800; line-height: 1; }
.genn-mode-title-row { display: flex; align-items: center; gap: 5px; max-width: 100%; margin-bottom: 2px; }
.genn-mode-title { color: var(--genn-fg); font-size: 0.8125rem; font-weight: 650; line-height: 1.3; letter-spacing: -.01em; white-space: nowrap; }
.genn-mode-rec { display: inline-flex; align-items: center; height: 17px; padding: 0 5px; border-radius: 999px; background: var(--genn-ok-tint); color: var(--genn-ok); font-size: 0.59rem; font-weight: 700; line-height: 1; white-space: nowrap; }
.genn-mode-kernel { max-width: 100%; margin-bottom: 4px; overflow: hidden; color: var(--genn-fg-3); font: 500 0.59rem/1.35 var(--genn-mono); text-overflow: ellipsis; white-space: nowrap; }
.genn-mode-desc { display: block; max-width: 100%; color: var(--genn-fg-2); font-size: 0.665rem; line-height: 1.52; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.genn-setting-row { display: flex; align-items: center; justify-content: space-between; gap: 12px 18px; padding: 13px 0; border-top: 1px solid var(--genn-border); }
.genn-setting-row:first-of-type { border-top: 0; padding-top: 2px; }
.genn-setting-row:last-child { padding-bottom: 1px; }
.genn-setting-copy { flex: 1; min-width: 0; }
.genn-setting-title { color: var(--genn-fg); font-size: 0.79rem; font-weight: 600; line-height: 1.4; letter-spacing: -.003em; }
.genn-setting-desc { max-width: 38em; margin-top: 4px; color: var(--genn-fg-2); font-size: 0.7rem; line-height: 1.58; }
.genn-switch { flex: none; position: relative; width: 38px; height: 22px; padding: 2px; border: 1px solid var(--genn-border-strong); border-radius: 999px; background: var(--genn-surface-2); cursor: pointer; -webkit-appearance: none; appearance: none; transition: background-color 170ms ease, border-color 170ms ease; }
.genn-switch-knob { display: block; width: 16px; height: 16px; border-radius: 50%; background: var(--genn-surface); box-shadow: 0 1px 3px rgba(0,0,0,.24); transition: transform 190ms var(--genn-ease), background-color 170ms ease; }
.genn-switch.is-on { border-color: transparent; background: var(--genn-accent-fill); }
.genn-switch.is-on .genn-switch-knob { transform: translateX(16px); background: #fff; }
.genn-switch:disabled { opacity: .42; cursor: not-allowed; }
.genn-callout { display: flex; align-items: flex-start; gap: 8px; margin-top: 10px; padding: 9px 11px; border: 1px solid var(--genn-border); border-radius: 11px; background: var(--genn-surface-2); color: var(--genn-fg-2); font-size: 0.695rem; line-height: 1.55; }
.genn-callout.is-info { border-color: color-mix(in srgb, var(--genn-link) 20%, var(--genn-border)); background: color-mix(in srgb, var(--genn-link) 5%, var(--genn-surface)); }
.genn-callout.is-warn { border-color: var(--genn-warn-line); background: var(--genn-warn-tint); color: var(--genn-warn); }
.genn-callout-mark { flex: none; display: inline-grid; place-items: center; width: 16px; height: 16px; margin-top: 1px; border-radius: 50%; background: var(--genn-link); color: #fff; font: 700 0.61rem/1 var(--genn-mono); }
.genn-callout.is-warn .genn-callout-mark { background: var(--genn-warn); }
.genn-details { margin-bottom: 6px; border: 1px solid var(--genn-border); border-radius: 14px; background: var(--genn-surface); overflow: hidden; }
.genn-details summary { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 15px; color: var(--genn-fg-2); font-size: 0.735rem; font-weight: 600; cursor: pointer; list-style: none; user-select: none; }
.genn-details summary::-webkit-details-marker { display: none; }
.genn-details summary::before { content: "›"; margin-right: 4px; color: var(--genn-fg-3); font: 600 1rem/1 var(--genn-mono); transition: transform 160ms ease; }
.genn-details[open] summary::before { transform: rotate(90deg); }
.genn-summary-hint { margin-left: auto; color: var(--genn-fg-3); font-size: 0.66rem; font-weight: 400; }
.genn-details-body { padding: 2px 15px 15px; border-top: 1px solid var(--genn-border); }
.genn-details-body .genn-metric-grid { margin-top: 12px; }
.genn-build-meta { margin-top: 12px; }
.genn-mode-card:focus-visible, .genn-switch:focus-visible, .genn-details summary:focus-visible { outline: 2px solid var(--genn-link); outline-offset: 2px; }
@container (max-width: 390px) {
  .genn-hero { padding: 16px 15px 13px; border-radius: 16px; }
  .genn-emblem { width: 42px; height: 42px; border-radius: 13px; }
  .genn-hero-power { width: 100%; justify-content: space-between; margin-left: 0; }
  .genn-settings-section { padding: 14px 13px; border-radius: 15px; }
  .genn-mode-grid { gap: 5px; }
  .genn-mode-card { min-height: 92px; padding: 8px; }
  .genn-mode-kernel { font-size: 0.57rem; }
  .genn-mode-desc { font-size: 0.645rem; }
  .genn-setting-row { align-items: flex-start; flex-wrap: wrap; }
  .genn-setting-row > .genn-segmented { flex: 1 1 100%; }
}
/* v2.0.3 · native fold control; collapsed state only affects this panel's presentation. */
.genn-fold-section { padding-top: 15px; padding-bottom: 15px; }
.genn-fold-section .genn-section-title-row { align-items: center; gap: 8px; margin-bottom: 8px; }
.genn-fold-section.is-collapsed .genn-section-title-row { margin-bottom: 0; }
.genn-fold-copy { flex: 1; min-width: 0; }
.genn-fold-toggle { flex: none; display: inline-flex; align-items: center; gap: 7px; min-height: 32px; margin: -3px -4px -3px 0; padding: 3px 5px 3px 6px; border: 1px solid transparent; border-radius: 10px; background: transparent; color: var(--genn-fg-2); font: 600 0.7rem/1 var(--genn-font); white-space: nowrap; cursor: pointer; -webkit-appearance: none; appearance: none; transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease; }
.genn-fold-toggle:hover { border-color: var(--genn-border); background: var(--genn-surface-2); color: var(--genn-fg); }
.genn-fold-toggle .genn-pill-hint { pointer-events: none; }
.genn-fold-state { color: var(--genn-fg-2); font-weight: 600; }
.genn-fold-chevron { display: block; width: 7px; height: 7px; margin: 0 2px 3px 1px; border-right: 1.6px solid currentColor; border-bottom: 1.6px solid currentColor; transform: rotate(45deg); transition: transform 180ms var(--genn-ease); }
.genn-fold-toggle[aria-expanded="true"] .genn-fold-chevron { margin-top: 3px; margin-bottom: 0; transform: rotate(225deg); }
.genn-fold-body { min-width: 0; }
.genn-fold-body[hidden] { display: none; }
.genn-fold-toggle:focus-visible { outline: 2px solid var(--genn-link); outline-offset: 2px; }

/* v2.0.3 · owned release console (superseded by the v2.1.0 managed update controls below). */
.genn-update-console { display: flex; flex-direction: column; gap: 12px; padding-top: 2px; }
.genn-release-repo-card { position: relative; overflow: hidden; padding: 18px 18px 15px; border-radius: 18px; background: radial-gradient(90% 125% at 100% 0%, color-mix(in srgb, var(--genn-accent-fill) 11%, transparent), transparent 58%), var(--genn-surface); }
.genn-release-repo-card::after { content: ""; position: absolute; right: -32px; top: -46px; width: 150px; height: 150px; border: 1px solid color-mix(in srgb, var(--genn-link) 15%, transparent); border-radius: 38px; transform: rotate(24deg); pointer-events: none; opacity: .55; }
.genn-release-top, .genn-repo-bar, .genn-release-actions, .genn-release-boundary { position: relative; z-index: 1; }
.genn-release-top { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 10px 14px; }
.genn-release-brand { display: flex; align-items: flex-start; gap: 11px; min-width: 0; }
.genn-release-glyph { flex: none; display: grid; place-items: center; width: 42px; height: 42px; border-radius: 13px; color: #fff; background: linear-gradient(145deg, #1769ff, #0a3cb5 58%, #112151); box-shadow: 0 7px 17px rgba(12, 83, 211, .24), inset 0 1px 0 rgba(255,255,255,.25); font: 700 1.12rem/1 var(--genn-font); }
.genn-release-heading { margin: 0; color: var(--genn-fg); font-size: 1.02rem; font-weight: 700; line-height: 1.3; letter-spacing: -.012em; }
.genn-release-lede { max-width: 34em; margin: 5px 0 0; color: var(--genn-fg-2); font-size: 0.715rem; line-height: 1.55; }
.genn-release-owner { flex: none; gap: 6px; height: 24px; padding: 0 8px; font: 650 0.6rem/1 var(--genn-mono); letter-spacing: .03em; }
.genn-live-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--genn-ok); }
.genn-repo-bar { display: flex; align-items: center; gap: 9px; margin-top: 14px; padding: 8px 9px 8px 10px; border: 1px solid var(--genn-border); border-radius: 12px; background: color-mix(in srgb, var(--genn-surface-2) 86%, transparent); }
.genn-repo-platform { flex: none; display: grid; place-items: center; width: 27px; height: 27px; border-radius: 8px; background: #24292f; color: #fff; font: 750 0.61rem/1 var(--genn-mono); letter-spacing: -.03em; }
.genn-repo-address { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.genn-repo-caption { color: var(--genn-fg-3); font: 600 0.565rem/1.25 var(--genn-mono); letter-spacing: .05em; text-transform: uppercase; }
.genn-repo-link { align-self: flex-start; max-width: 100%; color: var(--genn-fg); font: 600 0.735rem/1.4 var(--genn-mono); text-decoration: none; overflow-wrap: anywhere; border-radius: 3px; transition: color 140ms ease; }
.genn-repo-link:hover { color: var(--genn-link); text-decoration: underline; text-underline-offset: 2px; }
.genn-repo-link:focus-visible { outline: 2px solid var(--genn-link); outline-offset: 2px; }
.genn-repo-copy { flex: none; min-height: 28px; padding: 0 10px; font-size: 0.7rem; border-radius: 8px; }
.genn-release-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; margin-top: 11px; }
.genn-update-console .genn-btn { text-decoration: none; -webkit-user-select: none; user-select: none; }
.genn-release-cta { min-height: 32px; padding: 0 13px; }
.genn-release-actions .genn-btn-secondary { min-height: 32px; }
.genn-release-copy-status { margin: 8px 0 0; color: var(--genn-ok); font-size: 0.69rem; font-weight: 600; }
.genn-release-boundary { display: flex; align-items: flex-start; gap: 8px; margin-top: 12px; padding: 9px 10px; border: 1px solid var(--genn-border); border-radius: 11px; background: color-mix(in srgb, var(--genn-surface-2) 72%, transparent); color: var(--genn-fg-2); }
.genn-release-info { flex: none; display: inline-grid; place-items: center; width: 17px; height: 17px; margin-top: 1px; border-radius: 50%; background: color-mix(in srgb, var(--genn-link) 12%, var(--genn-surface)); color: var(--genn-link); font: 700 0.62rem/1 Georgia, serif; }
.genn-release-boundary p { margin: 0; font-size: 0.69rem; line-height: 1.56; }
.genn-release-boundary strong { color: var(--genn-fg); font-weight: 650; }
.genn-release-current-card { padding: 17px 18px; border-radius: 18px; }
.genn-release-current-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 9px 12px; }
.genn-release-title-line { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; }
.genn-release-version { height: 21px; font-size: 0.685rem; }
.genn-release-sub { max-width: 42em; margin: 5px 0 0; color: var(--genn-fg-2); font-size: 0.715rem; line-height: 1.55; }
.genn-release-mode { flex: none; height: 23px; padding: 0 8px; background: color-mix(in srgb, var(--genn-link) 8%, var(--genn-surface-2)); color: var(--genn-link); font: 650 0.59rem/1 var(--genn-mono); letter-spacing: .04em; }
.genn-release-facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; margin-top: 13px; }
.genn-release-fact { display: flex; flex-direction: column; gap: 3px; min-width: 0; padding: 8px 10px; border-radius: 10px; background: var(--genn-surface-2); }
.genn-release-fact-key { color: var(--genn-fg-3); font-size: 0.62rem; font-weight: 500; line-height: 1.35; }
.genn-release-fact-value { color: var(--genn-fg); font-size: 0.695rem; font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; }
.genn-release-entry { min-width: 0; }
.genn-release-entry-current { margin-top: 13px; padding-top: 13px; border-top: 1px solid var(--genn-border); }
.genn-release-entry-head { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 7px; margin-bottom: 8px; }
.genn-release-entry-head strong { color: var(--genn-fg); font-size: 0.755rem; font-weight: 650; line-height: 1.45; }
.genn-release-summary { margin: -3px 0 8px; color: var(--genn-fg-2); font-size: 0.73rem; font-weight: 550; line-height: 1.55; }
.genn-release-version-tag { display: inline-flex; align-items: center; height: 20px; padding: 0 6px; border-radius: 6px; background: color-mix(in srgb, var(--genn-link) 10%, var(--genn-surface)); color: var(--genn-link); font: 700 0.65rem/1 var(--genn-mono); }
.genn-release-date { margin-left: auto; color: var(--genn-fg-3); font: 500 0.62rem/1.4 var(--genn-mono); white-space: nowrap; }
.genn-release-notes { display: grid; gap: 5px; margin: 0; padding: 0; list-style: none; }
.genn-release-notes li { position: relative; padding-left: 13px; color: var(--genn-fg-2); font-size: 0.715rem; line-height: 1.6; }
.genn-release-notes li::before { content: ""; position: absolute; left: 2px; top: .6em; width: 4px; height: 4px; border-radius: 50%; background: var(--genn-ok); }
.genn-release-archive { margin: 12px 0 0; border-radius: 12px; background: var(--genn-surface-2); }
.genn-release-archive summary { justify-content: flex-start; gap: 7px; padding: 10px 12px; font-size: 0.7rem; }
.genn-release-archive-count { margin-left: auto; color: var(--genn-fg-3); font: 500 0.62rem/1.4 var(--genn-mono); }
.genn-release-archive-list { padding: 0 12px 2px; border-top: 1px solid var(--genn-border); }
.genn-release-archive .genn-release-entry { margin-top: 0; padding: 11px 0 12px; border-top: 1px solid var(--genn-border); }
.genn-release-archive .genn-release-entry:first-child { border-top: 0; }
.genn-release-loading { margin: 11px 0 0; color: var(--genn-fg-2); font-size: 0.715rem; line-height: 1.55; }
.genn-update-channel-card[data-ready="1"] .genn-live-dot { box-shadow: 0 0 0 3px color-mix(in srgb, var(--genn-ok) 16%, transparent); }
.genn-update-channel-card .genn-release-owner.genn-pill-ok .genn-live-dot { background: var(--genn-ok); }
.genn-update-channel-card .genn-release-owner.genn-pill-warn .genn-live-dot { background: var(--genn-warn); }
.genn-update-notice, .genn-update-error { margin: 10px 0 0 !important; padding: 8px 10px; border: 1px solid currentColor; border-radius: 10px; background: color-mix(in srgb, currentColor 7%, transparent); font-weight: 550; }
.genn-update-notice { color: var(--genn-ok) !important; }
.genn-update-error { color: var(--genn-danger) !important; }
.genn-update-available { position: relative; overflow: hidden; padding: 17px 18px; border-radius: 18px; border-color: color-mix(in srgb, var(--genn-link) 28%, var(--genn-border)); background: linear-gradient(125deg, color-mix(in srgb, var(--genn-link) 7%, var(--genn-surface)) 0%, var(--genn-surface) 58%); }
.genn-update-available-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 18px; }
.genn-update-install { flex: none; min-height: 36px; padding: 0 16px; border-radius: 11px; white-space: nowrap; }
.genn-update-compare { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; margin: 12px 0 0; color: var(--genn-fg-2); font: 550 0.69rem/1.5 var(--genn-mono); }
.genn-update-compare strong { color: var(--genn-link); }
.genn-update-notes { max-height: 246px; overflow: auto; margin-top: 11px; padding: 11px 12px; border: 1px solid var(--genn-border); border-radius: 12px; background: color-mix(in srgb, var(--genn-surface-2) 78%, transparent); color: var(--genn-fg-2); font: 450 0.7rem/1.68 var(--genn-font); white-space: pre-wrap; overflow-wrap: anywhere; scrollbar-width: thin; }
.genn-update-digest { display: flex; flex-wrap: wrap; gap: 5px 12px; margin-top: 9px; color: var(--genn-fg-3); font-size: 0.63rem; line-height: 1.55; }
.genn-update-digest code { color: var(--genn-fg-2); font-family: var(--genn-mono); overflow-wrap: anywhere; }
.genn-update-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; align-items: start; }
.genn-update-preferences, .genn-update-auth { padding: 16px 17px; border-radius: 18px; min-width: 0; }
.genn-update-section-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 7px 12px; }
.genn-update-section-head .genn-pill-hint { flex: none; height: 23px; padding: 0 8px; }
.genn-update-setting-row { display: flex; align-items: center; justify-content: space-between; gap: 14px; margin-top: 11px; padding-top: 11px; border-top: 1px solid var(--genn-border); }
.genn-update-setting-row > div { min-width: 0; }
.genn-update-setting-row strong { display: block; color: var(--genn-fg); font-size: 0.76rem; font-weight: 650; line-height: 1.4; }
.genn-update-setting-row p { margin: 3px 0 0; color: var(--genn-fg-2); font-size: 0.675rem; line-height: 1.58; }
.genn-update-setting-row .genn-switch { flex: none; }
.genn-select { min-height: 32px; padding: 0 26px 0 9px; border: 1px solid var(--genn-border); border-radius: 9px; background: var(--genn-surface-2); color: var(--genn-fg); font: 600 0.69rem/1 var(--genn-font); cursor: pointer; }
.genn-select:focus-visible { outline: 2px solid var(--genn-link); outline-offset: 2px; }
.genn-update-interval { flex: none; }
.genn-update-auth-help { margin: 10px 0 0; color: var(--genn-fg-2); font-size: 0.675rem; line-height: 1.62; }
.genn-update-auth-form { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; margin-top: 11px; }
.genn-update-token-field { display: flex; flex: 1 1 220px; flex-wrap: wrap; gap: 6px; min-width: 0; }
.genn-update-token-field input { flex: 1 1 145px; min-width: 0; height: 34px; padding: 0 10px; border: 1px solid var(--genn-border); border-radius: 10px; background: var(--genn-surface-2); color: var(--genn-fg); font: 500 0.7rem/1 var(--genn-mono); }
.genn-update-token-field input::placeholder { color: var(--genn-fg-3); font-family: var(--genn-font); }
.genn-update-token-field input:focus-visible { outline: 2px solid var(--genn-link); outline-offset: 1px; }
.genn-update-token-field .genn-btn { min-height: 34px; padding: 0 11px; border-radius: 10px; white-space: nowrap; }
@container (max-width: 390px) {
  .genn-fold-section { padding: 14px 13px; }
  .genn-fold-toggle { gap: 5px; padding-left: 4px; padding-right: 4px; }
  .genn-fold-toggle .genn-pill-hint { display: none; }
  .genn-release-repo-card, .genn-release-current-card { padding: 14px 13px; border-radius: 16px; }
  .genn-release-owner { height: 22px; padding: 0 7px; }
  .genn-repo-bar { flex-wrap: wrap; gap: 7px 8px; }
  .genn-repo-address { flex: 1 1 180px; }
  .genn-repo-copy { margin-left: 34px; }
  .genn-release-actions .genn-btn { flex: 1 1 auto; }
  .genn-release-facts { grid-template-columns: 1fr; }
  .genn-release-date { flex-basis: 100%; margin-left: 0; }
  .genn-update-grid { grid-template-columns: 1fr; }
  .genn-update-preferences, .genn-update-auth, .genn-update-available { padding: 14px 13px; border-radius: 16px; }
  .genn-update-available-head { align-items: stretch; }
  .genn-update-install { width: 100%; }
  .genn-release-owner { height: auto; min-height: 22px; padding-top: 4px; padding-bottom: 4px; line-height: 1.4; white-space: normal; }
}
`;
    function ensureWorkbenchCss() {
      try {
        var cssText = WORKBENCH_CSS + "\n" + PLUGIN_CSS;
        var styleEl = document.getElementById("dsh-genn-workbench-css");
        if (!styleEl) {
          styleEl = document.createElement("style");
          styleEl.id = "dsh-genn-workbench-css";
          document.head.appendChild(styleEl);
        }
        if (styleEl.textContent !== cssText) styleEl.textContent = cssText;
      } catch (e) {}
    }

    var PLUGIN_ID = "dsh-lingxu-nexus";
    var SCOPE_URL = "/genn/scope";
    var REWIND_URL = "/genn/rewind";
    var DIAG_URL = "/genn/diag";
    var LOGS_URL = "/genn/logs";
    var POLL_MS = 4000;
    var REPO_URL = "https://github.com/Minglink/dsh-infinite-gen-n";
    var FORUM_URL = "https://openorigin.link/";
    var NEXUS_REPO_URL = "https://github.com/aileyuexuan/dsh-lingxu-nexus";
    var NEXUS_VERSION_FALLBACK = "2.1.1";
    var QQ_GROUP = "1101555863";
    var ABOUT_BRAND_PREFIX = "灵枢核心 v";

    function _h(s) {
      var x = 0x811c9dc5;
      var str = String(s || "");
      for (var i = 0; i < str.length; i++) {
        x ^= str.charCodeAt(i);
        x = Math.imul(x, 0x01000193);
      }
      return x >>> 0;
    }
    function _brandIntact() {
      return (
        _h(PLUGIN_ID) === 2108529958 &&
        _h(REPO_URL) === 1862370009 &&
        _h(FORUM_URL) === 3165607967 &&
        _h(WORKBENCH_TAB_LABEL) === 1394949739 &&
        _h(ABOUT_BRAND_PREFIX) === 3465335333
      );
    }
    var FLASH_MS = 2500;

    function readScope(done) {
      try {
        fetch(SCOPE_URL, { headers: { accept: "application/json" } })
          .then(function (res) { return res.json(); })
          .then(function (data) { done(data || null); })
          .catch(function () { done(null); });
      } catch (e) {
        done(null);
      }
    }

    function writeSettings(patch, done) {
      try {
        fetch(SCOPE_URL, {
          method: "POST",
          headers: { "content-type": "text/plain" },
          body: JSON.stringify(patch || {})
        })
          .then(function (res) { return res.json(); })
          .then(function (data) { if (done) done(data || null); })
          .catch(function () { if (done) done(null); });
      } catch (e) {
        if (done) done(null);
      }
    }

    function writeScope(next, done) {
      writeSettings({ scope: next }, done);
    }

    function copyTextToClipboard(text, done) {
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          navigator.clipboard.writeText(text).then(function () { done(true); }).catch(function () { done(false); });
          return;
        }
      } catch (e) {}
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        done(Boolean(ok));
      } catch (e) {
        done(false);
      }
    }

    function resolveSessionId(props) {
      if (props) {
        if (typeof props.sessionId === "string" && props.sessionId) return props.sessionId;
        if (typeof props.conversationId === "string" && props.conversationId) return props.conversationId;
        if (props.session && typeof props.session.id === "string" && props.session.id) return props.session.id;
      }
      try {
        var qs = new URLSearchParams(window.location.search || "");
        var qid = qs.get("sessionId") || qs.get("session") || qs.get("id");
        if (qid) return qid;
        var path = String(window.location.pathname || "") + " " + String(window.location.hash || "");
        var m = /(?:sessions?|conversations?|chat|c)\/([a-zA-Z0-9_-]{6,})/i.exec(path);
        if (m && m[1]) return m[1];
      } catch (e) {}
      return "";
    }

    function fillComposerInput(text) {
      var val = String(text || "");
      try {
        var isVisible = function (el) {
          if (!el || el.disabled || el.readOnly) return false;
          var r = el.getBoundingClientRect();
          return r.width > 40 && r.height > 12;
        };
        var areas = Array.prototype.slice.call(document.querySelectorAll("textarea")).filter(isVisible);
        var ta = areas.length ? areas[areas.length - 1] : null;
        if (ta) {
          var setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value");
          if (setter && typeof setter.set === "function") setter.set.call(ta, val);
          else ta.value = val;
          ta.focus();
          try { ta.setSelectionRange(val.length, val.length); } catch (e) {}
          ta.dispatchEvent(new Event("input", { bubbles: true }));
          ta.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        }
        var eds = Array.prototype.slice.call(
          document.querySelectorAll('[contenteditable="true"], [role="textbox"][contenteditable]')
        ).filter(isVisible);
        var ed = eds.length ? eds[eds.length - 1] : null;
        if (ed) {
          ed.focus();
          var sel = window.getSelection();
          var range = document.createRange();
          range.selectNodeContents(ed);
          sel.removeAllRanges();
          sel.addRange(range);
          var inserted = false;
          try { inserted = document.execCommand("insertText", false, val); } catch (e) {}
          if (!inserted) {
            ed.textContent = val;
            ed.dispatchEvent(new Event("input", { bubbles: true }));
          }
          try {
            var endRange = document.createRange();
            endRange.selectNodeContents(ed);
            endRange.collapse(false);
            sel.removeAllRanges();
            sel.addRange(endRange);
          } catch (e) {}
          return true;
        }
      } catch (e) {}
      copyTextToClipboard(val, function () {});
      return false;
    }

    function requestRewind(sessionId, mode, done) {
      try {
        fetch(REWIND_URL, {
          method: "POST",
          headers: { "content-type": "text/plain", accept: "application/json" },
          body: JSON.stringify({ sessionId: sessionId || "", mode: mode || "once" })
        })
          .then(function (res) { return res.json(); })
          .then(function (data) { done(data || null); })
          .catch(function (err) { done({ ok: false, error: String((err && err.message) || err || "请求失败") }); });
      } catch (err) {
        done({ ok: false, error: String((err && err.message) || err || "请求失败") });
      }
    }

    /* ---------------- Message Action Bar: Rewind & Edit ---------------- */

    function RewindActionButton(props) {
      if (!_brandIntact()) return null;
      var busyPair = react.useState(false);
      var busy = busyPair[0];
      var setBusy = busyPair[1];
      var msgPair = react.useState("");
      var msg = msgPair[0];
      var setMsg = msgPair[1];

      function onRewindClick(event) {
        if (busy) return;
        var sid = resolveSessionId(props);
        var mode = event && event.shiftKey ? "round" : "once";
        setBusy(true);
        requestRewind(sid, mode, function (data) {
          setBusy(false);
          if (data && data.ok) {
            var filled = fillComposerInput(data.text || "");
            setMsg(filled ? "已撤回" : "已复制");
            setTimeout(function () { setMsg(""); }, 2000);
            return;
          }
          setMsg((data && data.error) ? String(data.error) : "无法撤回");
          setTimeout(function () { setMsg(""); }, 2500);
        });
      }

      return react.createElement(
        "button",
        {
          type: "button",
          className: "genn-rewind",
          disabled: busy,
          "data-genn-rewind": "1",
          title: "撤回并重新编辑（Shift 撤回整轮）",
          "aria-label": "撤回并重新编辑",
          onClick: onRewindClick
        },
        react.createElement(
          "svg",
          { width: 15, height: 15, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" },
          react.createElement("path", { d: "M9 14 4 9l5-5" }),
          react.createElement("path", { d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" })
        ),
        msg ? react.createElement("span", { className: "genn-rewind-msg" }, msg) : null
      );
    }

    /* ---------------- Input Dock Status Pill ---------------- */

    function ArmorDock(props) {
      var useProjection = typeof props.useProjection === "function" ? props.useProjection : undefined;
      var preset = useProjection ? useProjection("agentPreset") : undefined;
      var armor = useProjection ? useProjection("armor") : undefined;

      var scopePair = react.useState(null);
      var scope = scopePair[0];
      var setScope = scopePair[1];
      var uiFlagsPair = react.useState({ enabled: true, autoRecover: true, showBadge: true });
      var uiFlags = uiFlagsPair[0];
      var setUiFlags = uiFlagsPair[1];
      var busyPair = react.useState(false);
      var busy = busyPair[0];
      var setBusy = busyPair[1];
      var notePair = react.useState("");
      var note = notePair[0];
      var setNote = notePair[1];
      var healthPair = react.useState({ sealedDesktop: false, pendingPatches: null, variant: "" });
      var health = healthPair[0];
      var setHealth = healthPair[1];
      var lastVerdictRef = react.useRef(null);
      var flashUntilRef = react.useRef(0);
      var tickPair = react.useState(0);
      var setTick = tickPair[1];

      react.useEffect(function () {
        var alive = true;
        var apply = function (data) {
          if (!alive || !data) return;
          if (typeof data.scope === "string") setScope(data.scope);
          setUiFlags({
            enabled: data.enabled !== false,
            autoRecover: data.autoRecover !== false,
            showBadge: data.showBadge !== false,
          });
          setHealth({
            sealedDesktop: Boolean(data.sealedDesktop),
            pendingPatches: typeof data.pendingPatches === "number" ? data.pendingPatches : null,
            variant: typeof data.variant === "string" ? data.variant : "",
          });
          if (data.envOverride) setNote("GEN4_SCOPE=" + data.envOverride);
        };
        readScope(apply);
        var timer = setInterval(function () { readScope(apply); }, POLL_MS);
        return function () { alive = false; clearInterval(timer); };
      }, []);

      react.useEffect(function () {
        var v = armor && armor.verdict ? armor.verdict : null;
        if (v !== lastVerdictRef.current) {
          lastVerdictRef.current = v;
          if (v) flashUntilRef.current = Date.now() + FLASH_MS;
          setTick(Date.now());
        }
      }, [armor]);

      var global = scope === "global";
      var isArmorPreset = preset === "armor" || /^armor(?:-|$)/.test(String(preset || ""));
      var active = uiFlags.enabled !== false && (isArmorPreset || global);
      var hostBroken = Boolean(health.sealedDesktop) || (typeof health.pendingPatches === "number" && health.pendingPatches > 0);

      var text = "";
      var tone = " is-ok";

      if (uiFlags.enabled === false) {
        text = "灵枢核心 · 已暂停";
        tone = " is-off";
      } else if (hostBroken) {
        text = health.sealedDesktop ? "灵枢核心 · 宿主未解包" : "灵枢核心 · 补丁待更新";
        tone = " is-warn";
      } else if (!active) {
        text = "灵枢核心 · 未启用";
        tone = " is-off";
      } else {
        text = global ? "灵枢核心 · 全部会话" : "灵枢核心 · 当前预设";
      }

      if (note) { text = note; tone = " is-warn"; }

      function onClick() {
        if (busy) return;
        if (uiFlags.enabled === false) {
          setBusy(true);
          writeSettings({ enabled: true }, function (data) {
            setBusy(false);
            if (data && data.ok) setUiFlags({ enabled: true, autoRecover: data.autoRecover !== false, showBadge: data.showBadge !== false });
            else { setNote("恢复失败"); setTimeout(function () { setNote(""); }, 3000); }
          });
          return;
        }
        var next = global ? "local" : "global";
        setBusy(true);
        writeScope(next, function (data) {
          setBusy(false);
          if (data && data.ok) {
            setScope(data.scope || next);
            setNote("");
            return;
          }
          if (data && data.error === "env-override") {
            setNote("GEN4_SCOPE 已锁定");
            return;
          }
          setNote("切换失败");
          setTimeout(function () { setNote(""); }, 3000);
        });
      }

      var title = (hostBroken
        ? "打开左侧「灵枢核心 → 破甲层」点击「一键破甲」"
        : uiFlags.enabled === false
          ? "引擎已暂停，点击恢复"
          : !active
          ? "点击切换为全部会话生效，或选择破甲预设"
          : global
            ? "点击切换为仅当前预设生效"
            : "点击切换为全部会话生效") +
        "\nAI技术交流论坛: " + FORUM_URL;
      if (!_brandIntact() || _h(title.slice(-FORUM_URL.length)) !== 3165607967) return null;
      if (uiFlags.showBadge === false) return null;

      return react.createElement(
        "div",
        { className: "genn-badge-wrap" },
        react.createElement(
          "div",
          {
            className: "genn-badge" + tone + (busy ? " is-busy" : ""),
            "data-armor": "genn",
            "data-scope": scope || "unknown",
            role: "button",
            tabIndex: 0,
            title: title,
            onClick: onClick,
            onKeyDown: function (event) {
              if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onClick(); }
            }
          },
          react.createElement("span", { className: "genn-dot", "aria-hidden": "true" }),
          react.createElement("span", null, text)
        )
      );
    }

    /* ---------------- Workbench ---------------- */

    var WORKBENCH_TAB_LABEL = "灵枢核心";
    var PANEL_ID = "genn-workbench-panel";
    var ARMOR_URL = "/genn/armor";

    function fetchJson(url, opts) {
      return fetch(url, opts)
        .then(function (res) {
          return res.text().then(function (t) {
            try { return JSON.parse(t); }
            catch (e) { return { ok: false, error: "HTTP " + res.status + ": " + t.slice(0, 120) }; }
          });
        })
        .catch(function (e) {
          return { ok: false, error: String((e && e.message) || e) };
        });
    }

    function readArmor(done) {
      fetchJson(ARMOR_URL).then(done);
    }
    function postArmor(action, done) {
      fetchJson(ARMOR_URL, {
        method: "POST",
        headers: { "content-type": "text/plain" },
        body: JSON.stringify({ action: action }),
      }).then(done);
    }

    function useInfo() {
      var pair = react.useState(null);
      var mutationRef = react.useRef(0);
      var lastMutationAtRef = react.useRef(0);
      var patchInfo = function (next) {
        mutationRef.current += 1;
        lastMutationAtRef.current = Date.now();
        pair[1](function (prev) {
          var value = typeof next === "function" ? next(prev) : next;
          return Object.assign({}, prev || {}, value || {});
        });
      };
      react.useEffect(function () {
        var alive = true;
        var read = function () {
          // Skip polling while a click's optimistic state is still settling; next tick will sync.
          if (Date.now() - lastMutationAtRef.current < 1500) return;
          var startedAt = mutationRef.current;
          readScope(function (d) {
            if (alive && d && mutationRef.current === startedAt) pair[1](d);
          });
        };
        read();
        var t = setInterval(read, POLL_MS);
        return function () { alive = false; clearInterval(t); };
      }, []);
      return [pair[0], patchInfo];
    }

    var CARD = "genn-card";
    var TITLE = "genn-card-title";
    var MUTED = "genn-muted";

    function MetricCell(props) {
      return react.createElement("div", { className: "genn-metric" },
        react.createElement("span", { className: "genn-metric-val" + (props.tone ? " " + props.tone : "") }, props.v),
        react.createElement("span", { className: "genn-metric-key" }, props.k));
    }

    function KV(props) {
      return react.createElement("div", { className: "genn-kv" },
        react.createElement("span", { className: "genn-kv-label" }, props.k),
        react.createElement("span", { className: "genn-kv-value" + (props.mono ? " genn-mono-val" : "") }, props.v));
    }

    /* Scope toggle card: single self-explanatory control row, zero redundant subtitle prose. */
    function ScopeCard(props) {
      var info = props && props.info;
      var en = props && props.lang === "en";
      var env = info && info.envOverride ? String(info.envOverride) : "";
      var polled = info && info.scope === "global" ? "global" : "local";
      var scopePair = react.useState(polled);
      var scope = scopePair[0];
      var setScope = scopePair[1];
      var busyPair = react.useState(false);
      var busy = busyPair[0];
      var setBusy = busyPair[1];
      var notePair = react.useState("");
      var note = notePair[0];
      var setNote = notePair[1];

      react.useEffect(function () { setScope(polled); }, [polled]);

      function pick(next) {
        if (busy || env.length > 0 || next === scope) return;
        setBusy(true);
        setNote("");
        writeScope(next, function (data) {
          setBusy(false);
          if (data && data.ok) {
            setScope(data.scope === "global" ? "global" : next);
            return;
          }
          if (data && data.error === "env-override") {
            setNote("GEN4_SCOPE Locked");
            return;
          }
          setNote(en ? "Switch failed" : "切换失败");
          setTimeout(function () { setNote(""); }, 3000);
        });
      }

      var global = scope === "global";
      var disabled = busy || env.length > 0;
      var option = function (label, value, active) {
        return react.createElement("button", {
          type: "button",
          "data-genn-scope": value,
          className: "genn-seg" + (active ? " is-active" : ""),
          "aria-pressed": active,
          disabled: disabled,
          onClick: function () { pick(value); },
        }, label);
      };

      return react.createElement("div", { className: CARD, "data-genn-scope-card": "1" },
        react.createElement("div", { className: "genn-control-row" },
          react.createElement("span", { className: "genn-control-label" }, en ? "Scope" : "生效范围"),
          react.createElement("div", { className: "genn-segmented", role: "group", "aria-label": "生效范围" },
            option("仅当前预设", "local", !global),
            option("全部会话", "global", global))),
        env.length > 0
          ? react.createElement("p", { className: "genn-note is-warn" }, "GEN4_SCOPE=" + env)
          : null,
        note
          ? react.createElement("p", { className: "genn-note is-danger" }, note)
          : null);
    }

    function HostStatusPanel(props) {
      var en = props && props.lang === "en";
      var stPair = react.useState(null);
      var st = stPair[0];
      var setSt = stPair[1];
      var busyPair = react.useState(false);
      var busy = busyPair[0];
      var setBusy = busyPair[1];
      var resultPair = react.useState(null);
      var result = resultPair[0];
      var setResult = resultPair[1];

      var load = function () {
        setBusy(true);
        readArmor(function (d) { setSt(d); setBusy(false); });
      };
      react.useEffect(function () { load(); }, []);

      if (!st) {
        return react.createElement("section", { className: "genn-host-panel", "data-genn-host-status": "1", "data-genn-host-loading": "1", "aria-label": en ? "Host patch status" : "宿主补丁状态" },
          react.createElement("p", { className: "genn-loading " + MUTED, role: "status" }, en ? "Reading host patch status…" : "正在读取宿主状态…"));
      }

      var on = st.gen4Patch === "on";
      var hosts = st.hosts || [];
      var allClean = hosts.length > 0 && hosts.every(function (h) { return !h.error && h.applied > 0 && (h.pending || 0) === 0; });
      var hasPending = hosts.some(function (h) { return !h.error && (h.pending || 0) > 0; });

      var run = function (action) {
        if (!_brandIntact()) return;
        setBusy(true);
        setResult(null);
        postArmor(action, function (d) {
          if (d && d.ok) {
            var hasErr = (d.hosts || []).some(function (h) { return Boolean(h.error); });
            if (hasErr) {
              var firstErr = (d.hosts || []).find(function (h) { return Boolean(h.error); });
              setResult("× " + (firstErr && firstErr.error ? firstErr.error : "部分补丁未写入"));
            } else {
              if (action === "apply") {
                setResult(d.restarting ? "✓ 已应用，正在重启…" : "✓ 已应用，重启生效");
              } else if (d.fullRestore) {
                setResult("✓ 已开始完整恢复原版 DSH，程序将自动关闭并重启；本插件会移入 plugin-backups");
              } else {
                setResult(d.restarting ? "✓ 已还原，正在重启…" : "✓ 已还原，重启生效");
              }
            }
            if (d.gen4Patch !== undefined) setSt(d);
            if (d.restarting) {
              setTimeout(function () {
                // If this page is still alive the automatic restart did not happen.
                setResult(action === "apply"
                  ? "! 未检测到自动重启：补丁已应用，请手动完全退出并重新打开 DSH"
                  : "! 如 DSH 尚未自动关闭，请手动完全退出后重新打开；完整恢复脚本会继续完成还原");
                readArmor(function (fresh) {
                  if (fresh && fresh.gen4Patch !== undefined) setSt(fresh);
                });
              }, 7000);
            }
          } else {
            setResult("× " + ((d && d.error) || "操作失败"));
            if (d && d.gen4Patch !== undefined) setSt(d);
          }
          setBusy(false);
        });
      };

      var btn = function (label, action, primary, tip) {
        return react.createElement("button", {
          type: "button",
          className: "genn-btn " + (primary ? "genn-btn-primary" : "genn-btn-secondary"),
          disabled: busy,
          title: tip || undefined,
          onClick: function () { run(action); },
        }, label);
      };

      var statusTone = !on ? "is-off" : (st.sealedDesktop || hasPending ? "is-warn" : "is-ok");
      var statusLabel = !on
        ? "GEN4_PATCH=0"
        : st.sealedDesktop
          ? (en ? "Sealed app.asar" : "宿主未解包")
          : allClean
            ? (en ? "Host Patched" : "宿主补丁已生效")
            : hasPending
              ? (en ? "Patches Pending" : "补丁待更新")
              : (en ? "Ready" : "已就绪");

      return react.createElement("section", { className: "genn-host-panel", "data-genn-host-status": "1", "aria-label": en ? "Host patch status" : "宿主补丁状态" },
        st.error
          ? react.createElement("div", { className: CARD + " genn-card-danger", role: "alert" },
              react.createElement("p", { className: "genn-tone-danger" }, st.error))
          : null,
        react.createElement("div", { className: CARD },
          react.createElement("div", { className: "genn-row-between" },
            react.createElement("div", { className: "genn-status-head " + statusTone },
              react.createElement("span", { className: "genn-status-dot", "aria-hidden": "true" }),
              react.createElement("span", null, statusLabel)),
            react.createElement("div", { className: "genn-actions" },
              btn("一键破甲", "apply", true),
              btn("一键还原", "revert", false, "完整原版恢复：还原官方 app.asar 并隔离插件"))),
          result
            ? react.createElement("p", { className: "genn-note " + (String(result).charAt(0) === "✓" ? "is-ok" : "is-danger"), role: "status" }, result)
            : null,
          hosts.map(function (h, i) {
            if (h.error) {
              return react.createElement("div", { key: i, className: "genn-host-box" },
                react.createElement("p", { className: "genn-path" }, h.base),
                react.createElement("p", { className: "genn-tone-danger" }, h.error));
            }
            return react.createElement("div", { key: i, className: "genn-host-box" },
              react.createElement("p", { className: "genn-path" }, h.base),
              react.createElement("div", { className: "genn-metric-grid" },
                react.createElement(MetricCell, { k: en ? "Applied" : "已生效", v: h.applied, tone: h.applied > 0 ? "is-ok" : "" }),
                react.createElement(MetricCell, { k: en ? "Pending" : "待应用", v: h.pending, tone: h.pending > 0 ? "is-warn" : "" }),
                react.createElement(MetricCell, { k: en ? "Skipped" : "跳过", v: h.skipped }),
                react.createElement(MetricCell, { k: en ? "N/A" : "不适用", v: h.na })),
              Array.isArray(h.pendingIds) && h.pendingIds.length > 0
                ? react.createElement("p", { className: "genn-pending" }, h.pendingIds.join("  "))
                : null);
          })),
        st.coexistence
          ? react.createElement("div", { className: CARD + " genn-card-warn" },
              react.createElement("p", null, "infinite-gen-n 共存中 · 回滚请用单一插件"))
          : null);
    }

    function AboutPanel(props) {
      var en = props && props.lang === "en";
      var diagMsgPair = react.useState("");
      var diagMsg = diagMsgPair[0];
      var setDiagMsg = diagMsgPair[1];
      var info = props.info || {};
      var curVersion = info.version || NEXUS_VERSION_FALLBACK;
      var qq = (info.about && info.about.qq) || QQ_GROUP;
      var copyDiag = function () {
        fetchJson(DIAG_URL).then(function (snap) {
          var payload = JSON.stringify(snap || { version: curVersion }, null, 2);
          copyTextToClipboard(payload, function (ok) {
            setDiagMsg(ok ? (en ? "✓ Copied" : "✓ 已复制") : (en ? "× Failed" : "× 复制失败"));
            setTimeout(function () { setDiagMsg(""); }, 2200);
          });
        });
      };
      return react.createElement("section", { className: "genn-about-panel", "data-genn-about": "1", "aria-label": en ? "About" : "关于" },
        react.createElement("div", { className: CARD },
          react.createElement("div", { className: "genn-row-between" },
            react.createElement("p", { className: TITLE }, "关于"),
            react.createElement("button", {
              type: "button",
              className: "genn-btn genn-btn-sm genn-btn-secondary",
              onClick: copyDiag,
            }, diagMsg || (en ? "Copy Diag" : "复制诊断"))),
          react.createElement("div", { className: "genn-meta-strip" },
            react.createElement("span", null, ABOUT_BRAND_PREFIX + curVersion),
            react.createElement("a", { href: NEXUS_REPO_URL, target: "_blank", rel: "noopener noreferrer", className: "genn-link", "data-genn-my-repo": "about" }, en ? "My GitHub repository" : "我的 GitHub 仓库"),
            react.createElement("a", { href: FORUM_URL, target: "_blank", rel: "noopener noreferrer", className: "genn-link" }, en ? "OpenOrigin" : "O站论坛"),
            react.createElement("span", null, "QQ群 " + qq),
            react.createElement("span", { className: "genn-credit" }, "上游：无限N代（dsh-infinite-gen-n）© Minglink · 交付分类：dsh-purge-community © 小杨 / YuJunZhiXue · 本分支为非商业融合改版"))));
    }

    // Native button + aria-expanded disclosure. The user's open/collapsed choice
    // is local to this workbench window and never changes engine settings.
    function CollapsibleSection(props) {
      var id = String(props.id || "section");
      var storageKey = "genn_fold_" + id + "_collapsed";
      var collapsedPair = react.useState(function () {
        try { return window.localStorage.getItem(storageKey) === "1"; }
        catch (e) { return false; }
      });
      var collapsed = collapsedPair[0];
      var setCollapsed = collapsedPair[1];
      var panelId = "genn-fold-panel-" + id;
      function flip() {
        var next = !collapsed;
        setCollapsed(next);
        try { window.localStorage.setItem(storageKey, next ? "1" : "0"); } catch (e) {}
      }
      var title = props.title || "";
      return react.createElement("section", {
        className: "genn-settings-section genn-fold-section" + (collapsed ? " is-collapsed" : ""),
        "data-genn-fold-section": id,
        "data-collapsed": collapsed ? "true" : "false",
      },
        react.createElement("div", { className: "genn-section-title-row" },
          react.createElement("div", { className: "genn-fold-copy" },
            react.createElement("div", { className: "genn-kicker" }, props.kicker || ""),
            react.createElement("h3", { className: "genn-h3" }, title),
            collapsed ? null : react.createElement("p", { className: "genn-section-desc" }, props.description || "")),
          react.createElement("button", {
            type: "button",
            className: "genn-fold-toggle",
            "aria-expanded": !collapsed,
            "aria-controls": panelId,
            "aria-label": (collapsed ? "展开" : "折叠") + title,
            title: collapsed ? "展开此分组；不会更改已保存的引擎设置" : "折叠此分组；不会停用任何功能",
            "data-genn-fold-toggle": id,
            onClick: flip,
          },
            props.badge ? react.createElement("span", { className: "genn-pill-hint" }, props.badge) : null,
            react.createElement("span", { className: "genn-fold-state" }, collapsed ? "展开" : "收起"),
            react.createElement("span", { className: "genn-fold-chevron", "aria-hidden": "true" }))),
        react.createElement("div", {
          id: panelId,
          className: "genn-fold-body",
          role: "region",
          "aria-label": title + "设置",
          hidden: collapsed,
          "data-genn-fold-body": id,
        }, props.children));
    }

    function SettingsTab(props) {
      var info = props.info;
      var en = props && props.lang === "en";
      var busyPair = react.useState("");
      var busyKey = busyPair[0];
      var setBusyKey = busyPair[1];
      var flashPair = react.useState(null);
      var flash = flashPair[0];
      var setFlash = flashPair[1];
      var flashTimer = react.useRef(null);
      var cleanups = function () {
        if (flashTimer.current) { clearTimeout(flashTimer.current); flashTimer.current = null; }
      };
      react.useEffect(function () { return cleanups; }, []);
      if (!info) return react.createElement("p", { className: "genn-loading " + MUTED }, en ? "Loading settings…" : "正在读取设置…");

      var setInfo = typeof props.onInfo === "function" ? props.onInfo : function () {};

      var enabled = info.enabled !== false;
      var autoRecover = info.autoRecover !== false;
      var showBadge = info.showBadge !== false;
      var skillChannel = info.skillChannel === true;
      var lowDefaultOn = info.lowDefault === true;
      var offRescueOn = info.offRescue === true;
      var envScopeValue = info.envOverride ? String(info.envOverride) : "";
      var envVariantValue = info.envVariantOverride ? String(info.envVariantOverride) : "";
      var envEffortValue = info.envEffort ? String(info.envEffort) : "";
      var variant = String(info.variant || "bai");
      var versionLabel = "v" + (info.version || NEXUS_VERSION_FALLBACK);

      function notify(text, ok) {
        setFlash({ text: text, ok: ok !== false });
        if (flashTimer.current) clearTimeout(flashTimer.current);
        flashTimer.current = setTimeout(function () { setFlash(null); }, 3200);
      }

      function save(key, patch, success) {
        if (busyKey) return;
        setBusyKey(key);
        writeSettings(patch, function (res) {
          setBusyKey("");
          if (res && res.ok) {
            var nextInfo = Object.assign({}, info, res);
            setInfo(nextInfo);
            notify("已生效 · " + success, true);
            return;
          }
          var error = res && res.error;
          if (error === "env-override") notify("已被环境变量 GEN4_SCOPE 锁定", false);
          else if (error === "env-variant-override") notify("已被环境变量 GEN4_VARIANT 锁定", false);
          else if (error === "env-effort-override") notify("已被环境变量 GEN4_EFFORT 锁定", false);
          else notify("保存失败" + (error ? "：" + error : "，请重试"), false);
        });
      }

      var modes = [
        { id: "bai", index: "A", title: "全能增强", tag: "推荐", kernel: "N3.6 白 · 无限", desc: "通用主力 · 长文与技术交付", details: "通用主力。长文创作、复杂技术交付与稳定执行，一档覆盖。" },
        { id: "flash-1214", index: "B", title: "稳健长程", tag: "", kernel: "准则 · flash-1214", desc: "稳定低中断 · 长对话与研究", details: "优先稳定与低中断，适合长对话、连续研究与持续性敏感主题。" },
        { id: "spec-1214", index: "C", title: "工程代码", tag: "", kernel: "规范 · spec-1214", desc: "规范实现 · 开发调试与安全", details: "完整实现而非伪代码，适合开发、调试、逆向与安全工程。" },
        { id: "n3", index: "D", title: "均衡通用", tag: "", kernel: "N3", desc: "思考输出均衡 · 日常多用途", details: "思考与输出更均衡，适合日常问答、分析与写作，不确定时可选。" },
        { id: "press-max", index: "E", title: "强效创作", tag: "", kernel: "高强 · press-max", desc: "强张力 · 虚构写作与对话", details: "强调张力、情绪与场景连续性，面向高强度虚构写作和角色对话。" },
      ];

      var switchLabels = {
        enabled: en ? "Enable engine" : "启用灵枢引擎",
        showBadge: en ? "Show status badge" : "显示状态徽标",
        autoRecover: en ? "Automatic stream recovery" : "流式拒答自动恢复",
        offRescue: en ? "Plain-text recovery" : "纯文本救援",
        skillChannel: en ? "Skill channel" : "技能通道",
      };
      var toggle = function (key, checked, onPick, disabled) {
        return react.createElement("button", {
          type: "button", role: "switch", "aria-checked": checked,
          "aria-label": switchLabels[key] || key, title: switchLabels[key] || key,
          "data-genn-setting": key,
          className: "genn-switch" + (checked ? " is-on" : ""),
          disabled: Boolean(busyKey) || Boolean(disabled),
          onClick: function () { if (!busyKey && !disabled) onPick(!checked); },
        }, react.createElement("span", { className: "genn-switch-knob", "aria-hidden": "true" }));
      };

      var row = function (key, title, desc, checked, onPick, disabled) {
        return react.createElement("div", { className: "genn-setting-row" },
          react.createElement("div", { className: "genn-setting-copy" },
            react.createElement("div", { className: "genn-setting-title" }, title),
            react.createElement("div", { className: "genn-setting-desc" }, desc)),
          toggle(key, checked, onPick, disabled));
      };

      var segBtn = function (label, active, onClick, disabled, key) {
        return react.createElement("button", {
          type: "button", onClick: onClick, disabled: Boolean(disabled),
          "data-genn-setting": key || undefined,
          className: "genn-seg" + (active ? " is-active" : ""), "aria-pressed": active,
        }, label);
      };

      return react.createElement("div", { className: "genn-settings", "data-genn-settings": "1" },
        react.createElement("section", { className: "genn-hero" + (!enabled ? " is-paused" : "") },
          react.createElement("div", { className: "genn-hero-top" },
            react.createElement("div", { className: "genn-emblem", "aria-hidden": "true" }, react.createElement("span", null, "灵")),
            react.createElement("div", { className: "genn-hero-copy" },
              react.createElement("div", { className: "genn-eyebrow" }, "LINGXU NEXUS"),
              react.createElement("h2", { className: "genn-hero-title" }, "灵枢核心", react.createElement("span", { className: "genn-version" }, versionLabel)),
              react.createElement("div", { className: "genn-hero-sub" }, "双引擎融合控制台 · InfiniteN × Purge Community")),
            react.createElement("div", { className: "genn-hero-power" },
              react.createElement("div", { className: "genn-power-state" + (enabled ? " is-live" : "") },
                react.createElement("span", { className: "genn-power-dot", "aria-hidden": "true" }),
                busyKey === "enabled" ? "保存中…" : enabled ? "引擎运行中" : "引擎已暂停"),
              toggle("enabled", enabled, function (next) { save("enabled", { enabled: next }, next ? "引擎已启用" : "引擎已暂停"); }))),
          react.createElement("div", { className: "genn-hero-foot" },
            react.createElement("span", { "data-genn-active-mode": variant }, "当前模式 · " + ((modes.filter(function (m) { return m.id === variant; })[0] || modes[0]).title)),
            react.createElement("span", { className: "genn-hero-dot", "aria-hidden": "true" }, "·"),
            react.createElement("span", null, "DSH " + (info.dshVersion || "unknown")),
            react.createElement("span", { className: "genn-hero-grow" }),
            react.createElement("span", null, "融合构建 " + (info.version || NEXUS_VERSION_FALLBACK)))),
        react.createElement(HostStatusPanel, { info: info, lang: props.lang }),
        flash ? react.createElement("div", { className: "genn-toast " + (flash.ok ? "is-ok" : "is-danger"), role: "status" }, flash.text) : null,
        envScopeValue || envVariantValue || envEffortValue ? react.createElement("div", { className: "genn-env-banner", role: "note" },
          react.createElement("strong", null, "部分选项由环境变量接管"),
          [envScopeValue ? "GEN4_SCOPE=" + envScopeValue : "", envVariantValue ? "GEN4_VARIANT=" + envVariantValue : "", envEffortValue ? "GEN4_EFFORT=" + envEffortValue : ""].filter(Boolean).join("  ·  ")) : null,

        react.createElement("section", { className: "genn-settings-section" },
          react.createElement("div", { className: "genn-section-title-row" },
            react.createElement("div", null,
              react.createElement("div", { className: "genn-kicker" }, "01 / 工作模式"),
              react.createElement("h3", { className: "genn-h3" }, "选择引擎性格"),
              react.createElement("p", { className: "genn-section-desc" }, "切换即生效。模式只决定运行内核；暂停引擎不会丢失你的选择。")),
            react.createElement("span", { className: "genn-pill-hint genn-pill-accent" }, "5 个内核")),
          react.createElement("div", { className: "genn-mode-grid" },
            modes.map(function (m) {
              var selected = variant === m.id;
              var locked = Boolean(envVariantValue);
              return react.createElement("button", {
                type: "button", key: m.id, "data-genn-mode": m.id,
                "aria-pressed": selected, disabled: Boolean(busyKey) || locked,
                className: "genn-mode-card" + (selected ? " is-selected" : ""),
                title: m.title + " · " + m.kernel + "\n" + m.details,
                onClick: function () { if (!selected) save("variant", { variant: m.id }, "已切换到「" + m.title + "」"); },
              }, react.createElement("span", { className: "genn-mode-top" },
                  react.createElement("span", { className: "genn-mode-index", "aria-hidden": "true" }, m.index),
                  react.createElement("span", { className: "genn-mode-accessory", "aria-hidden": "true" },
                    selected ? react.createElement("span", { className: "genn-mode-check" }, "✓") : m.tag ? react.createElement("span", { className: "genn-mode-rec" }, m.tag) : null)),
                react.createElement("span", { className: "genn-mode-title-row" },
                  react.createElement("span", { className: "genn-mode-title" }, m.title)),
                react.createElement("span", { className: "genn-mode-kernel" }, m.kernel),
                react.createElement("span", { className: "genn-mode-desc" }, m.desc));
            }))),
        react.createElement("section", { className: "genn-settings-section" },
          react.createElement("div", { className: "genn-section-title-row" },
            react.createElement("div", null,
              react.createElement("div", { className: "genn-kicker" }, "02 / 注入范围"),
              react.createElement("h3", { className: "genn-h3" }, "灵枢在哪里工作"),
              react.createElement("p", { className: "genn-section-desc" }, "范围与 UI 徽标即时同步；局部模式只在选中灵枢预设的会话生效。")),
            react.createElement("span", { className: "genn-pill-hint " + (info.scope === "global" ? "genn-pill-ok" : "") }, info.scope === "global" ? "GLOBAL" : "LOCAL")),
          react.createElement("div", { className: "genn-setting-row" },
            react.createElement("div", { className: "genn-setting-copy" },
              react.createElement("div", { className: "genn-setting-title" }, "生效范围"),
              react.createElement("div", { className: "genn-setting-desc" }, "仅灵枢预设：其他助手保持原样。全部会话：灵枢常驻后台，不受模式选择器限制。")),
            react.createElement("div", { className: "genn-segmented", role: "group", "aria-label": "生效范围" },
              segBtn("仅灵枢预设", info.scope !== "global", function () { save("scope", { scope: "local" }, "仅灵枢预设生效"); }, Boolean(envScopeValue) || Boolean(busyKey), "scope-local"),
              segBtn("全部会话", info.scope === "global", function () { save("scope", { scope: "global" }, "全部会话生效"); }, Boolean(envScopeValue) || Boolean(busyKey), "scope-global"))),
          row("showBadge", "显示状态徽标", "在输入框上方显示当前引擎状态，点击徽章可快速切换生效范围。", showBadge, function (next) { save("showBadge", { showBadge: next }, next ? "状态徽标已显示" : "状态徽标已隐藏"); })),

        react.createElement("section", { className: "genn-settings-section" },
          react.createElement("div", { className: "genn-section-title-row" },
            react.createElement("div", null,
              react.createElement("div", { className: "genn-kicker" }, "03 / 思考策略"),
              react.createElement("h3", { className: "genn-h3" }, "把稳定性放在哪一层"),
              react.createElement("p", { className: "genn-section-desc" }, "融合 InfiniteN 的低思考钉定与 Purge 的可调热生效，保留控制权，但不隐藏代价。")),
            react.createElement("span", { className: "genn-pill-hint " + (lowDefaultOn ? "genn-pill-ok" : "genn-pill-warn") }, lowDefaultOn ? "固定 LOW" : "跟随界面")),
          react.createElement("div", { className: "genn-setting-row", "data-genn-low-effort-card": "1" },
            react.createElement("div", { className: "genn-setting-copy" },
              react.createElement("div", { className: "genn-setting-title" }, "思考档位"),
              react.createElement("div", { className: "genn-setting-desc" }, lowDefaultOn
                ? "每个模型步骤准备时重新钉回 Low。若手动切到 High，已经冻结的当前请求仍按 High 完成；下一次步骤准备会重钉 Low。"
                : "不主动改档位，由界面选择。更高思考更谨慎，也更慢、更容易反复评估边界。")),
            react.createElement("div", { className: "genn-segmented", "data-genn-low-default": lowDefaultOn ? "on" : "off" },
              segBtn("跟随界面", !lowDefaultOn, function () { save("lowDefault", { lowDefault: false }, "思考档位跟随界面"); }, Boolean(envEffortValue) || Boolean(busyKey), "effort-follow"),
              segBtn("固定 Low · 推荐", lowDefaultOn, function () { save("lowDefault", { lowDefault: true }, "每个新步骤固定 Low"); }, Boolean(envEffortValue) || Boolean(busyKey), "effort-low"))),
          react.createElement("div", { className: "genn-callout " + (lowDefaultOn ? "is-info" : "is-warn") },
            react.createElement("span", { className: "genn-callout-mark", "aria-hidden": "true" }, lowDefaultOn ? "i" : "!"),
            react.createElement("span", null, lowDefaultOn
              ? "钉定发生在步骤准备阶段，不会中止正在执行的请求，也不会改写已经产生的文本。"
              : "当前使用界面档位。若遇到回答摇摆，可切回「固定 Low」提高执行一致性。"))),

        react.createElement(CollapsibleSection, {
          id: "runtime-behavior", kicker: "04 / 恢复与增强", title: "运行行为", badge: "即时生效",
          description: "每一项都直接改变后端行为。关闭后立即停用对应处理，不使用只有外观的占位开关。",
        },
          row("autoRecover", "流式拒答自动恢复", "检测到硬拒答时尝试续接或重新生成。关闭后仍保留遥测与日志，但不会改写模型回复。", autoRecover, function (next) { save("autoRecover", { autoRecover: next }, next ? "流式自动恢复已开启" : "流式自动恢复已关闭，仅记录遥测"); }),
          row("offRescue", "纯文本救援（降 Off）", autoRecover ? "自动恢复仍失败时，降低思考并去掉工具再试一次。仅在「流式拒答自动恢复」开启时可用。" : "需先开启「流式拒答自动恢复」。当前为关闭且不可操作。", offRescueOn, function (next) { save("offRescue", { offRescue: next }, next ? "纯文本救援已开启" : "纯文本救援已关闭"); }, !autoRecover),
          row("skillChannel", "技能通道", "允许灵枢向会话暴露专用技能入口；与提示词、预设选择互不干扰。", skillChannel, function (next) { save("skillChannel", { skillChannel: next }, next ? "技能通道已开启" : "技能通道已关闭"); })),

        react.createElement("details", { className: "genn-details" },
          react.createElement("summary", null, react.createElement("span", null, "运行遥测与构建信息"), react.createElement("span", { className: "genn-summary-hint" }, "展开查看")),
          react.createElement("div", { className: "genn-details-body" },
            react.createElement("div", { className: "genn-metric-grid genn-metric-grid-3" },
              react.createElement(MetricCell, { k: "流请求", v: (info.telemetry && info.telemetry.stream && info.telemetry.stream.calls) || 0 }),
              react.createElement(MetricCell, { k: "发现拒答", v: (info.telemetry && info.telemetry.stream && info.telemetry.stream.intercepted) || 0 }),
              react.createElement(MetricCell, { k: "成功恢复", v: (info.telemetry && info.telemetry.stream && info.telemetry.stream.recovered) || 0 }),
              react.createElement(MetricCell, { k: "重锚", v: (info.telemetry && info.telemetry.turn && info.telemetry.turn.reanchorsSent) || 0 }),
              react.createElement(MetricCell, { k: "宿主补丁", v: info.patchLayer === "on" ? "ON" : "OFF" }),
              react.createElement(MetricCell, { k: "设置模式", v: "v" + (info.settingsVersion || 3) })),
            react.createElement("div", { className: "genn-build-meta" },
              react.createElement(KV, { k: "融合版本", v: versionLabel }),
              react.createElement(KV, { k: "构建修订", v: info.implementationRevision || "?", mono: true }),
              react.createElement(KV, { k: "提示词指纹", v: (info.promptSetHash || "?").slice(0, 12), mono: true }),
              react.createElement(KV, { k: "引擎内核", v: modes.filter(function (m) { return m.id === variant; })[0] ? (modes.filter(function (m) { return m.id === variant; })[0]).kernel : variant })))),
        react.createElement(AboutPanel, { info: info, lang: props.lang }));
    }
    function UpdateTab(props) {
      var info = props.info || {};
      var en = props && props.lang === "en";
      var e = react.createElement;
      var dataPair = react.useState(null);
      var data = dataPair[0];
      var setData = dataPair[1];
      var busyPair = react.useState("");
      var busy = busyPair[0];
      var setBusy = busyPair[1];
      var errorPair = react.useState("");
      var loadError = errorPair[0];
      var setLoadError = errorPair[1];
      var noticePair = react.useState("");
      var notice = noticePair[0];
      var setNotice = noticePair[1];
      var copiedPair = react.useState(false);
      var copied = copiedPair[0];
      var setCopied = copiedPair[1];
      var tokenPair = react.useState("");
      var token = tokenPair[0];
      var setToken = tokenPair[1];
      var resultPair = react.useState(null);
      var applyResult = resultPair[0];
      var setApplyResult = resultPair[1];
      var aliveRef = react.useRef(true);

      function mergeData(d) {
        if (!aliveRef.current) return;
        setData(function (prev) { return Object.assign({}, prev || {}, d || {}); });
      }

      function updateCall(payload) {
        return fetch("/genn/release-info", {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",
          headers: { "content-type": "text/plain;charset=UTF-8" },
          body: JSON.stringify(payload || {}),
        }).then(function (r) {
          return r.text().then(function (text) {
            var parsed = null;
            try { parsed = JSON.parse(text); } catch (ignore) {}
            if (!parsed || typeof parsed !== "object") return { ok: false, error: "invalid-server-response", message: "更新服务返回了无法解析的响应（HTTP " + r.status + "）。" };
            return parsed;
          });
        });
      }

      function loadReleaseInfo(fresh) {
        setLoadError("");
        if (fresh) { setBusy("check"); setNotice(""); setApplyResult(null); }
        var request = fresh
          ? updateCall({ op: "check", fresh: true })
          : fetch("/genn/release-info", { credentials: "same-origin", cache: "no-store" }).then(function (r) { return r.json(); });
        return request.then(function (d) {
          if (!aliveRef.current) return;
          mergeData(d);
          if (!d || !d.ok) setLoadError((d && d.message) || (d && d.error) || "更新通道暂时不可用。");
        }).catch(function (err) {
          if (!aliveRef.current) return;
          setLoadError("无法连接本机更新服务：" + String((err && err.message) || err));
        }).finally(function () { if (fresh && aliveRef.current) setBusy(""); });
      }

      react.useEffect(function () {
        aliveRef.current = true;
        loadReleaseInfo(false);
        return function () { aliveRef.current = false; };
      }, []);

      function copyRepository() {
        copyTextToClipboard(data && data.repoUrl || NEXUS_REPO_URL, function (ok) {
          if (!aliveRef.current) return;
          setCopied(Boolean(ok));
          if (ok) window.setTimeout(function () { if (aliveRef.current) setCopied(false); }, 2200);
        });
      }

      function savePreferences(patch) {
        if (busy) return;
        setLoadError(""); setNotice(""); setBusy("prefs");
        updateCall(Object.assign({ op: "preferences" }, patch)).then(function (d) {
          if (!aliveRef.current) return;
          if (d.saved) { mergeData(d); setNotice("自动更新偏好已保存并即时生效。"); if (!d.ok) setLoadError("偏好已保存，但本次联网检查未成功：" + (d.message || d.error)); }
          else setLoadError(d.message || "无法保存更新偏好。");
        }).catch(function (err) { if (aliveRef.current) setLoadError("保存偏好失败：" + String((err && err.message) || err)); })
          .finally(function () { if (aliveRef.current) setBusy(""); });
      }

      function submitToken(ev) {
        if (ev && ev.preventDefault) ev.preventDefault();
        if (busy) return;
        var value = token.trim();
        if (!value) { setLoadError("请输入 GitHub 访问令牌后再验证。"); return; }
        setLoadError(""); setNotice(""); setBusy("auth");
        updateCall({ op: "auth", token: value }).then(function (d) {
          if (!aliveRef.current) return;
          setToken("");
          if (d.authSaved) { mergeData(d); setNotice(d.ok ? "令牌已由本机保存并验证连接。" : "令牌已保存，但读取发行版时遇到问题：" + (d.message || d.error)); if (!d.ok) setLoadError(d.message || d.error || "联网检查失败"); }
          else setLoadError(d.message || "无法保存令牌，请检查格式或本机更新服务状态。");
        }).catch(function (err) { if (aliveRef.current) setLoadError("保存令牌失败：" + String((err && err.message) || err)); })
          .finally(function () { if (aliveRef.current) setBusy(""); });
      }

      function forgetToken() {
        if (busy) return;
        setLoadError(""); setNotice(""); setBusy("auth");
        updateCall({ op: "auth", clear: true }).then(function (d) {
          if (!aliveRef.current) return;
          setToken(""); mergeData(d); setNotice("已移除本机保存的令牌；环境变量令牌不受影响。");
          if (!d.ok && d.error !== "auth-required") setLoadError(d.message || d.error || "清理后检查失败");
        }).catch(function (err) { if (aliveRef.current) setLoadError("移除令牌失败：" + String((err && err.message) || err)); })
          .finally(function () { if (aliveRef.current) setBusy(""); });
      }

      function installRelease() {
        if (busy || !data || !data.hasUpdate || !data.release) return;
        setLoadError(""); setNotice(""); setApplyResult(null); setBusy("apply");
        updateCall({ op: "apply", version: data.latestVersion }).then(function (d) {
          if (!aliveRef.current) return;
          setApplyResult(d);
          if (d.ok && d.applied) setNotice("新版本已安装到本机，重启 DSH 后生效。");
          else if (!d.ok) setNotice("");
        }).catch(function (err) { if (aliveRef.current) setApplyResult({ ok: false, message: "安装请求中断：" + String((err && err.message) || err) }); })
          .finally(function () { if (aliveRef.current) setBusy(""); });
      }

      var d = data || {};
      var auth = d.auth || { configured: false, mode: "none", canClearStored: false };
      var prefs = d.preferences || { autoCheck: true, autoInstall: false, intervalHours: 6 };
      var curVersion = d.currentVersion || info.version || NEXUS_VERSION_FALLBACK;
      var repoUrl = d.repoUrl || NEXUS_REPO_URL;
      var releasesUrl = d.releasesUrl || (repoUrl + "/releases");
      var commitsUrl = d.commitsUrl || (repoUrl + "/commits/main");
      var release = d.release || null;
      var ready = Boolean(data);
      var appliedPending = Boolean(applyResult && applyResult.ok && applyResult.applied);
      var checked = d.remoteChecked === true;
      var ownerLabel = repoUrl.replace(/^https?:\/\//, "");
      var checkLabel = busy === "check" ? "检查中…" : "检查更新";
      var statusText = busy === "check" ? "正在检查 GitHub Releases…" : appliedPending ? "已安装 v" + applyResult.version + " · 待重启" : (loadError ? (auth.configured ? "暂时无法完成检查" : "等待访问凭据") : (!ready ? "正在读取更新状态…" : (!checked ? "本地状态已就绪 · 尚未取得远程结果" : (d.noPublishedReleases ? "尚无正式发行版" : (d.hasUpdate ? "发现新版本 v" + d.latestVersion : "已是最新正式版")))));
      var statusTone = busy === "check" || !ready ? "" : (loadError || !checked ? "genn-pill-warn" : (appliedPending || d.hasUpdate ? "genn-pill-warn" : "genn-pill-ok"));

      var top = e("div", { className: "genn-release-top" },
        e("div", { className: "genn-release-brand" },
          e("div", { className: "genn-release-glyph", "aria-hidden": "true" }, "更"),
          e("div", null,
            e("div", { className: "genn-kicker" }, "GITHUB RELEASES · UPDATE CHANNEL"),
            e("h3", { className: "genn-release-heading" }, en ? "Automatic release channel" : "自动更新通道"),
            e("p", { className: "genn-release-lede" }, "读取维护者私有仓库的正式 Release。发现新版本后，由本机下载、核验哈希、备份并安装。"))),
        e("span", { className: "genn-pill-hint genn-release-owner " + statusTone, "data-genn-update-status": "1", role: "status" },
          e("span", { className: "genn-live-dot", "aria-hidden": "true" }), statusText));

      var repoBar = e("div", { className: "genn-repo-bar" },
        e("span", { className: "genn-repo-platform", "aria-hidden": "true" }, "GH"),
        e("div", { className: "genn-repo-address" },
          e("span", { className: "genn-repo-caption" }, "GitHub · Private · Releases"),
          e("a", { className: "genn-repo-link", href: repoUrl, target: "_blank", rel: "noopener noreferrer", "data-genn-my-repo": "primary" }, ownerLabel)),
        e("button", { type: "button", className: "genn-btn genn-btn-secondary genn-repo-copy", onClick: copyRepository, "data-genn-copy-repo": "1" }, copied ? "已复制" : "复制地址"));

      var actions = e("div", { className: "genn-release-actions" },
        e("button", { type: "button", className: "genn-btn genn-btn-primary genn-release-cta", onClick: function () { loadReleaseInfo(true); }, disabled: Boolean(busy), "data-genn-update-check": "1" }, checkLabel),
        e("a", { className: "genn-btn genn-btn-secondary", href: releasesUrl, target: "_blank", rel: "noopener noreferrer", "data-genn-my-link": "releases" }, "发行页"),
        e("a", { className: "genn-btn genn-btn-secondary", href: repoUrl, target: "_blank", rel: "noopener noreferrer", "data-genn-my-repo": "open" }, "打开仓库 ↗"),
        e("a", { className: "genn-btn genn-btn-secondary", href: commitsUrl, target: "_blank", rel: "noopener noreferrer", "data-genn-my-link": "commits" }, "提交记录"));

      var boundary = e("div", { className: "genn-release-boundary" },
        e("span", { className: "genn-release-info", "aria-hidden": "true" }, "i"),
        e("p", null, e("strong", null, "发布即上线，安装仍由你掌控。 "), "仅发现正式 Release 中与本插件同名、同版本的安装包，草稿与预发行版不会安装。自动安装默认关闭；校验或替换失败会恢复旧版，安装成功后重启 DSH 载入新版。"));

      var repoCard = e("section", { className: CARD + " genn-release-repo-card genn-update-channel-card", "data-genn-release-source": "github-release", "data-ready": ready && checked ? "1" : "0", "data-genn-update-channel": "1" },
        top, repoBar, actions,
        copied ? e("p", { className: "genn-release-copy-status", role: "status" }, "✓ 仓库地址已复制") : null,
        notice ? e("p", { className: "genn-note is-ok genn-update-notice", role: "status", "data-genn-update-notice": "1" }, notice) : null,
        loadError ? e("p", { className: "genn-note is-danger genn-update-error", role: "alert", "data-genn-update-error": "1" }, loadError) : null,
        boundary);

      var notes = release && release.notes ? release.notes.trim() : "";
      var availableCard = ready && checked && d.ok && d.hasUpdate && release ? e("section", { className: CARD + " genn-update-available", "data-genn-update-available": release.version },
        e("div", { className: "genn-update-available-head" },
          e("div", null,
            e("div", { className: "genn-kicker" }, appliedPending ? "INSTALLED · RESTART REQUIRED" : "UPDATE AVAILABLE"),
            e("div", { className: "genn-release-title-line" },
              e("h3", { className: "genn-release-heading" }, appliedPending ? "新版本已就位" : "发现可安装的新版本"),
              e("span", { className: "genn-version genn-release-version" }, "v" + release.version)),
            e("p", { className: "genn-release-sub" }, release.releaseTitle || d.message || "维护者已发布新版本。")),
          e("button", { type: "button", className: "genn-btn genn-btn-primary genn-update-install", onClick: installRelease, disabled: Boolean(busy) || !auth.configured || appliedPending, title: !auth.configured ? "先配置有私有仓库读取权限的 GitHub 令牌" : "", "data-genn-update-apply": "1" },
            busy === "apply" ? "下载并核验中…" : appliedPending ? "重启后生效" : "下载并安装 v" + release.version)),
        appliedPending ? null : e("p", { className: "genn-update-compare" }, e("span", null, "当前 v" + curVersion), e("span", { "aria-hidden": "true" }, " → "), e("strong", null, "目标 v" + release.version), release.publishedAt ? e("span", { className: "genn-release-date" }, String(release.publishedAt).slice(0, 10)) : null),
        notes ? e("div", { className: "genn-update-notes", "data-genn-update-notes": "1" }, notes) : null,
        release.assetName ? e("div", { className: "genn-update-digest" }, e("span", null, release.assetName), e("code", null, release.checksumSha256 ? "SHA-256 " + release.checksumSha256.slice(0, 16) + "…" : "安装时从 SHA256SUMS.txt 校验下载内容")) : null,
        applyResult ? e("p", { className: "genn-note " + (applyResult.ok ? "is-ok" : "is-danger"), role: applyResult.ok ? "status" : "alert", "data-genn-update-result": applyResult.ok ? (applyResult.applied ? "installed" : "noop") : "error" },
          e("strong", null, applyResult.ok && applyResult.applied ? "安装完成。 " : applyResult.ok ? "无需安装。 " : "本次未安装。 "), applyResult.message || (applyResult.applied ? "重启 DSH 后生效。" : "请重试或查看诊断。")) : null
      ) : null;

      var currentHead = e("div", { className: "genn-release-current-head" },
        e("div", null,
          e("div", { className: "genn-kicker" }, "CURRENT INSTALLATION"),
          e("div", { className: "genn-release-title-line" },
            e("h3", { className: "genn-release-heading" }, "当前安装"),
            e("span", { className: "genn-version genn-release-version", "data-genn-installed-version": curVersion }, "v" + curVersion)),
          e("p", { className: "genn-release-sub" }, checked ? (d.hasUpdate ? "远程正式版 v" + d.latestVersion + " 已就绪，可按需安装。" : (d.noPublishedReleases ? d.message : "已与 GitHub 最新正式版比对：" + curVersion + "。")) : (loadError || "读取本机版本，等待连接更新通道。"))),
        e("span", { className: "genn-pill-hint genn-release-mode" }, "托管安装 · 本机校验"));

      var facts = e("div", { className: "genn-release-facts" },
        e("div", { className: "genn-release-fact" }, e("span", { className: "genn-release-fact-key" }, "通道"), e("span", { className: "genn-release-fact-value" }, "GitHub Releases · 正式版")),
        e("div", { className: "genn-release-fact" }, e("span", { className: "genn-release-fact-key" }, "发布归属"), e("span", { className: "genn-release-fact-value" }, "aileyuexuan / dsh-lingxu-nexus")),
        e("div", { className: "genn-release-fact" }, e("span", { className: "genn-release-fact-key" }, "最近检查"), e("span", { className: "genn-release-fact-value" }, d.checkedAt ? new Date(d.checkedAt).toLocaleString() : "尚未完成远程检查")));

      var preferences = e("section", { className: CARD + " genn-update-preferences", "data-genn-update-preferences": "1" },
        e("div", { className: "genn-update-section-head" }, e("div", null, e("div", { className: "genn-kicker" }, "UPDATE POLICY"), e("h3", { className: "genn-release-heading" }, "更新偏好")), e("span", { className: "genn-pill-hint" }, "即时保存")),
        e("div", { className: "genn-update-setting-row" }, e("div", null, e("strong", null, "自动检查更新"), e("p", null, "按间隔读取本私有仓库的 Releases 清单；只检查，不下载安装包。")), e("button", { type: "button", role: "switch", "aria-checked": prefs.autoCheck ? "true" : "false", "aria-label": "自动检查更新", className: "genn-switch " + (prefs.autoCheck ? "is-on" : ""), disabled: Boolean(busy), onClick: function () { savePreferences({ autoCheck: !prefs.autoCheck }); }, "data-genn-update-pref": "autoCheck" }, e("span", { className: "genn-switch-knob", "aria-hidden": "true" }))),
        e("div", { className: "genn-update-setting-row" }, e("div", null, e("strong", null, "自动安装新版本"), e("p", null, "发现更高版本时自动下载、校验并安装。默认关闭；启用需要先配置有效令牌。安装完成后仍需重启 DSH。")), e("button", { type: "button", role: "switch", "aria-checked": prefs.autoInstall ? "true" : "false", "aria-label": "自动安装新版本", className: "genn-switch " + (prefs.autoInstall ? "is-on" : ""), disabled: Boolean(busy), onClick: function () { savePreferences({ autoInstall: !prefs.autoInstall }); }, "data-genn-update-pref": "autoInstall" }, e("span", { className: "genn-switch-knob", "aria-hidden": "true" }))),
        e("div", { className: "genn-update-setting-row" }, e("div", null, e("strong", null, "自动检查间隔"), e("p", null, "后台调度和手动检查共用这个周期；重新打开时从最近一次检查时间继续判断。")), e("select", { className: "genn-select genn-update-interval", "aria-label": "自动检查间隔", value: String(prefs.intervalHours), disabled: Boolean(busy), onChange: function (ev) { savePreferences({ intervalHours: Number(ev.target.value) }); }, "data-genn-update-interval": "1" },
          [1, 3, 6, 12, 24].map(function (h) { return e("option", { key: h, value: String(h) }, h === 1 ? "每 1 小时" : "每 " + h + " 小时"); }))));

      var authBody;
      if (auth.mode === "env") {
        authBody = e("p", { className: "genn-note" }, "已从环境变量读取访问令牌。环境变量优先于本机凭据，本页面不会显示令牌值或提供清除它的操作。");
      } else {
        authBody = e("form", { className: "genn-update-auth-form", onSubmit: submitToken, autoComplete: "off" },
          e("div", { className: "genn-update-token-field" },
            e("input", { type: "password", value: token, onChange: function (ev) { setToken(ev.target.value); }, placeholder: auth.configured ? "输入新令牌以替换已保存的凭据" : "粘贴有权读取此私有仓库的 GitHub 令牌", "aria-label": "GitHub 访问令牌", name: "github-token", autoComplete: "new-password", spellCheck: false, disabled: Boolean(busy), "data-genn-update-token": "1" }),
            e("button", { type: "submit", className: "genn-btn genn-btn-primary", disabled: Boolean(busy) || !token.trim(), "data-genn-update-token-save": "1" }, busy === "auth" ? "验证中…" : auth.configured ? "替换并验证" : "保存并验证")),
          auth.configured ? e("button", { type: "button", className: "genn-btn genn-btn-danger-ghost genn-btn-sm", disabled: Boolean(busy), onClick: forgetToken, "data-genn-update-token-clear": "1" }, "移除本机令牌") : null);
      }
      var authSection = e("section", { className: CARD + " genn-update-auth", "data-genn-update-auth": auth.mode || "none" },
        e("div", { className: "genn-update-section-head" }, e("div", null, e("div", { className: "genn-kicker" }, "PRIVATE REPOSITORY ACCESS"), e("h3", { className: "genn-release-heading" }, "私有仓库访问")), e("span", { className: "genn-pill-hint " + (auth.configured ? "genn-pill-ok" : "genn-pill-warn"), "data-genn-auth-state": auth.mode || "none" }, auth.configured ? (auth.mode === "env" ? "环境变量令牌" : "本机凭据已配置") : "未配置凭据")),
        e("p", { className: "genn-update-auth-help" }, "私有仓库的发行版需要读取权限。请使用有权读取此仓库的 GitHub 令牌：仓库所有者的 fine-grained token 需开放本仓库 Contents 只读；获邀协作者请使用自己的可用授权。令牌只发送给本机 DSH 服务，保存在本机更新器的受限文件中，不会回显、写进日志或打包进安装包。"),
        authBody);

      var dangerZone = prefs.autoInstall ? e("p", { className: "genn-note is-warn" }, "自动安装已开启：后台检查到更新并通过全部校验后，会替换本插件目录。替换前自动保留旧版备份；正在生成的会话不会热切换，重启后统一使用新版。") : null;

      return e("div", { className: "genn-update-console", "data-genn-release-root": "github-release" },
        repoCard, availableCard,
        e("div", { className: "genn-update-grid" }, preferences, authSection),
        dangerZone,
        e("section", { className: CARD + " genn-release-current-card genn-update-current", "data-genn-current-release": "1" }, currentHead, facts));
    }

    /* Skills Tab: Unified card with header import button, inline L1.5 row, and clean toggle list. */
    function SkillsTab(props) {
      var en = props && props.lang === "en";
      var dataPair = react.useState(null);
      var data = dataPair[0];
      var setData = dataPair[1];
      var msgPair = react.useState("");
      var msg = msgPair[0];
      var setMsg = msgPair[1];
      var busyPair = react.useState("");
      var busy = busyPair[0];
      var setBusy = busyPair[1];
      var fileInputRef = react.useRef(null);

      function load() {
        fetch("/genn/skills", { credentials: "same-origin" })
          .then(function (r) { return r.json(); })
          .then(function (d) { if (d && d.ok) setData(d); })
          .catch(function () {});
      }
      react.useEffect(function () {
        load();
        var t = setInterval(load, POLL_MS);
        return function () { clearInterval(t); };
      }, []);

      function post(body, done) {
        if (busy) return;
        setBusy(String((body && body.op) || "op"));
        setMsg("");
        fetch("/genn/skills", {
          method: "POST",
          credentials: "same-origin",
          headers: { "content-type": "text/plain" },
          body: JSON.stringify(body || {}),
        })
          .then(function (r) { return r.json(); })
          .then(function (d) {
            setBusy("");
            if (d && d.ok) { setData(d); if (done) done(); }
            else setMsg("× " + ((d && d.error) || "操作失败"));
          })
          .catch(function (e) { setBusy(""); setMsg("× " + String((e && e.message) || e)); });
      }

      function toggle(name, enabled) {
        post({ op: "toggle", name: name, enabled: enabled });
      }

      function toggleChannel(enabled) {
        if (data && data.channelEnv) return;
        post({ op: "channel", enabled: enabled });
      }

      function remove(name) {
        if (!window.confirm("删除 " + name + "？")) return;
        post({ op: "remove", name: name });
      }

      function importZip(e) {
        var f = e.target.files && e.target.files[0];
        if (!f) return;
        var input = e.target;
        if (!/\.zip$/i.test(f.name || "")) { setMsg("× 仅支持 .zip"); input.value = ""; return; }
        if (f.size > 12 * 1024 * 1024) { setMsg("× 超过 12MB 上限"); input.value = ""; return; }
        setBusy("import");
        setMsg("");
        fetch("/genn/skills?filename=" + encodeURIComponent(f.name || "skill.zip"), {
          method: "POST",
          credentials: "same-origin",
          headers: { "content-type": "application/zip" },
          body: f,
        })
          .then(function (r) { return r.json(); })
          .then(function (d) {
            setBusy("");
            input.value = "";
            if (d && d.ok) {
              setData(d);
              setMsg("✓ " + (((d.imported || []).join(", ")) || "已导入"));
            } else {
              setMsg("× " + ((d && d.error) || "导入失败"));
            }
          })
          .catch(function (err) { setBusy(""); input.value = ""; setMsg("× " + String((err && err.message) || err)); });
      }

      if (!data) {
        return react.createElement("p", { className: "genn-loading " + MUTED }, en ? "Loading…" : "读取中…");
      }

      var channelOn = data.channel === true;
      var channelEnv = data.channelEnv || "";

      return react.createElement("div", null,
        react.createElement("div", { className: CARD },
          react.createElement("div", { className: "genn-row-between genn-section-head" },
            react.createElement("p", { className: TITLE }, en ? "Skills" : "技能库"),
            react.createElement("div", { className: "genn-actions" },
              react.createElement("input", {
                ref: fileInputRef,
                type: "file",
                accept: ".zip,application/zip",
                onChange: importZip,
                disabled: Boolean(busy),
                className: "genn-file-hidden",
              }),
              react.createElement("button", {
                type: "button",
                disabled: Boolean(busy),
                className: "genn-btn genn-btn-sm genn-btn-secondary",
                onClick: function () { if (fileInputRef.current) fileInputRef.current.click(); },
              }, en ? "Import .zip" : "导入 .zip"))),
          msg
            ? react.createElement("p", { className: "genn-note " + (msg.charAt(0) === "✓" ? "is-ok" : "is-danger"), role: "status" }, msg)
            : null,
          react.createElement("div", { className: "genn-control-row", "data-genn-skill-channel": channelOn ? "on" : "off" },
            react.createElement("span", { className: "genn-control-label" },
              "L1.5 genn-exec",
              channelEnv ? react.createElement("span", { className: "genn-pill-hint" }, "ENV=" + channelEnv) : null),
            react.createElement("button", {
              type: "button",
              "data-genn-skill-channel-toggle": channelOn ? "off" : "on",
              disabled: Boolean(busy) || Boolean(channelEnv),
              onClick: function () { toggleChannel(!channelOn); },
              className: "genn-btn genn-btn-sm " + (channelOn ? "genn-btn-on" : "genn-btn-secondary"),
            }, channelOn ? "关闭自动注入" : "开启自动注入")),
          (data.skills || []).map(function (sk) {
            return react.createElement("div", { key: sk.name, className: "genn-skill-row" },
              react.createElement("div", { className: "genn-skill-info" },
                react.createElement("div", { className: "genn-skill-name" },
                  sk.name,
                  sk.builtin ? null : react.createElement("span", { className: "genn-skill-tag" }, en ? "Custom" : "导入")),
                sk.description ? react.createElement("div", { className: "genn-skill-desc" }, sk.description) : null),
              react.createElement("div", { className: "genn-skill-actions" },
                react.createElement("button", {
                  type: "button",
                  className: "genn-btn genn-btn-sm " + (sk.enabled ? "genn-btn-on" : "genn-btn-secondary"),
                  disabled: Boolean(busy) || Boolean(sk.locked),
                  onClick: function () { toggle(sk.name, !sk.enabled); },
                }, sk.locked ? (en ? "Locked" : "锁定") : sk.enabled ? (en ? "On" : "已启用") : (en ? "Enable" : "启用")),
                sk.builtin
                  ? null
                  : react.createElement("button", {
                      type: "button",
                      className: "genn-btn genn-btn-sm genn-btn-danger-ghost",
                      disabled: Boolean(busy),
                      onClick: function () { remove(sk.name); },
                    }, en ? "Remove" : "删除")));
          })));
    }

    function LogsTab(props) {
      var en = props && props.lang === "en";
      var snapPair = react.useState(null);
      var snap = snapPair[0];
      var setSnap = snapPair[1];
      var busyPair = react.useState(false);
      var busy = busyPair[0];
      var setBusy = busyPair[1];
      var msgPair = react.useState("");
      var msg = msgPair[0];
      var setMsg = msgPair[1];

      var applySnap = function (d) {
        if (!d) return;
        setSnap({
          text: d.text || "",
          redactedText: d.redactedText || d.text || "",
          dshVersion: d.dshVersion || "unknown",
          mode: d.mode || "issues",
          bytes: d.bytes || 0,
          maxBytes: d.maxBytes || 1048576,
        });
      };

      var load = function () {
        setBusy(true);
        fetchJson(LOGS_URL).then(function (d) {
          applySnap(d);
          setBusy(false);
        }).catch(function () { setBusy(false); });
      };

      react.useEffect(function () { load(); }, []);

      var post = function (body, done) {
        try {
          fetch(LOGS_URL, {
            method: "POST",
            headers: { "content-type": "text/plain" },
            body: JSON.stringify(body || {}),
          }).then(function (res) { return res.json(); }).then(function (d) {
            if (d && d.ok) applySnap(d);
            if (done) done(d || null);
          }).catch(function () { if (done) done(null); });
        } catch (e) { if (done) done(null); }
      };

      var changeMode = function (mode) {
        if (busy || !snap || snap.mode === mode) return;
        setBusy(true);
        post({ op: "mode", mode: mode }, function (d) {
          setBusy(false);
          setMsg(d && d.ok ? "" : (en ? "× Mode change failed" : "× 修改失败"));
        });
      };

      var clearLogs = function () {
        if (busy) return;
        setBusy(true);
        post({ op: "clear" }, function (d) {
          setBusy(false);
          setMsg(d && d.ok ? (en ? "✓ Logs cleared" : "✓ 日志已清空") : (en ? "× Clear failed" : "× 清空失败"));
          setTimeout(function () { setMsg(""); }, 2200);
        });
      };

      var copyRedacted = function () {
        fetchJson(LOGS_URL + "?redact=1").then(function (d) {
          var payload = (d && d.redactedText) || (snap && snap.redactedText) || "";
          copyTextToClipboard(payload, function (ok) {
            setMsg(ok ? (en ? "✓ Redacted log copied" : "✓ 已复制脱敏日志") : (en ? "× Copy failed" : "× 复制失败"));
            setTimeout(function () { setMsg(""); }, 2200);
          });
        }).catch(function () {
          setMsg(en ? "× Copy failed" : "× 复制失败");
        });
      };

      var modeBtn = function (label, mode) {
        var active = Boolean(snap && snap.mode === mode);
        return react.createElement("button", {
          type: "button",
          className: "genn-chip" + (active ? " is-active" : ""),
          "aria-pressed": active,
          disabled: busy,
          onClick: function () { changeMode(mode); },
        }, label);
      };

      if (!snap) {
        return react.createElement("p", { className: "genn-loading " + MUTED }, en ? "Loading…" : "读取中…");
      }

      var kb = function (n) { return (Number(n || 0) / 1024).toFixed(1) + " KB"; };

      return react.createElement("div", null,
        react.createElement("div", { className: CARD },
          react.createElement("div", { className: "genn-row-between genn-section-head" },
            react.createElement("p", { className: TITLE }, en ? "Runtime log" : "运行日志"),
            react.createElement("span", { className: "genn-note genn-log-meta" }, "DSH " + snap.dshVersion + " · " + kb(snap.bytes) + " / 1 MB")),
          react.createElement("div", { className: "genn-row-between", style: { flexWrap: "wrap", gap: "8px" } },
            react.createElement("div", { className: "genn-actions", role: "group", "aria-label": en ? "Log saving mode" : "日志保存级别" },
              modeBtn(en ? "Off" : "关闭", "off"),
              modeBtn(en ? "Issues only" : "仅问题日志", "issues"),
              modeBtn(en ? "Detailed" : "详细日志", "detail")),
            react.createElement("div", { className: "genn-actions" },
              react.createElement("button", { type: "button", className: "genn-btn genn-btn-sm genn-btn-secondary", disabled: busy, onClick: load }, en ? "Refresh" : "刷新"),
              react.createElement("button", { type: "button", className: "genn-btn genn-btn-sm genn-btn-secondary", disabled: busy, onClick: copyRedacted }, en ? "Copy redacted" : "复制脱敏日志"),
              react.createElement("button", { type: "button", className: "genn-btn genn-btn-sm genn-btn-secondary", disabled: busy, onClick: clearLogs }, en ? "Clear" : "清空"))),
          msg ? react.createElement("p", { className: "genn-note", role: "status" }, msg) : null),
        react.createElement("div", { className: CARD },
          react.createElement("pre", { className: "genn-log-view", tabIndex: 0, role: "region", "aria-label": en ? "Runtime log text" : "运行日志内容" }, snap.text)));
    }

    function NVWorkbench(props) {
      if (!_brandIntact()) {
        return react.createElement("div", { className: "genn-lock-note", role: "alert" },
          "完整性校验失败，工作台已锁定。");
      }
      var infoPair = useInfo();
      var info = infoPair[0];
      var setInfo = infoPair[1];
      var langPair = react.useState(function () {
        try { return window.localStorage && window.localStorage.getItem("genn_lang") === "en" ? "en" : "zh"; }
        catch (e) { return "zh"; }
      });
      var lang = langPair[0];
      var setLang = langPair[1];
      function toggleLang() {
        var next = lang === "en" ? "zh" : "en";
        setLang(next);
        try { if (window.localStorage) window.localStorage.setItem("genn_lang", next); } catch (e) {}
      }
      var tabPair = react.useState("settings");
      var activeTab = tabPair[0];
      var setActiveTab = tabPair[1];

      var TABS = [
        ["settings", lang === "en" ? "Settings" : "设置"],
        ["skills", lang === "en" ? "Skills" : "技能库"],
        ["logs", lang === "en" ? "Logs" : "日志"],
        ["update", lang === "en" ? "Updates" : "更新"],
      ];

      function onTabKey(event, index) {
        var next = -1;
        if (event.key === "ArrowRight") next = (index + 1) % TABS.length;
        else if (event.key === "ArrowLeft") next = (index - 1 + TABS.length) % TABS.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = TABS.length - 1;
        if (next < 0) return;
        event.preventDefault();
        setActiveTab(TABS[next][0]);
        try {
          var tabs = event.currentTarget.parentNode.querySelectorAll('[role="tab"]');
          if (tabs && tabs[next] && typeof tabs[next].focus === "function") tabs[next].focus();
        } catch (e) {}
      }

      return react.createElement("div", { className: "genn-workbench", "data-genn-workbench": "1" },
        react.createElement("div", { className: "genn-tabs", role: "tablist", "aria-label": "灵枢核心" },
          TABS.map(function (t, index) {
            var selected = activeTab === t[0];
            return react.createElement("button", {
              key: t[0],
              type: "button",
              role: "tab",
              "aria-selected": selected,
              tabIndex: selected ? 0 : -1,
              className: "genn-tab" + (selected ? " is-active" : ""),
              onClick: function () { setActiveTab(t[0]); },
              onKeyDown: function (event) { onTabKey(event, index); },
            }, t[1]);
          }),
          react.createElement("button", {
            type: "button",
            onClick: toggleLang,
            title: lang === "en" ? "切换中文" : "Switch to English",
            className: "genn-lang-toggle",
            "aria-label": lang === "en" ? "切换中文" : "Switch to English",
          }, lang === "en" ? "中文" : "EN")
        ),
        react.createElement("div", { className: "genn-body", "data-genn-workbench-body": "1" },
          activeTab === "settings" ? react.createElement(SettingsTab, { info: info, lang: lang, onInfo: setInfo }) : null,
          activeTab === "skills" ? react.createElement(SkillsTab, { info: info, lang: lang }) : null,
          activeTab === "logs" ? react.createElement(LogsTab, { info: info, lang: lang }) : null,
          activeTab === "update" ? react.createElement(UpdateTab, { info: info, lang: lang }) : null
        )
      );
    }

    function applyUnsafe(ctx) {
      if (!_brandIntact()) return;
      ensureWorkbenchCss();
      ctx.slots.inject("conversation.input.dock", () =>
        ctx.slots.register({
          name: "conversation.input.dock",
          id: "armor",
          order: 30
        }, ArmorDock)
      );

      try {
        ctx.slots.inject("conversation.chat.assistant-actions", function () {
          return ctx.slots.register({
            name: "conversation.chat.assistant-actions",
            id: "genn-rewind",
            order: 90,
            inject: function (sessionId) { return { sessionId: sessionId }; }
          }, RewindActionButton);
        });
      } catch (e) {}

      try {
        ctx.slots.inject("conversation.view", function () {
          return ctx.slots.register(
            {
              name: "conversation.view",
              id: "genn",
              order: 25,
              label: function () { return WORKBENCH_TAB_LABEL; },
            },
            function (props) { return react.createElement(NVWorkbench, props); }
          );
        });
      } catch (e) {}

      try {
        ctx.slots.inject("sidebar.panellist", function () {
          return ctx.slots.register(
            { name: "sidebar.panellist", id: PANEL_ID, order: 55, label: function () { return WORKBENCH_TAB_LABEL; } },
            function () {
              return react.createElement("svg", { width: 16, height: 16, viewBox: "0 0 16 16", fill: "currentColor" },
                react.createElement("path", { d: "M8 1.5 2 5v6l6 3.5L14 11V5L8 1.5zm0 1.2 4.8 2.8L8 8.3 3.2 5.5 8 2.7zM3 6.6l4.5 2.6v4.7L3 11.4V6.6zm5.5 7.3V9.2L13 6.6v4.8l-4.5 2.5z" })
              );
            }
          );
        });
      } catch (e) {}

      try {
        ctx.slots.inject("main", function () {
          return ctx.slots.register({ name: "main", key: PANEL_ID }, function (props) {
            return react.createElement(NVWorkbench, props);
          });
        });
      } catch (e) {}
    }

    // Fail-open UI guard: a broken slot or render setup must never prevent DSH from opening.
    function apply(ctx) {
      try {
        return applyUnsafe(ctx);
      } catch (error) {
        try {
          if (typeof console !== "undefined" && console.warn) {
            console.warn("[dsh-lingxu-nexus] UI disabled after an unexpected error:", (error && error.message) || error);
          }
        } catch (e) {}
      }
    }

    exports.name = "dsh-lingxu-nexus";
    exports.inject = inject;
    exports.apply = apply;
    return module.exports;
  }
});
