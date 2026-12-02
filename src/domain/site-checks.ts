/**
 * Design checks on a site layout. They catch common mistakes before anything
 * is planted, and they work on mature sizes, so you can see problems years in
 * advance. Unlike pattern checks, these depend on where things are placed.
 */
import { coveredFraction, distance } from "./geometry.ts";
import type { Finding } from "./pattern.ts";
import { jugloneHarm } from "./rules.ts";
import { hasPollinationPartner, type Placement, type Site } from "./site.ts";
import { isWoody } from "./unit.ts";

/** Woody plants on the same layer that overlap more than this at maturity get a warning. */
const CROWDING_OVERLAP = 0.3;

export function checkSite(site: Site, placements: readonly Placement[]): Finding[] {
  const findings: Finding[] = [];
  const name = (p: Placement): string => p.planting.label ?? p.plant.commonName;

  placements.forEach((p, i) => {
    const { plant, planting } = p;

    if (site.zone < plant.zones.min || site.zone > plant.zones.max) {
      findings.push({
        check: "site-zone",
        severity: "warn",
        message: `${name(p)} is rated for zones ${fmtZone(plant.zones.min)}–${fmtZone(plant.zones.max)}, but the site is ${fmtZone(site.zone)}.`,
        units: [plant.id],
      });
    }

    if (planting.x < 0 || planting.y < 0 || planting.x > site.widthFt || planting.y > site.lengthFt) {
      findings.push({ check: "in-bounds", severity: "conflict", message: `${name(p)} at (${planting.x}, ${planting.y}) is outside the site.`, units: [plant.id] });
    }

    if (!hasPollinationPartner(placements, i)) {
      const dioecious = plant.pollination.kind === "dioecious";
      const range = plant.pollination.kind === "self" ? 0 : plant.pollination.maxDistanceFt;
      const message =
        dioecious && planting.sex === "male"
          ? `${name(p)} has no female within ${range} ft on this site to pollinate.`
          : `${name(p)} has no ${dioecious ? "plant of the other sex" : "pollination partner"} within ${range} ft on this site. Expect little fruit unless a wild one grows nearby.`;
      findings.push({ check: "site-pollination", severity: "warn", message, units: [plant.id] });
    }
  });

  // Juglone. Walnut roots reach well past the drip line, so the radius is the producer's full mature spread.
  for (const src of placements) {
    for (const dst of placements) {
      if (jugloneHarm.apply(src.plant, dst.plant) === null) continue;
      const d = distance(src.planting.x, src.planting.y, dst.planting.x, dst.planting.y);
      if (d < src.plant.spreadFt) {
        findings.push({
          check: "site-juglone",
          severity: "conflict",
          message: `${name(dst)} is ${Math.round(d)} ft from a ${src.plant.commonName}. It is juglone-sensitive and will likely fail.`,
          units: [src.plant.id, dst.plant.id],
        });
      }
    }
  }

  // Crowding between woody plants on the same layer at maturity.
  for (let i = 0; i < placements.length; i++) {
    for (let j = i + 1; j < placements.length; j++) {
      const a = placements[i]!;
      const b = placements[j]!;
      if (a.plant.layer !== b.plant.layer || !isWoody(a.plant)) continue;
      const ca = { x: a.planting.x, y: a.planting.y, r: a.plant.spreadFt / 2 };
      const cb = { x: b.planting.x, y: b.planting.y, r: b.plant.spreadFt / 2 };
      const smaller = ca.r <= cb.r ? ca : cb;
      const larger = smaller === ca ? cb : ca;
      const overlap = coveredFraction(smaller, larger);
      if (overlap > CROWDING_OVERLAP) {
        findings.push({
          check: "site-crowding",
          severity: "warn",
          message: `${name(a)} and ${name(b)} (both ${a.plant.layer}) will overlap ${Math.round(overlap * 100)}% at maturity. Consider more spacing, unless you mean to grow a thicket or plan to thin later.`,
          units: [a.plant.id, b.plant.id],
        });
      }
    }
  }

  return findings;
}

/** 7 → "7a", 7.5 → "7b". */
export function fmtZone(z: number): string {
  const whole = Math.floor(z);
  return `${whole}${z - whole >= 0.5 ? "b" : "a"}`;
}
