/**
 * Design checks on a site's paddocks and herds (plan 016). Like the site
 * checks, they look at the plan, not a given year. `known-animal` and
 * `known-paddock` (unknown, missing, or repeated paddocks) come from
 * placeHerds, which must resolve a herd first.
 *
 * The only numbers are two sourced 7-day limits. There are no head counts or
 * stocking rates (learn/10).
 */
import type { Finding } from "./pattern.ts";
import { restDays, type HerdPlacement, type Site } from "./site.ts";

/** "Grazing periods generally range from 1 day to 1 week." USDA NAC, Hamilton 2008, p. 42. */
export const MAX_GRAZING_DAYS = 7;

/**
 * The shortest usual recovery period in Tuskegee 2015 Table 5.1 (p. 62, from
 * Ball et al. 2007): 7 days, for bermudagrass, white clover, dallisgrass,
 * annual ryegrass, and small grains. Hamilton p. 43 gives 2 to 5 weeks as typical.
 */
export const MIN_RECOVERY_DAYS = 7;

/** `years` is the run's last year, to warn about a herd that never comes in. */
export function checkLivestock(site: Site, herds: readonly HerdPlacement[], years: number): Finding[] {
  const findings: Finding[] = [];

  const seen = new Set<string>();
  for (const p of site.paddocks ?? []) {
    if (seen.has(p.id)) {
      findings.push({ check: "paddock-id", severity: "conflict", message: `Paddock id "${p.id}" is used more than once.`, units: [] });
    }
    seen.add(p.id);
    if (!(p.widthFt > 0 && p.lengthFt > 0)) {
      findings.push({
        check: "paddock-size",
        severity: "conflict",
        message: `Paddock ${p.label ?? p.id} is ${p.widthFt}×${p.lengthFt} ft. Width and length must be above 0.`,
        units: [],
      });
    }
    if (p.x < 0 || p.y < 0 || p.x + p.widthFt > site.widthFt || p.y + p.lengthFt > site.lengthFt) {
      findings.push({
        check: "in-bounds",
        severity: "conflict",
        message: `Paddock ${p.label ?? p.id} (${p.x}, ${p.y}, ${p.widthFt}×${p.lengthFt} ft) is outside the site.`,
        units: [],
      });
    }
  }

  for (const { herd, animal } of herds) {
    const name = herd.label ?? animal.commonName;
    const daysOk = herd.daysPerPaddock > 0 && Number.isFinite(herd.daysPerPaddock);
    if (!daysOk) {
      findings.push({
        check: "herd-days",
        severity: "conflict",
        message: `${name}: daysPerPaddock is ${herd.daysPerPaddock}. It must be above 0.`,
        units: [animal.id],
      });
    }
    const from = herd.fromYear ?? 0;
    if (herd.toYear !== undefined && from > herd.toYear) {
      findings.push({
        check: "herd-years",
        severity: "conflict",
        message: `${name}: fromYear ${from} is after toYear ${herd.toYear}.`,
        units: [animal.id],
      });
    } else if (from > years) {
      findings.push({
        check: "herd-years",
        severity: "warn",
        message: `${name}: fromYear ${from} is after the run's last year (${years}), so they never come in.`,
        units: [animal.id],
      });
    }
    if (herd.paddocks.length === 1) {
      findings.push({
        check: "continuous-grazing",
        severity: "warn",
        message: `${name}: one paddock is continuous grazing. Rotate among two or more paddocks (Hamilton p. 42).`,
        units: [animal.id],
      });
    }
    if (herd.daysPerPaddock > MAX_GRAZING_DAYS) {
      findings.push({
        check: "grazing-period",
        severity: "warn",
        message: `${name}: ${herd.daysPerPaddock} days in each paddock. Grazing periods generally range from 1 day to 1 week (Hamilton p. 42).`,
        units: [animal.id],
      });
    }
    // One paddock never rests; continuous-grazing already says so.
    const rest = restDays(herd);
    if (daysOk && herd.paddocks.length > 1 && rest < MIN_RECOVERY_DAYS) {
      findings.push({
        check: "recovery-period",
        severity: "warn",
        message: `${name}: ${rest} days of rest for each paddock. The shortest usual recovery period is ${MIN_RECOVERY_DAYS} days (Tuskegee Table 5.1). Add paddocks to lengthen it.`,
        units: [animal.id],
      });
    }
  }

  return findings;
}
