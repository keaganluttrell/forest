/**
 * The Complete PLANTS Checklist (plantlst.txt): parse it and match our
 * scientific names to USDA symbols. Pure functions: no file or network access.
 */
import type { Plant } from "../../domain/unit.ts";
import type { ChecklistRow } from "./snapshot.ts";

export const CHECKLIST_HEADER = ["Symbol", "Synonym Symbol", "Scientific Name with Author", "Common Name", "Family"] as const;

/** RFC 4180 CSV: fields may be quoted, quotes inside are doubled, rows end in LF or CRLF. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  if (field !== "" || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => !(r.length === 1 && r[0] === ""));
}

/** Parse the checklist. Throws if the header or a row's width isn't what USDA documents. */
export function parseChecklist(csv: string): ChecklistRow[] {
  const [header, ...body] = parseCsv(csv.replace(/^﻿/, ""));
  if (!header || header.join("|") !== CHECKLIST_HEADER.join("|")) {
    throw new Error(`Unexpected PLANTS checklist header: ${JSON.stringify(header)}. Expected ${JSON.stringify(CHECKLIST_HEADER)}.`);
  }
  return body.map((r, i) => {
    const [symbol, synonymSymbol, scientificNameWithAuthor, commonName, family] = r;
    if (r.length !== CHECKLIST_HEADER.length || symbol === undefined || synonymSymbol === undefined || scientificNameWithAuthor === undefined || commonName === undefined || family === undefined) {
      throw new Error(`PLANTS checklist row ${i + 2} has ${r.length} fields, expected ${CHECKLIST_HEADER.length}: ${JSON.stringify(r)}`);
    }
    return { symbol, synonymSymbol, scientificNameWithAuthor, commonName, family };
  });
}

function tokens(name: string): string[] {
  return name.trim().split(/\s+/).filter((t) => t !== "");
}

/** A lowercase name word: an epithet, maybe with a joined hybrid sign (`×word`). */
const EPITHET = /^×?[a-z][a-z-]*$/;
const HYBRID_SIGN = new Set(["×", "x"]);
const RANKS: Readonly<Record<string, string>> = { "var.": "var.", "ssp.": "ssp.", "subsp.": "ssp.", "f.": "f." };
/**
 * Lowercase author words, never epithets: `ex` / `non` after an author's `f.`
 * ("Hook. f. ex Hemsl."), and particles after a genus ("Dacrycarpus (Endl.) de Laub.", "Eragrostis von Wolf").
 */
const NOT_EPITHET = new Set(["ex", "non", "de", "von", "van"]);

/**
 * A name without authors, the way the GBIF name parser and TNRS compare names.
 * `hybrid formula` (`Rubus bifrons × laciniatus`, `Sorghum bicolor var. bicolor
 * × bicolor var. sudanense`) never equals a species or an infraspecific name.
 */
export interface CanonicalName {
  rank: "genus" | "species" | "infraspecific" | "hybrid formula";
  genus: string;
  /** Unset for a genus-level name. A nothospecies keeps its sign: `×uplandicum`. */
  epithet?: string;
  canonical: string;
}

/**
 * Parse our names and USDA checklist names the same way: drop `(...)`, `[...]`,
 * and quoted cultivar epithets `'...'`; token 1 is the genus; the next
 * lowercase token is the epithet (a standalone `×` or `x` joins the word after
 * it); the last `var.` / `ssp.` / `subsp.` / `f.` followed by a lowercase
 * epithet is the infraspecific rank (`subsp.` is written `ssp.`). Any later
 * standalone `×` or `x` makes it a hybrid formula; a joined `×ashei` doesn't.
 */
export function canonicalName(name: string): CanonicalName {
  const t = tokens(
    name
      .replace(/\([^)]*\)/g, " ")
      .replace(/\[[^\]]*\]/g, " ")
      .replace(/(^|\s)'[^']*'/g, " "),
  );
  const genus = t[0] ?? "";
  let epithet: string;
  let next: number;
  const a = t[1];
  const b = t[2];
  if (a !== undefined && HYBRID_SIGN.has(a) && b !== undefined && EPITHET.test(b)) {
    epithet = `×${b}`;
    next = 3;
  } else if (a !== undefined && EPITHET.test(a) && !NOT_EPITHET.has(a)) {
    epithet = a;
    next = 2;
  } else {
    return { rank: "genus", genus, canonical: genus };
  }
  const species = `${genus} ${epithet}`;

  if (t.slice(next).some((x) => HYBRID_SIGN.has(x))) {
    return { rank: "hybrid formula", genus, epithet, canonical: t.map((x) => (HYBRID_SIGN.has(x) ? "×" : x)).join(" ") };
  }

  let infra: string | undefined;
  for (let i = next; i < t.length - 1; i++) {
    const rank = RANKS[t[i]!];
    const word = t[i + 1]!;
    if (rank && EPITHET.test(word) && !NOT_EPITHET.has(word)) infra = `${rank} ${word}`;
  }
  return infra ? { rank: "infraspecific", genus, epithet, canonical: `${species} ${infra}` } : { rank: "species", genus, epithet, canonical: species };
}

/** Rows whose canonical genus and epithet equal those of `scientificName` (any rank below them is kept, for the snapshot). */
export function binomialRows(rows: readonly ChecklistRow[], scientificName: string): ChecklistRow[] {
  const q = canonicalName(scientificName);
  if (q.epithet === undefined) return [];
  return rows.filter((r) => {
    const n = canonicalName(r.scientificNameWithAuthor);
    return n.genus === q.genus && n.epithet === q.epithet;
  });
}

export type MatchStatus = "accepted" | "synonym" | "misapplied";

export type SymbolMatch = { ok: true; symbol: string; status: MatchStatus } | { ok: false; error: string };

/**
 * Our scientific name → the accepted USDA symbol. Candidates are the rows
 * whose canonical name equals ours; their "Symbol" column is always the
 * accepted symbol. One symbol is a match. Several symbols match only if
 * exactly one of them comes from an accepted row (a homonym such as
 * "Monarda fistulosa Sims, nom. inq." loses to the accepted name). A
 * genus-level name is not matched: USDA matches species.
 */
export function matchSymbol(rows: readonly ChecklistRow[], scientificName: string): SymbolMatch {
  const q = canonicalName(scientificName);
  if (q.rank === "genus") return { ok: false, error: `"${scientificName}" is a genus-level name (cultivar group); USDA matches species.` };
  const candidates = rows.filter((r) => canonicalName(r.scientificNameWithAuthor).canonical === q.canonical);
  const symbols = [...new Set(candidates.map((r) => r.symbol))].sort();
  if (symbols.length === 0) return { ok: false, error: `No USDA PLANTS checklist row for "${scientificName}".` };
  let symbol = symbols[0]!;
  if (symbols.length > 1) {
    const accepted = [...new Set(candidates.filter((r) => r.synonymSymbol === "").map((r) => r.symbol))];
    if (accepted.length !== 1) return { ok: false, error: `"${scientificName}" matches several USDA PLANTS symbols: ${symbols.join(", ")}.` };
    symbol = accepted[0]!;
  }
  const own = candidates.filter((r) => r.symbol === symbol);
  const status: MatchStatus = own.some((r) => r.synonymSymbol === "")
    ? "accepted"
    : own.some((r) => tokens(r.scientificNameWithAuthor).includes("auct."))
      ? "misapplied"
      : "synonym";
  return { ok: true, symbol, status };
}

export interface ResolvedPlant {
  plant: Plant;
  symbol: string;
  status: MatchStatus;
}

export interface SkippedPlant {
  unit: Plant["id"];
  query: string;
  reason: string;
}

/** Match every plant; the ones USDA can't match are skipped with a reason instead of failing the run. */
export function resolvePlants(plants: readonly Plant[], rows: readonly ChecklistRow[]): { resolved: ResolvedPlant[]; skipped: SkippedPlant[] } {
  const resolved: ResolvedPlant[] = [];
  const skipped: SkippedPlant[] = [];
  for (const plant of plants) {
    const m = matchSymbol(rows, plant.scientificName);
    if (m.ok) resolved.push({ plant, symbol: m.symbol, status: m.status });
    else skipped.push({ unit: plant.id, query: plant.scientificName, reason: m.error });
  }
  return { resolved, skipped };
}
