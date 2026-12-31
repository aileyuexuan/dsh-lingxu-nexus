// Backward-compatible entry point for callers of the former upstream updater.
// Fusion maintains its own updater in nexus-release.js; never point at an absent upstream file.
export * from "./nexus-release.js";
