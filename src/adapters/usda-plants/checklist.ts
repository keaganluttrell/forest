/**
 * The Complete PLANTS Checklist (plantlst.txt): parse it and match our
 * scientific names to USDA symbols. Pure functions: no file or network access.
 */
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
  return name.trim().split(/\s+/);
}

/** Rows whose first two name tokens equal the binomial of `scientificName`. */
export function binomialRows(rows: readonly ChecklistRow[], scientificName: string): ChecklistRow[] {
  const [genus, species] = tokens(scientificName);
  return rows.filter((r) => {
    const [g, s] = tokens(r.scientificNameWithAuthor);
    return g === genus && s === species;
  });
}

const INFRASPECIFIC = new Set(["var.", "ssp.", "subsp.", "f."]);

export type MatchStatus = "accepted" | "synonym" | "misapplied";

export type SymbolMatch = { ok: true; symbol: string; status: MatchStatus } | { ok: false; error: string };

/**
 * Our scientific name → the accepted USDA symbol. Uses the species-level rows
 * for the binomial (no var./ssp./subsp./f.), and their "Symbol" column, which
 * is always the accepted symbol. Exactly one symbol is a match; zero or
 * several is an error.
 */
export function matchSymbol(rows: readonly ChecklistRow[], scientificName: string): SymbolMatch {
  const species = binomialRows(rows, scientificName).filter((r) => !tokens(r.scientificNameWithAuthor).some((t) => INFRASPECIFIC.has(t)));
  const symbols = [...new Set(species.map((r) => r.symbol))].sort();
  if (symbols.length === 0) return { ok: false, error: `No USDA PLANTS checklist row for "${scientificName}".` };
  if (symbols.length > 1) return { ok: false, error: `"${scientificName}" matches several USDA PLANTS symbols: ${symbols.join(", ")}.` };
  const symbol = symbols[0]!;
  const status: MatchStatus = species.some((r) => r.synonymSymbol === "")
    ? "accepted"
    : species.some((r) => tokens(r.scientificNameWithAuthor).includes("auct."))
      ? "misapplied"
      : "synonym";
  return { ok: true, symbol, status };
}
