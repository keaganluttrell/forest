/** The 3D view's HTML page (plan 008, step 2). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { BANNER, INTEGRITY, ORBIT_CONTROLS_URL, renderViewHtml, scriptSafeJson, THREE_URL, THREE_VERSION } from "../../src/adapters/view/html.ts";
import type { Scene } from "../../src/sim/scene.ts";

const scene: Scene = {
  siteName: "Test <site> & co",
  widthFt: 20,
  lengthFt: 10,
  sunElevationDeg: 60,
  plants: [
    { index: 0, plantId: "pawpaw", label: "Pawpaw </script><script>alert(1)</script>", commonName: "Pawpaw", layer: "sub-canopy", x: 5, y: 5, minLight: 0.3, isMale: false },
  ],
  paddocks: [{ label: "Paddock <A>", x: 0, y: 0, widthFt: 10, lengthFt: 10, years: [0], herds: ["Cattle"] }],
  frames: [
    { year: 0, plants: [{ present: true, alive: true, heightFt: 3, spreadFt: 2.3, light: 1, shaded: false, firstHarvestYear: null }], events: ["Planted Pawpaw."] },
  ],
};
const html = renderViewHtml(scene);

/** The text inside `<script ...attrs>` … `</script>` blocks. */
function scripts(page: string, attrs: string): string[] {
  const re = new RegExp(`<script${attrs}>([\\s\\S]*?)</script>`, "g");
  return [...page.matchAll(re)].map((m) => m[1] ?? "");
}

test("view: three.js is pinned to one exact version, with an integrity hash per file", () => {
  assert.match(THREE_VERSION, /^\d+\.\d+\.\d+$/);
  const [importMapText] = scripts(html, ' type="importmap"');
  assert.ok(importMapText);
  const map: unknown = JSON.parse(importMapText);
  assert.ok(typeof map === "object" && map !== null && "imports" in map && "integrity" in map);
  assert.deepEqual(map.imports, { three: THREE_URL, "three/addons/": `https://cdn.jsdelivr.net/npm/three@${THREE_VERSION}/examples/jsm/` });
  assert.deepEqual(map.integrity, INTEGRITY);
  for (const url of [THREE_URL, ORBIT_CONTROLS_URL]) assert.match(INTEGRITY[url] ?? "", /^sha384-[A-Za-z0-9+/]{64}$/, url);
});

test("view: the only external URLs are the pinned jsDelivr ones", () => {
  const urls = new Set(html.match(/https?:\/\/[^\s"'<>);]+/g) ?? []);
  const allowed = new Set([THREE_URL, ORBIT_CONTROLS_URL, `https://cdn.jsdelivr.net/npm/three@${THREE_VERSION}/examples/jsm/`, "https://cdn.jsdelivr.net"]);
  for (const u of urls) assert.ok(allowed.has(u), `unexpected URL ${u}`);
});

test("view: a Content Security Policy allows only hashed inline scripts and the CDN", () => {
  const csp = /http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(html)?.[1];
  assert.ok(csp);
  assert.match(csp, /default-src 'none'/);
  assert.match(csp, /script-src( 'sha256-[A-Za-z0-9+/=]+'){3} https:\/\/cdn\.jsdelivr\.net;/);
  assert.ok(!csp.includes("unsafe-eval"));
  assert.ok(!/script-src[^;]*unsafe-inline/.test(csp));
});

test("view: the embedded scene parses back, and a label can't close the script tag", () => {
  const [json] = scripts(html, ' type="application/json" id="scene-data"');
  assert.ok(json);
  assert.ok(!json.includes("<"), "no raw < inside the data block");
  assert.deepEqual(JSON.parse(json), scene);
  // The hostile label appears only escaped: one closing tag per real script block.
  assert.equal(html.split("</script>").length - 1, html.split("<script").length - 1);
  assert.equal(scriptSafeJson("</script>"), '"\\u003c/script>"');
});

test("view: the site name is escaped, and the honesty banner is shown", () => {
  assert.ok(html.includes("<h1>Test &lt;site&gt; &amp; co</h1>"));
  assert.ok(!html.includes("Test <site>"));
  assert.ok(html.includes(`<p class="banner">${BANNER}</p>`));
  assert.match(BANNER, /Not a forecast/);
});
