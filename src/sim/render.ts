/** Text output: a top-down ASCII map and a yearly summary table. */
import { getPlant } from "../catalog/plants.ts";
import type { Site } from "../types.ts";
import type { PlantState, YearSnapshot } from "./simulate.ts";

const SYMBOLS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** One letter per species, assigned in order of first appearance. */
export function legend(site: Site): Map<string, string> {
  const map = new Map<string, string>();
  for (const p of site.plantings) {
    if (!map.has(p.plantId)) map.set(p.plantId, SYMBOLS[map.size % SYMBOLS.length]!);
  }
  return map;
}

/**
 * Draw crowns from shortest to tallest so the tallest is on top. A capital
 * letter marks the trunk and a lowercase letter marks the crown. North is up.
 */
export function renderMap(site: Site, snapshot: YearSnapshot, cellFt = 2): string {
  const cols = Math.ceil(site.widthFt / cellFt);
  const rows = Math.ceil(site.lengthFt / cellFt);
  const grid: string[][] = Array.from({ length: rows }, () => Array.from({ length: cols }, () => "·"));
  const symbols = legend(site);

  const visible = snapshot.plants.filter((p) => p.present).sort((a, b) => a.heightFt - b.heightFt);
  for (const p of visible) {
    const sym = symbols.get(p.plantId) ?? "?";
    const r = p.spreadFt / 2;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const cx = (col + 0.5) * cellFt;
        const cy = (row + 0.5) * cellFt;
        if (Math.hypot(cx - p.x, cy - p.y) <= Math.max(r, cellFt / 2)) grid[row]![col] = sym.toLowerCase();
      }
    }
  }
  for (const p of visible) {
    const col = Math.min(cols - 1, Math.floor(p.x / cellFt));
    const row = Math.min(rows - 1, Math.floor(p.y / cellFt));
    grid[row]![col] = symbols.get(p.plantId) ?? "?";
  }

  const border = "+" + "-".repeat(cols * 2) + "+";
  const body = grid.map((row) => "|" + row.map((c) => c + " ").join("") + "|");
  return [`N ↑   year ${snapshot.year}, 1 cell = ${cellFt} ft`, border, ...body, border].join("\n");
}

export function renderLegend(site: Site): string {
  return [...legend(site)]
    .map(([id, sym]) => {
      const plant = getPlant(id);
      return `  ${sym}  ${plant.commonName} (${plant.layer})`;
    })
    .join("\n");
}

/** Fraction of the site covered by at least one crown. */
export function coverFraction(site: Site, plants: PlantState[], cellFt = 1): number {
  let covered = 0;
  let total = 0;
  for (let y = cellFt / 2; y < site.lengthFt; y += cellFt) {
    for (let x = cellFt / 2; x < site.widthFt; x += cellFt) {
      total++;
      if (plants.some((p) => p.present && Math.hypot(x - p.x, y - p.y) <= p.spreadFt / 2)) covered++;
    }
  }
  return total ? covered / total : 0;
}

export function renderSummary(site: Site, snapshots: YearSnapshot[], years: number[]): string {
  const header = "year  alive  cover  yield  notes";
  const lines = [header, "-".repeat(header.length + 20)];
  let prev: YearSnapshot | undefined;
  for (const y of years) {
    const snap = snapshots[y];
    if (!snap) continue;
    const alive = snap.plants.filter((p) => p.present).length;
    const cover = coverFraction(site, snap.plants);
    const totalYield = snap.plants.reduce((sum, p) => sum + p.yieldIndex, 0);
    // Deaths since the previous row, so a death between sampled years still shows.
    const deaths = snap.plants.filter((p, i) => !p.alive && (prev?.plants[i]?.alive ?? true)).length;
    prev = snap;
    lines.push(
      `${String(y).padStart(4)}  ${String(alive).padStart(5)}  ${pctStr(cover).padStart(5)}  ${totalYield.toFixed(1).padStart(5)}  ${deaths ? `${deaths} died` : ""}`,
    );
  }
  return lines.join("\n");
}

export function renderPlantTable(snapshot: YearSnapshot): string {
  const header = "plant                               height  spread  light  yield";
  const lines = [header, "-".repeat(header.length)];
  for (const p of snapshot.plants) {
    if (!p.present) {
      lines.push(`${p.label.padEnd(34).slice(0, 34)}  ${p.alive ? "(not yet planted)" : "(dead)"}`);
      continue;
    }
    lines.push(
      `${p.label.padEnd(34).slice(0, 34)}  ${ft(p.heightFt)}  ${ft(p.spreadFt)}  ${pctStr(p.light).padStart(5)}  ${p.yieldIndex.toFixed(2).padStart(5)}`,
    );
  }
  return lines.join("\n");
}

function ft(n: number): string {
  return `${n.toFixed(1)}ft`.padStart(6);
}

function pctStr(x: number): string {
  return `${Math.round(x * 100)}%`;
}
