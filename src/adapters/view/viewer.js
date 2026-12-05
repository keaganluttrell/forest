// The 3D growth view (plan 008). Plain browser JavaScript, inlined into the
// page by html.ts. It draws the scene JSON that src/sim/scene.ts builds and
// adds no math of its own: every size, light value, and death comes from the
// sim. Shapes are simple on purpose. See learn/08-modeling.md.
//
// Coordinates: the repo uses x = east, y = south (feet). In three.js that is
// x = east, z = south, so north is -z. Up is +y.

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const scene = JSON.parse(document.getElementById("scene-data").textContent);
const W = scene.widthFt;
const L = scene.lengthFt;

// ── Colors: one per species, in order of first appearance ─────────────────
const PALETTE = [
  0xd9822b, 0x3f8f4a, 0xc23b3b, 0x6b5bb5, 0x2f8fa3, 0xb5a42f, 0x8f5b3a, 0xc25da0,
  0x5a9e2f, 0x2f5fa3, 0xa36b2f, 0x4fa38f, 0x9e2f5a, 0x7a7a2f, 0x2fa35a, 0x5a2fa3,
];
const SHADED_GREY = new THREE.Color(0x9a9a9a);
const STUMP_COLOR = new THREE.Color(0x8a6f55);
const speciesColor = new Map();
for (const p of scene.plants) {
  if (!speciesColor.has(p.plantId)) speciesColor.set(p.plantId, new THREE.Color(PALETTE[speciesColor.size % PALETTE.length]));
}

// ── Renderer, camera, controls ────────────────────────────────────────────
const container = document.getElementById("view");
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true });
} catch (err) {
  const box = document.getElementById("load-error");
  box.textContent = `Couldn't start 3D graphics (WebGL) in this browser: ${err instanceof Error ? err.message : err}`;
  box.hidden = false;
  throw err;
}
window.__forestViewerStarted = true;
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

const world = new THREE.Scene();
world.background = new THREE.Color(0xdfe9f0);

const span = Math.max(W, L);
const maxHeight = Math.max(1, ...scene.frames.flatMap((f) => f.plants.map((p) => p.heightFt)));
// Far enough back to fit the site and its tallest plant, from the south-east, looking north.
// On a big site (a farm, not a yard) start a little closer: the whole field still fits.
const fit = Math.max(span * 0.8, maxHeight * 1.6);
// Draw distance scales with the site, so the far side of a big field isn't clipped.
const camera = new THREE.PerspectiveCamera(45, 1, 0.5, fit * 8);
camera.position.set(fit * 0.6, fit * 0.7, fit * 1.25);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, maxHeight * 0.3, 0);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI / 2 - 0.02; // stay above the ground
controls.update();

// ── Light: sky fill plus one sun from the south at the site's elevation ───
world.add(new THREE.HemisphereLight(0xffffff, 0x8a7a5a, 1.4));
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
const elev = (scene.sunElevationDeg * Math.PI) / 180;
const sunDist = span * 2;
sun.position.set(0, Math.sin(elev) * sunDist, Math.cos(elev) * sunDist); // south (+z) and up
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
const sc = sun.shadow.camera;
sc.left = -span;
sc.right = span;
sc.top = span;
sc.bottom = -span;
sc.near = 1;
sc.far = sunDist * 2.5;
world.add(sun);

// ── Ground: the site rectangle, a grid, and a north marker ────────────────
// 10 ft squares on a yard-sized site; 100 ft on anything over 200 ft across.
const GRID_FT = span > 200 ? 100 : 10;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(W, L), new THREE.MeshLambertMaterial({ color: 0xb7c99a }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
world.add(ground);

const gridPts = [];
for (let x = 0; x <= W; x += GRID_FT) gridPts.push(x - W / 2, 0.02, -L / 2, x - W / 2, 0.02, L / 2);
for (let z = 0; z <= L; z += GRID_FT) gridPts.push(-W / 2, 0.02, z - L / 2, W / 2, 0.02, z - L / 2);
const gridGeo = new THREE.BufferGeometry();
gridGeo.setAttribute("position", new THREE.Float32BufferAttribute(gridPts, 3));
world.add(new THREE.LineSegments(gridGeo, new THREE.LineBasicMaterial({ color: 0x7f9466 })));

function textSprite(text) {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = "#1d2b1f";
  g.font = "bold 96px Georgia, serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 64, 70);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) }));
  const size = Math.max(5, span / 40);
  s.scale.set(size, size, 1);
  return s;
}
const north = textSprite("N");
north.position.set(0, Math.max(3, span / 80), -L / 2 - Math.max(4, span / 60));
world.add(north);

// ── Paddocks: flat outlines, filled in the years a herd uses them ─────────
// The scene lists those years; the view only shows or hides the fill.
const PADDOCK_COLOR = 0x8a5a2b;
function labelSprite(text) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = "#5a3a1b";
  g.font = "bold 64px Georgia, serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 256, 64, 500);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) }));
  const size = Math.max(4, span / 25);
  s.scale.set(size * 4, size, 1);
  return s;
}
const paddockViews = scene.paddocks.map((pd) => {
  const x0 = pd.x - W / 2;
  const z0 = pd.y - L / 2;
  const x1 = x0 + pd.widthFt;
  const z1 = z0 + pd.lengthFt;
  const pts = [x0, 0.05, z0, x1, 0.05, z0, x1, 0.05, z1, x0, 0.05, z1];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  world.add(new THREE.LineLoop(geo, new THREE.LineBasicMaterial({ color: PADDOCK_COLOR })));
  const fill = new THREE.Mesh(
    new THREE.PlaneGeometry(pd.widthFt, pd.lengthFt),
    new THREE.MeshBasicMaterial({ color: PADDOCK_COLOR, transparent: true, opacity: 0.25, depthWrite: false }),
  );
  fill.rotation.x = -Math.PI / 2;
  fill.position.set(x0 + pd.widthFt / 2, 0.03, z0 + pd.lengthFt / 2);
  world.add(fill);
  const label = labelSprite(pd.label);
  label.position.set(x0 + pd.widthFt / 2, Math.max(2, span / 50), z0 + pd.lengthFt / 2);
  world.add(label);
  return { pd, fill };
});
if (scene.paddocks.length) document.getElementById("paddock-key").hidden = false;

// ── Plants: meshes built once; each year only scale, color, visibility ────
const unitSphere = new THREE.SphereGeometry(1, 24, 16);
const unitCylinder = new THREE.CylinderGeometry(1, 1, 1, 20);
const WOODY_TREE = new Set(["canopy", "sub-canopy"]);
const LOW = new Set(["herbaceous", "groundcover", "root"]);

const pickables = [];
const plantViews = scene.plants.map((p, k) => {
  const group = new THREE.Group();
  group.position.set(p.x - W / 2, 0, p.y - L / 2);
  const base = speciesColor.get(p.plantId);
  const material = new THREE.MeshLambertMaterial({ color: base.clone() });
  const add = (geo, mat) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.k = k;
    group.add(m);
    pickables.push(m);
    return m;
  };
  let trunk = null;
  if (WOODY_TREE.has(p.layer)) trunk = add(unitCylinder, new THREE.MeshLambertMaterial({ color: 0x6b4f35 }));
  const body = add(LOW.has(p.layer) || p.layer === "vine" ? unitCylinder : unitSphere, material);
  const stump = add(unitCylinder, new THREE.MeshLambertMaterial({ color: STUMP_COLOR }));
  stump.scale.set(0.9, 1.2, 0.9);
  stump.position.y = 0.6;
  world.add(group);
  return { p, group, base, material, trunk, body, stump };
});

/** Size and place one plant's meshes from height h and spread s (feet). */
function shape(v, h, s) {
  const r = Math.max(s / 2, 0.2);
  const hh = Math.max(h, 0.2);
  if (WOODY_TREE.has(v.p.layer)) {
    // Trunk on the lower 40%, a dome crown on the upper 60%.
    const trunkH = hh * 0.4;
    v.trunk.scale.set(Math.max(0.15, hh * 0.03), trunkH, Math.max(0.15, hh * 0.03));
    v.trunk.position.y = trunkH / 2;
    v.body.scale.set(r, (hh * 0.6) / 2, r);
    v.body.position.y = trunkH + (hh * 0.6) / 2;
  } else if (v.p.layer === "shrub") {
    v.body.scale.set(r, hh / 2, r);
    v.body.position.y = hh / 2;
  } else if (v.p.layer === "vine") {
    const cr = Math.min(r, 0.75);
    v.body.scale.set(cr, hh, cr);
    v.body.position.y = hh / 2;
  } else {
    v.body.scale.set(r, hh, r);
    v.body.position.y = hh / 2;
  }
}

// ── UI ────────────────────────────────────────────────────────────────────
const slider = document.getElementById("year");
const yearLabel = document.getElementById("year-label");
const playBtn = document.getElementById("play");
const eventsList = document.getElementById("events");
const info = document.getElementById("info");
const legendList = document.getElementById("legend");
const lastYear = scene.frames.length - 1;
slider.max = String(lastYear);

for (const [id, color] of speciesColor) {
  const name = scene.plants.find((p) => p.plantId === id).commonName;
  const li = document.createElement("li");
  const sw = document.createElement("span");
  sw.className = "swatch";
  sw.style.background = `#${color.getHexString()}`;
  li.append(sw, document.createTextNode(name));
  legendList.append(li);
}

let year = 0;
let selected = null;

function pct(x) {
  return `${Math.round(x * 100)}%`;
}

function showInfo() {
  info.replaceChildren();
  if (selected === null) {
    info.textContent = "Click a plant to see its numbers.";
    return;
  }
  const p = scene.plants[selected];
  const f = scene.frames[year].plants[selected];
  const status = !f.alive ? "dead" : !f.present ? "not planted yet" : f.shaded ? "alive, shaded" : "alive";
  const rows = [
    ["Plant", p.label],
    ["Layer", p.layer],
    ["Year", String(year)],
    ["Status", status],
  ];
  if (f.present) {
    rows.push(["Height", `${f.heightFt} ft`], ["Spread", `${f.spreadFt} ft`], ["Light", `${pct(f.light)} (needs ${pct(p.minLight)})`]);
  }
  rows.push(["First harvest", p.isMale ? "never (male)" : f.firstHarvestYear === null ? "not yet" : `year ${f.firstHarvestYear}`]);
  const dl = document.createElement("dl");
  for (const [k, val] of rows) {
    const dt = document.createElement("dt");
    dt.textContent = k;
    const dd = document.createElement("dd");
    dd.textContent = val;
    dl.append(dt, dd);
  }
  info.append(dl);
}

function setYear(y) {
  year = Math.max(0, Math.min(lastYear, y));
  slider.value = String(year);
  yearLabel.textContent = `Year ${year}`;
  const frame = scene.frames[year];
  for (const [k, v] of plantViews.entries()) {
    const f = frame.plants[k];
    v.group.visible = f.present || !f.alive;
    v.stump.visible = !f.alive;
    v.body.visible = f.present;
    if (v.trunk) v.trunk.visible = f.present;
    if (f.present) {
      shape(v, f.heightFt, f.spreadFt);
      v.material.color.copy(v.base);
      if (f.shaded) v.material.color.lerp(SHADED_GREY, 0.65);
    }
  }
  for (const { pd, fill } of paddockViews) fill.visible = pd.years.includes(year);
  eventsList.replaceChildren();
  const events = frame.events.length ? frame.events : ["Nothing new this year."];
  for (const e of events) {
    const li = document.createElement("li");
    li.textContent = e;
    eventsList.append(li);
  }
  showInfo();
}

slider.addEventListener("input", () => setYear(Number(slider.value)));

let timer = null;
function stop() {
  clearInterval(timer);
  timer = null;
  playBtn.textContent = "Play";
}
playBtn.addEventListener("click", () => {
  if (timer !== null) return stop();
  if (year >= lastYear) setYear(0);
  playBtn.textContent = "Pause";
  timer = setInterval(() => {
    if (year >= lastYear) return stop();
    setYear(year + 1);
  }, 500);
});

// Click (not drag) on a plant to select it.
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downAt = null;
renderer.domElement.addEventListener("pointerdown", (e) => (downAt = [e.clientX, e.clientY]));
renderer.domElement.addEventListener("pointerup", (e) => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObjects(pickables, false).find((h) => h.object.visible && h.object.parent.visible);
  selected = hit ? hit.object.userData.k : null;
  showInfo();
});

function resize() {
  const w = container.clientWidth;
  const h = container.clientHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize);
resize();
setYear(0);

// The compass needle turns with the camera so N always points north.
const needle = document.getElementById("compass-needle");
renderer.setAnimationLoop(() => {
  controls.update();
  needle.style.transform = `rotate(${controls.getAzimuthalAngle()}rad)`;
  renderer.render(world, camera);
});

// For the browser check: let a script jump to a year and read the state.
window.forestView = { setYear, get year() { return year; }, lastYear };
