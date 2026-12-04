/**
 * CLI adapter for the catalog.
 *
 *   npm run catalog -- list                     units and patterns
 *   npm run catalog -- show <unit-id>           one unit and its relationships
 *   npm run catalog -- check <pattern-id>       a pattern's report
 */
import { tsCatalogSource } from "../ts-catalog/index.ts";
import { usdaPlantsSource } from "../usda-plants/index.ts";
import { allRelationships, findPattern, findUnit, type Catalog } from "../../domain/catalog.ts";
import { checkPattern, defaultChecks } from "../../domain/checks.ts";
import { patternId, unitId, type UnitId } from "../../domain/ids.ts";
import type { Severity } from "../../domain/pattern.ts";
import { relationshipsOf, type Relationship } from "../../domain/relationship.ts";
import { defaultRules } from "../../domain/rules.ts";
import { isFood, isPlant, type Month, type Plant, type Unit } from "../../domain/unit.ts";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MARK: Record<Severity, string> = { ok: "✓", warn: "!", conflict: "✕" };

function name(catalog: Catalog, id: UnitId): string {
  return findUnit(catalog, id)?.commonName ?? id;
}

function evidence(r: Relationship): string {
  return r.evidence.level === "rule" ? `rule: ${r.evidence.rule}` : `${r.evidence.level}: ${r.evidence.source}`;
}

function months(ms: Month[]): string {
  return ms.map((m) => MONTHS[m - 1]).join(", ");
}

/** The fields the USDA PLANTS adapter fills, labeled as coming from USDA. */
function usdaLine(p: Plant): string | undefined {
  const symbol = p.externalIds.usdaSymbol;
  if (!symbol) return undefined;
  const parts = [
    p.shadeTolerance && `shade ${p.shadeTolerance}`,
    p.nitrogenFixation && `N-fixation ${p.nitrogenFixation}`,
    p.bloomMonths && `bloom ${months(p.bloomMonths)}`,
  ].filter((x) => typeof x === "string");
  return `  USDA PLANTS ${symbol}: ${parts.join(", ") || "no Characteristics"}`;
}

function describe(u: Unit): string[] {
  const detail =
    u.kind === "plant" ? `, ${u.layer}, ~${u.heightFt} ft, zones ${u.zones.min}–${u.zones.max}` : u.kind === "animal" ? `, ${u.group}${u.livestock ? ", livestock" : ""}` : `, ${u.methods.join(", ")}`;
  const lines = [`${u.commonName} (${u.scientificName})`, `  ${u.kind}${detail}, ${u.native ? "native" : "non-native"}`];
  if (u.traits.length) lines.push(`  traits: ${u.traits.join(", ")}`);
  if (u.kind !== "animal") {
    lines.push(u.produces.length ? `  produces: ${u.produces.map((p) => `${p.what} (${months(p.months)})`).join("; ")}` : "  produces: nothing to harvest");
  }
  if (isPlant(u)) {
    const usda = usdaLine(u);
    if (usda) lines.push(usda);
  }
  for (const c of u.cautions) lines.push(`  ⚠ ${c}`);
  for (const n of u.notes) lines.push(`  · ${n}`);
  return lines;
}

function list(catalog: Catalog): void {
  // One width for both sections, so every name starts in the same column.
  const width = Math.max(...[...catalog.units, ...catalog.patterns].map((x) => x.id.length)) + 1;
  console.log("Units");
  for (const u of catalog.units) console.log(`  ${u.id.padEnd(width)} ${u.commonName}`);
  console.log("\nPatterns");
  for (const p of catalog.patterns) console.log(`  ${p.id.padEnd(width)} ${p.name}`);
}

function show(catalog: Catalog, id: string): void {
  const u = findUnit(catalog, unitId(id));
  if (!u) throw new Error(`No unit "${id}". Try: npm run catalog -- list`);
  console.log(describe(u).join("\n"));
  const edges = relationshipsOf(allRelationships(catalog, defaultRules), u.id);
  for (const effect of ["helps", "harms", "neutral"] as const) {
    const group = edges.filter((r) => r.effect === effect);
    if (!group.length) continue;
    console.log(`\n${effect}`);
    for (const r of group) {
      console.log(`  ${name(catalog, r.from)} ${r.kind} ${name(catalog, r.to)}  [${evidence(r)}]`);
      console.log(`    ${r.why}`);
    }
  }
}

function check(catalog: Catalog, id: string): void {
  const p = findPattern(catalog, patternId(id));
  if (!p) throw new Error(`No pattern "${id}". Try: npm run catalog -- list`);
  const report = checkPattern(catalog, p, defaultRules, defaultChecks);
  console.log(`${p.name} (${p.kind})\n${p.description}\n`);
  console.log(`Members: ${report.members.map((u) => u.commonName).join(", ")}\n`);
  for (const f of report.findings) console.log(`  ${MARK[f.severity]} ${f.message}`);
  const helps = report.inside.filter((r) => r.effect === "helps");
  if (helps.length) {
    console.log("\nHelping relationships inside");
    for (const r of helps) console.log(`  ${name(catalog, r.from)} ${r.kind} ${name(catalog, r.to)}  [${evidence(r)}]`);
  }
  console.log(`\nWildlife supported: ${report.supports.map((u) => u.commonName).join(", ") || "none recorded"}`);
  if (report.livestock.length) {
    console.log("Livestock links");
    for (const r of report.livestock) console.log(`  ${MARK[r.effect === "harms" ? "warn" : "ok"]} ${name(catalog, r.from)} ${r.kind} ${name(catalog, r.to)}  [${evidence(r)}]`);
  } else {
    console.log("Livestock links: none recorded");
  }
  const food = report.members.filter(isPlant).flatMap((u) => u.produces.filter(isFood).flatMap((x) => x.months));
  const covered = MONTHS.filter((_, i) => food.some((m) => m === i + 1));
  console.log(`Food months: ${covered.join(" ") || "none"} (${covered.length} of 12)`);
}

function main(): void {
  const [command, arg] = process.argv.slice(2);
  const catalog = usdaPlantsSource(tsCatalogSource).load();
  if (command === "list" || command === undefined) list(catalog);
  else if (command === "show" && arg) show(catalog, arg);
  else if (command === "check" && arg) check(catalog, arg);
  else {
    console.log("usage: npm run catalog -- list | show <unit-id> | check <pattern-id>");
    process.exit(1);
  }
}

try {
  main();
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}
