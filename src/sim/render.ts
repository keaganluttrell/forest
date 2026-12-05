/** Text output: a top-down ASCII map, a yearly summary table, and the herds. */
import { restDays, type HerdPlacement, type Placement, type Site } from "../domain/site.ts";
import type { Plant } from "../domain/unit.ts";
import type { PlantState, YearSnapshot } from "./simulate.ts";

const SYMBOLS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** One letter per species, assigned in order of first appearance. */
export function legend(placements: readonly Placement[]): Map<string, { symbol: string; plant: Plant }> {
  const map = new Map<string, { symbol: string; plant: Plant }>();
  for (const p of placements) {
    if (!map.has(p.plant.id)) map.set(p.plant.id, { symbol: SYMBOLS[map.size % SYMBOLS.length]!, plant: p.plant });
  }
  return map;
}

/**
 * Draw crowns from shortest to tallest so the tallest is on top. A capital
 * letter marks the trunk and a lowercase letter marks the crown. North is up.
 */
export function renderMap(site: Site, placements: readonly Placement[], snapshot: YearSnapshot, cellFt = 2): string {
  const cols = Math.ceil(site.widthFt / cellFt);
  const rows = Math.ceil(site.lengthFt / cellFt);
  const grid: string[][] = Array.from({ length: rows }, () => Array.from({ length: cols }, () => "·"));
  const symbols = legend(placements);

  const visible = snapshot.plants.filter((p) => p.present).sort((a, b) => a.heightFt - b.heightFt);
  for (const p of visible) {
    const sym = symbols.get(p.plantId)?.symbol ?? "?";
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
    grid[row]![col] = symbols.get(p.plantId)?.symbol ?? "?";
  }

  const border = "+" + "-".repeat(cols * 2) + "+";
  const body = grid.map((row) => "|" + row.map((c) => c + " ").join("") + "|");
  return [`N ↑   year ${snapshot.year}, 1 cell = ${cellFt} ft`, border, ...body, border].join("\n");
}

export function renderLegend(placements: readonly Placement[]): string {
  return [...legend(placements).values()].map(({ symbol, plant }) => `  ${symbol}  ${plant.commonName} (${plant.layer})`).join("\n");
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

/**
 * One row per year in `years`. `shaded` counts living plants getting less
 * light than their minLight. PlantState `k` belongs to `placements[k]`.
 */
export function renderSummary(site: Site, placements: readonly Placement[], snapshots: YearSnapshot[], years: number[]): string {
  const header = "year  alive  cover  shaded  notes";
  const lines = [header, "-".repeat(header.length + 20)];
  let prev: YearSnapshot | undefined;
  for (const y of years) {
    const snap = snapshots[y];
    if (!snap) continue;
    const alive = snap.plants.filter((p) => p.present && p.alive).length;
    const cover = coverFraction(site, snap.plants);
    const shaded = snap.plants.filter((p, k) => p.present && p.alive && p.light < placements[k]!.plant.growth.minLight).length;
    // Deaths since the previous row, so a death between sampled years still shows.
    const deaths = snap.plants.filter((p, i) => !p.alive && (prev?.plants[i]?.alive ?? true)).length;
    prev = snap;
    lines.push(
      `${String(y).padStart(4)}  ${String(alive).padStart(5)}  ${pctStr(cover).padStart(5)}  ${String(shaded).padStart(6)}  ${deaths ? `${deaths} died` : ""}`,
    );
  }
  return lines.join("\n");
}

export function renderPlantTable(snapshot: YearSnapshot): string {
  const header = "plant                               height  spread  light  first harvest";
  const lines = [header, "-".repeat(header.length)];
  for (const p of snapshot.plants) {
    if (!p.present) {
      lines.push(`${p.label.padEnd(34).slice(0, 34)}  ${p.alive ? "(not yet planted)" : "(dead)"}`);
      continue;
    }
    lines.push(
      `${p.label.padEnd(34).slice(0, 34)}  ${ft(p.heightFt)}  ${ft(p.spreadFt)}  ${pctStr(p.light).padStart(5)}  ${p.firstHarvestYear === null ? "-" : `year ${p.firstHarvestYear}`}`,
    );
  }
  return lines.join("\n");
}

function days(n: number): string {
  return `${n} day${n === 1 ? "" : "s"}`;
}

function ft(n: number): string {
  return `${n.toFixed(1)}ft`.padStart(6);
}

function pctStr(x: number): string {
  return `${Math.round(x * 100)}%`;
}

/**
 * One line per herd: its years, paddocks in rotation order, days per paddock,
 * and the rest each paddock gets. `years` is the run's last year.
 */
export function renderLivestock(herds: readonly HerdPlacement[], years: number): string {
  const lines = ["Livestock (rest = (paddocks − 1) × days per paddock; recovery periods typically run 2–5 weeks, Hamilton p. 43)"];
  for (const { herd, animal, paddocks } of herds) {
    const from = herd.fromYear ?? 0;
    const to = herd.toYear ?? years;
    const rotation = paddocks.map((p) => p.label ?? p.id).join(" → ");
    lines.push(`  ${herd.label ?? animal.commonName}: years ${from}–${to}, paddocks ${rotation}, ${days(herd.daysPerPaddock)} each, ${days(restDays(herd))} rest`);
  }
  return lines.join("\n");
}
