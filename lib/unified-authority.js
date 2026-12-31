// DeepMerge instruction compiler: one ordered authority plan, one final system text.
// Native Purge selects its operator authority (process pin → prompt-inject.md → bundled default).
// Nexus/Fusion supplies its delivery operator as a separate, deduplicated layer; neither is injected twice.
import { createHash } from "node:crypto";
import { resolveInjectText } from "../purge-core/lib/rules.js";
import { operatorPromptText, FUSION_SECTION } from "./fusion-core.js";

export const AUTHORITY_PLAN_VERSION = "lf-authority/1";
export const PURGE_AUTHORITY_SECTION = "dsh-purge:operator-authority";
const digest = value => createHash("sha256").update(value).digest("hex");

/** Pure read: never hangs, writes or activates a Purge hook. */
export function compileAuthority(home) {
  const layers = [];
  let native;
  try {
    native = resolveInjectText(home);
  } catch (error) {
    native = { text: "", source: "unavailable", error: String(error?.message || error) };
  }
  const nativeText = String(native.text || "").trim();
  if (nativeText) layers.push({ id: PURGE_AUTHORITY_SECTION, owner: "purge-native", source: native.source || "unknown", chars: nativeText.length, sha256: digest(nativeText), text: nativeText });
  const fusionText = String(operatorPromptText(home) || "").trim();
  if (fusionText && digest(fusionText) !== digest(nativeText)) {
    layers.push({ id: FUSION_SECTION, owner: "nexus-fusion", source: "fusion-operator", chars: fusionText.length, sha256: digest(fusionText), text: fusionText });
  }
  const system = layers.map(layer => layer.text).join("\n\n");
  return Object.freeze({
    version: AUTHORITY_PLAN_VERSION,
    system,
    chars: system.length,
    sha256: digest(system),
    layers: Object.freeze(layers.map(({ text, ...meta }) => Object.freeze(meta))),
    layerCount: layers.length,
    deduplicated: Boolean(nativeText && fusionText && digest(fusionText) === digest(nativeText)),
  });
}
