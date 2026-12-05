/**
 * The 3D growth view as one self-contained HTML page (plan 008).
 *
 * three.js loads from jsDelivr, pinned to an exact version, through an
 * import map with Subresource Integrity hashes: a browser that supports
 * import map integrity refuses a file that doesn't match. A Content Security
 * Policy allows only these inline scripts (by hash) and that one CDN.
 *
 * To move to another three.js version, change THREE_VERSION and recompute
 * both hashes:
 *   curl -s <url> | openssl dgst -sha384 -binary | openssl base64 -A
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import type { Scene } from "../../sim/scene.ts";

export const THREE_VERSION = "0.170.0";
const CDN = `https://cdn.jsdelivr.net/npm/three@${THREE_VERSION}`;
export const THREE_URL = `${CDN}/build/three.module.js`;
export const ORBIT_CONTROLS_URL = `${CDN}/examples/jsm/controls/OrbitControls.js`;
/** sha384 of each file at THREE_VERSION, computed 2026-12-03. */
export const INTEGRITY: Readonly<Record<string, string>> = {
  [THREE_URL]: "sha384-GY5FqjttLCFRt/McQbyaVdCk2O1IQtOeX8Py6NfD89BIAsIyJFRl4UgSXrk2vXAk",
  [ORBIT_CONTROLS_URL]: "sha384-aJoe4qqS/DgF2jh9njAuvA6QIveJYoCuYOfYjdFY8P3eawzmc9bEQ40jq2TvOyuP",
};

export const BANNER =
  "A sketch from a teaching model. Shapes are simple, sized from typical height and spread. Not a forecast. See learn/08-modeling.md.";

const VIEWER_JS = readFileSync(new URL("./viewer.js", import.meta.url), "utf8");

/** Escape text for HTML element content and attribute values. */
function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** JSON that can sit inside a <script> block: no `<`, so nothing can close the tag. */
export function scriptSafeJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function cspHash(script: string): string {
  return `'sha256-${createHash("sha256").update(script, "utf8").digest("base64")}'`;
}

/** Shown if the module never starts, e.g. offline or a failed integrity check. */
const FALLBACK_JS = `setTimeout(function () {
  if (!window.__forestViewerStarted) {
    document.getElementById("load-error").hidden = false;
  }
}, 8000);`;

export function renderViewHtml(scene: Scene): string {
  if (/<\/script/i.test(VIEWER_JS)) throw new Error("viewer.js must not contain a closing script tag");

  const importMap = JSON.stringify({
    imports: { three: THREE_URL, "three/addons/": `${CDN}/examples/jsm/` },
    integrity: INTEGRITY,
  });
  const csp = [
    "default-src 'none'",
    `script-src ${[importMap, VIEWER_JS, FALLBACK_JS].map(cspHash).join(" ")} https://cdn.jsdelivr.net`,
    "style-src 'unsafe-inline'",
    "img-src data: blob:",
  ].join("; ");
  const title = escapeHtml(scene.siteName);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${escapeHtml(csp)}">
<title>${title}: 3D growth view</title>
<style>
  :root { --ink: #1d2b1f; --paper: #f6f3ea; --line: #c9c2ae; --accent: #3f6b3a; }
  * { box-sizing: border-box; }
  html, body { margin: 0; height: 100%; }
  body { font: 14px/1.4 Georgia, serif; color: var(--ink); background: var(--paper); display: grid; grid-template-rows: auto 1fr auto; }
  header { padding: 8px 16px; border-bottom: 1px solid var(--line); }
  header h1 { font-size: 16px; margin: 0; }
  .banner { margin: 4px 0 0; font-size: 13px; color: #5a4a2a; }
  main { display: grid; grid-template-columns: 1fr 280px; min-height: 0; }
  #view { position: relative; min-height: 300px; }
  #view canvas { display: block; }
  aside { border-left: 1px solid var(--line); padding: 8px 12px; overflow: auto; }
  aside h2 { font-size: 13px; text-transform: uppercase; letter-spacing: .05em; margin: 12px 0 4px; }
  aside ul { margin: 0; padding-left: 18px; }
  #legend { list-style: none; padding: 0; }
  .swatch { display: inline-block; width: 12px; height: 12px; margin-right: 6px; border-radius: 2px; vertical-align: -1px; }
  dl { display: grid; grid-template-columns: auto 1fr; gap: 2px 8px; margin: 0; }
  dt { color: #6a6a5a; }
  dd { margin: 0; }
  footer { display: flex; gap: 12px; align-items: center; padding: 8px 16px; border-top: 1px solid var(--line); }
  footer input[type=range] { flex: 1; }
  button { font: inherit; padding: 4px 14px; border: 1px solid var(--accent); background: #fff; color: var(--accent); border-radius: 4px; cursor: pointer; }
  #year-label { min-width: 64px; font-weight: bold; }
  #compass { position: absolute; top: 12px; left: 12px; width: 48px; height: 48px; border-radius: 50%; background: rgba(255,255,255,.85); border: 1px solid var(--line); pointer-events: none; }
  #compass-needle { position: absolute; inset: 0; transform-origin: 50% 50%; }
  #load-error { position: absolute; inset: 16px; padding: 16px; background: #fff; border: 1px solid #c23b3b; }
  .key { font-size: 12px; color: #5a5a4a; }
  @media (max-width: 700px) { main { grid-template-columns: 1fr; } aside { border-left: 0; border-top: 1px solid var(--line); max-height: 40vh; } }
</style>
<script type="importmap">${importMap}</script>
</head>
<body>
<header>
  <h1>${title}</h1>
  <p class="banner">${escapeHtml(BANNER)}</p>
</header>
<main>
  <div id="view">
    <div id="compass" aria-label="compass"><svg id="compass-needle" viewBox="0 0 48 48" aria-hidden="true"><polygon points="24,8 29,26 19,26" fill="#c23b3b"/><polygon points="24,40 29,26 19,26" fill="#b9b2a0"/><text x="24" y="7" text-anchor="middle" font-size="9" font-weight="bold" fill="#1d2b1f" dominant-baseline="hanging" transform="translate(0,-5)">N</text></svg></div>
    <div id="load-error" hidden>Couldn't start the 3D view. It loads three.js from cdn.jsdelivr.net, so it needs an internet connection and a recent browser.</div>
  </div>
  <aside>
    <h2>Selected</h2>
    <div id="info"></div>
    <h2>This year</h2>
    <ul id="events"></ul>
    <h2>Plants</h2>
    <ul id="legend"></ul>
    <p class="key" id="paddock-key" hidden>Brown outlines are paddocks. A paddock is filled in the years a herd rotates through it; the events say which plants each herd can reach.</p>
    <p class="key">Grey = shaded (less light than it needs). Stump = died. Drag to orbit, scroll to zoom. The compass shows north. Shadows are a visual cue; the sim's light numbers don't come from them.</p>
  </aside>
</main>
<footer>
  <button id="play" type="button">Play</button>
  <label for="year" id="year-label">Year 0</label>
  <input id="year" type="range" min="0" max="0" step="1" value="0">
</footer>
<script type="application/json" id="scene-data">${scriptSafeJson(scene)}</script>
<script>${FALLBACK_JS}</script>
<script type="module">${VIEWER_JS}</script>
</body>
</html>
`;
}
