/**
 * Design checks that catch common mistakes before anything is planted.
 * They work on mature sizes, so you can see problems years in advance.
 */
import { getPlant, findPlant } from "../catalog/plants.ts";
import type { Site } from "../types.ts";
import { coveredFraction, distance } from "./geometry.ts";
import { hasPollinationPartner } from "./simulate.ts";

export type Severity = "error" | "warning" | "info";

export interface Finding {
  severity: Severity;
  message: string;
}

const WOODY = new Set(["canopy", "sub-canopy", "shrub"]);

export function checkSite(site: Site): Finding[] {
  const findings: Finding[] = [];

  site.plantings.forEach((p, i) => {
    if (!findPlant(p.plantId)) {
      findings.push({ severity: "error", message: `Planting #${i}: unknown plant id "${p.plantId}".` });
    }
  });
  if (findings.length) return findings;

  site.plantings.forEach((p, i) => {
    const plant = getPlant(p.plantId);
    const name = p.label ?? plant.commonName;

    if (site.zone < plant.zones.min || site.zone > plant.zones.max) {
      findings.push({
        severity: "warning",
        message: `${name} is rated for zones ${fmtZone(plant.zones.min)}–${fmtZone(plant.zones.max)}, but the site is ${fmtZone(site.zone)}.`,
      });
    }

    if (p.x < 0 || p.y < 0 || p.x > site.widthFt || p.y > site.lengthFt) {
      findings.push({ severity: "error", message: `${name} at (${p.x}, ${p.y}) is outside the site.` });
    }

    if (!hasPollinationPartner(site, i)) {
      const dioecious = plant.pollination.kind === "dioecious";
      const range = plant.pollination.kind === "self" ? 0 : plant.pollination.maxDistanceFt;
      const message =
        dioecious && p.sex === "male"
          ? `${name} has no female within ${range} ft on this site to pollinate.`
          : `${name} has no ${dioecious ? "plant of the other sex" : "pollination partner"} within ${range} ft on this site. Expect little fruit unless a wild one grows nearby.`;
      findings.push({ severity: "warning", message });
    }
  });

  // Juglone.
  site.plantings.forEach((src) => {
    const producer = getPlant(src.plantId);
    if (!producer.producesJuglone) return;
    site.plantings.forEach((dst) => {
      const victim = getPlant(dst.plantId);
      if (!victim.jugloneSensitive) return;
      const d = distance(src.x, src.y, dst.x, dst.y);
      // Walnut roots reach well past the drip line. Use the full mature spread as the radius.
      if (d < producer.matureSpreadFt) {
        findings.push({
          severity: "error",
          message: `${dst.label ?? victim.commonName} is ${Math.round(d)} ft from a ${producer.commonName}. It is juglone-sensitive and will likely fail.`,
        });
      }
    });
  });

  // Crowding between woody plants at maturity.
  for (let i = 0; i < site.plantings.length; i++) {
    for (let j = i + 1; j < site.plantings.length; j++) {
      const a = site.plantings[i]!;
      const b = site.plantings[j]!;
      const pa = getPlant(a.plantId);
      const pb = getPlant(b.plantId);
      if (!WOODY.has(pa.layer) || !WOODY.has(pb.layer) || pa.layer !== pb.layer) continue;
      const ca = { x: a.x, y: a.y, r: pa.matureSpreadFt / 2 };
      const cb = { x: b.x, y: b.y, r: pb.matureSpreadFt / 2 };
      const smaller = ca.r <= cb.r ? ca : cb;
      const larger = smaller === ca ? cb : ca;
      const overlap = coveredFraction(smaller, larger);
      if (overlap > 0.3) {
        findings.push({
          severity: "warning",
          message: `${a.label ?? pa.commonName} and ${b.label ?? pb.commonName} (both ${pa.layer}) will overlap ${Math.round(overlap * 100)}% at maturity. Consider more spacing, unless you mean to grow a thicket or plan to thin later.`,
        });
      }
    }
  }

  return findings;
}

export function fmtZone(z: number): string {
  const whole = Math.floor(z);
  return `${whole}${z - whole >= 0.5 ? "b" : "a"}`;
}
