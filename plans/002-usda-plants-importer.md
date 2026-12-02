# 002: USDA PLANTS importer (the 6 slice plants)

**Status:** done
**Size:** large

## Goal
Fill `externalIds.usdaSymbol`, `shadeTolerance`, `nitrogenFixation`, and `bloomMonths` for the slice's plants from real USDA PLANTS data, through a new `usda-plants` adapter behind the existing `CatalogSource` port. No value is typed in by hand. Symbols and properties are computed at load time from a committed raw snapshot.

## Out of scope
- New species. The slice stays at 9 units (6 plants, 3 animals). The animals aren't in PLANTS, so their `externalIds` stay `{}`.
- Importing any other USDA field (height, pH, drought, toxicity, palatability, native status, fruit period). Disagreements found while planning are listed under "Follow-ups". They are not changed here.
- GloBI importer, GBIF keys, the fauna catalog, going wide on species: later plans.
- `src/types.ts` and `src/sim/`.
- Per-field provenance on units. The catalog gets one `Source` entry, and the CLI labels these fields as coming from USDA.

## Type changes
None. `src/types.ts` and the domain types don't change. `Plant` already has `shadeTolerance`, `nitrogenFixation`, `bloomMonths`, and `externalIds.usdaSymbol`.

## Findings: what USDA PLANTS actually serves (checked 2026-12-01)

**How the data is obtained today**
- **Documented download:** the [Downloads page](https://plants.usda.gov/downloads) offers the *Complete PLANTS Checklist* ([plantlst.txt](https://plants.usda.gov/DocumentLibrary/Txt/plantlst.txt), 6.6 MB, quoted CSV: `Symbol, Synonym Symbol, Scientific Name with Author, Common Name, Family`, Last-Modified 29 May 2025). It has names and symbols only. **There is no Characteristics download.**
- **Characteristics:** available only through the backend the Angular site calls, `https://plantsservices.sc.egov.usda.gov/api/` (base URL from [assets/config.json](https://plants.usda.gov/assets/config.json)). Endpoints used: `PlantProfile?symbol=ASTR` (numeric `Id`, `AcceptedId`, `HasCharacteristics`) and `PlantCharacteristics/{Id}` (rows of `PlantCharacteristicName`, `PlantCharacteristicValue`, `PlantCharacteristicCategory`, `CultivarName`). It needs no key, but **it is undocumented**: there's no OpenAPI or swagger (`/swagger` and `/api/swagger` return 404), no versioning, and no stability promise. It isn't marked deprecated either; nothing about it is published.
- **Legacy path is gone:** data.gov's [PLANTS record](https://catalog.data.gov/harvest_record/0af79148-cae3-43c3-8b3e-9d1f6ba1ec99/raw) (modified 2022-12-07) still points to `plantsorig.sc.egov.usda.gov`, which no longer resolves. The old Advanced Search download is retired.
- **Definitions:** [PLANTS Help Document](https://plants.usda.gov/DocumentLibrary/Pdf/PLANTS_Help_Document.pdf) (March 2021), "Conservation Plant Characteristics". It says to treat the values as approximations that apply nationwide.

**Field names and values vs `vocabulary.ts`**

| Our field | vocabulary.ts says | Real USDA | Correction |
|---|---|---|---|
| `shadeTolerance` | "Shade Tolerance" | Name ✓. Documented values `Intolerant, Intermediate, Tolerant` ✓ match our union. **Quirk:** `PlantCharacteristics/{id}` returns `Low/Medium/High`, *inverted*: High = Intolerant, Low = Tolerant (checked by comparing it with the Characteristics Search buckets in `characteristicSearchFilterResults`: 6 plants per bucket plus our 5, all consistent; walnut is "High" in the profile and "Intolerant" in search). | Meaning text unchanged. The adapter maps both label sets explicitly, and a test locks the mapping. |
| `nitrogenFixation` | "Nitrogen Fixation" | ✓ `None, Low, Medium, High` = our `Level`. Thresholds: Low <85, Medium 85–160, High >160 lb N/acre/yr | Add the thresholds to `meaning`. |
| `bloomMonths` | "Bloom Period" | Name ✓, but the **values are seasons**, not months: `Spring, Early/Mid/Late Spring, Summer, Early/Mid/Late Summer, Fall, Winter, Late Winter, Indeterminate`. It records the season of *most* bloom, nationwide. | `meaning`: say it is derived from a USDA season through a season→month table (lossy). |
| `produces` | "Fruit/Seed Period Begin/End" | Two fields with season values (`Spring, Summer, Fall, Winter, Year Round`). They mark when fruit is "visually obvious", not harvest time. Pawpaw is Spring–Summer, which is wrong for a TN harvest (Aug–Sep). | `meaning`: "related, not imported". |
| `zones` | "Temperature, Minimum (°F)" | Name ✓. The value is the lowest temperature in the plant's historical range, not a zone. | `meaning`: say a zone would be derived from it. Not imported. |
| `heightFt` | "Height, Mature (feet)" | ✓ as the API spells it. The Help doc and Characteristics Search call it "Height at Maturity (feet)". | None (optionally note the alias). |
| `deer-resistant` | "Palatable Browse Animal: Low" | ✓ name and values `Low, Medium, High`. | None. |
| header comment | "Confirm them against the real data…" | | Replace with "Confirmed against USDA PLANTS on 2026-12-01" plus the URLs. |

Plan 001's table (not code) wrote "pH Minimum/Maximum". The real names are `pH, Minimum` and `pH, Maximum`. Nothing in the code uses them.

**What the six plants return** (planning check only. The builder must not copy these into data; they are the expected output to review in step 6)

| Unit | Checklist row matched | Symbol | Characteristics | shade | N-fix | Bloom Period → months |
|---|---|---|---|---|---|---|
| american-persimmon | Diospyros virginiana L. | DIVI5 | yes | tolerant | none | Late Spring → [5] |
| black-walnut | Juglans nigra L. | JUNI | yes | intolerant | none | Late Spring → [5] |
| pawpaw | Asimina triloba (L.) Dunal | ASTR | yes | tolerant | none | Mid Spring → [4] |
| apple | *Malus domestica auct. non Borkh.* (synonym MADO4, a misapplied name) | **MAPU** (*Malus pumila* Mill.) | **none** | – | – | – |
| false-indigo | Amorpha fruticosa L. | AMFR | yes (plus cultivar 'Dark Lance' rows, which we ignore) | intolerant | medium | Late Spring → [5] |
| yarrow | Achillea millefolium L. | ACMI2 | yes | intermediate | none | Early Summer → [6] |

**License:** the PLANTS Help says *"Our plant information, including the distribution maps, lists, and text, is not copyrighted and is free for any use."* The live [Help page](https://plants.usda.gov/help) asks for the citation *"Natural Resources Conservation Service. PLANTS Database. https://plants.usda.gov. [date accessed]."* data.gov lists [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Images are licensed separately and are not imported.

## Approach
Raw → parse → map, in the functional-core, imperative-shell pattern from plan 001. Fetching and file reads stay at the edge. Matching and mapping are pure functions, and they re-run on every load, so the symbol is *computed* from raw USDA rows the same way rule-derived edges are computed, never stored.

**Symbol matching (accepted name → symbol):** take the checklist rows whose first two tokens equal our binomial and that have no `var.`, `ssp.`, `subsp.`, or `f.` token. Collect their `Symbol` column (the accepted symbol). Exactly one symbol means a match, recorded as `accepted` (empty Synonym Symbol), `synonym`, or `misapplied` (name contains `auct.`). Zero or several symbols is an error, and no symbol is set. At fetch time, `PlantProfile?symbol=` must echo the same `Symbol` with `AcceptedId === Id`, or the fetch aborts.

**Season → months:** use meteorological seasons (NOAA convention: spring = Mar–May). Early/Mid/Late Spring = 3/4/5, Spring = 3–5, Early/Mid/Late Summer = 6/7/8, Summer = 6–8, Fall = 9–11, Late Winter = 2, Winter = 12, 1, 2, Indeterminate = leave unset.

**Merge rule:** use species rows only (`CultivarName === null`). The adapter sets a field only from USDA. If `units.ts` already has a value that differs, load fails (no silent override). Plants missing from the snapshot are left as they are, so adding a plant offline doesn't break `verify`.

**Raw snapshot:** `data/usda-plants/snapshot.json`, **committed** (about 100 KB, public domain). The cloud container can't reach USDA, so `npm run verify` has to work offline. For each plant it holds the query, the checklist rows for that binomial, a profile subset, and the verbatim characteristics rows, plus `retrieved`, URLs, and the checklist's Last-Modified date. The full 6.6 MB checklist is cached in `data/usda-plants/cache/`, which is gitignored. Nothing is written under `src/domain/`.

## Files
- `src/domain/vocabulary.ts`: the corrections above (meaning text and header only).
- `src/adapters/usda-plants/snapshot.ts`: `UsdaSnapshot` type plus an `isUsdaSnapshot` type guard (no `as`).
- `src/adapters/usda-plants/checklist.ts`: pure `parseChecklist(csv)` (quoted CSV) and `matchSymbol(rows, scientificName)`.
- `src/adapters/usda-plants/map.ts`: pure `usdaProperties(rows)` (shade, both label sets; N-fix; bloom → months) and `enrich(units, snapshot) → { units, errors }`.
- `src/adapters/usda-plants/index.ts`: `usdaPlantsSource(base: CatalogSource): CatalogSource`. It reads the snapshot, enriches, adds the `usda-plants` `Source`, and runs `validateCatalog`.
- `src/adapters/usda-plants/fetch.ts`: the network script. It downloads the checklist (cached), fetches profile and characteristics for each plant in the ts-catalog, checks them, and writes the snapshot (pretty, sorted). It uses Node's `fetch` with a generic User-Agent and adds no dependency.
- `src/adapters/cli/catalog.ts`: use `usdaPlantsSource(tsCatalogSource)`. `show` prints `USDA PLANTS <SYMBOL>: shade …, N-fixation …, bloom …`.
- `package.json`: add `"usda:fetch": "tsx src/adapters/usda-plants/fetch.ts"`.
- `.gitignore`: add `data/usda-plants/cache/`.
- `data/usda-plants/snapshot.json`: new, written by the fetch (step 6 only).
- `test/adapters/usda-plants.test.ts`: new.
- `learn/09-catalog-model.md`, `resources/flora.md`, `CLAUDE.md`: docs (step 8).

## Steps
1. **Vocabulary.** Apply the corrections in the table to `vocabulary.ts`. Run `npm run check`.
2. **Parse and match (pure, tested on synthetic fixtures).** `snapshot.ts` and `checklist.ts`. Tests use made-up rows (e.g. `Testus plantus L.`), not copied USDA data. Cover a quoted CSV field, excluding infraspecific rows, accepted/synonym/misapplied results, and errors on 0 or 2+ symbols.
3. **Map and enrich (pure, tested).** `map.ts`. Tests cover `High`→`intolerant`, `Low`→`tolerant`, `Medium`→`intermediate`, and the documented labels passing through; ignoring cultivar rows; every Bloom Period value → months; `Indeterminate` → unset; a hand-value conflict → error; a plant missing from the snapshot → unchanged.
4. **Fetch script.** Write `fetch.ts` and the npm script. **Do not run it.** It aborts with a clear message on an unexpected JSON shape (through the type guard), a symbol mismatch, or a non-200 response.
5. **STOP: get the user's approval to import.** Tell the user exactly this, and wait:
   - *Data:* the Complete PLANTS Checklist (cached, not committed), plus `PlantProfile` and `PlantCharacteristics` JSON for 6 symbols (committed as `data/usda-plants/snapshot.json`).
   - *From:* `https://plants.usda.gov/DocumentLibrary/Txt/plantlst.txt` and `https://plantsservices.sc.egov.usda.gov/api/` (undocumented backend of plants.usda.gov).
   - *License:* not copyrighted, free for any use (PLANTS Help); CC0 1.0 per data.gov; cite NRCS PLANTS Database with the access date.
   - Approving this plan does **not** approve the import, unless the user says so in the same message.
6. **Import.** Run `npm run usda:fetch`, then review the snapshot diff against the "What the six plants return" table. If anything differs (a symbol, a missing plant, a new label set), stop and report before going on.
7. **Wire up.** `index.ts`, the `Source` entry (`id: usda-plants`, title "USDA NRCS PLANTS Database", url `https://plants.usda.gov`, license "Public domain (not copyrighted, free for any use; CC0 1.0 per data.gov). Cite: Natural Resources Conservation Service. PLANTS Database. Accessed <retrieved>."), and the CLI change. Add integration tests against the committed snapshot (see Done when).
8. **Docs.** In `learn/09`, add a short "Imported data: USDA PLANTS" section: what is imported, symbol matching, the season→month table and its limits, that the values are national approximations, the shade-label quirk, and how to refresh (`npm run usda:fetch`, needs network). Also update "Adding to catalog" (leave the USDA fields unset in `units.ts`). Update the USDA entry in `resources/flora.md` (use, license, citation). Add one line to `CLAUDE.md`: `npm run usda:fetch` refreshes the snapshot and needs network access. `learn/08-modeling.md` is unchanged: this isn't a sim mechanic.
9. **Verify.** Run `npm run verify` and the `verify` agent. Mark this plan `Status: done` in the same commit.

## Done when
- [ ] `npm run verify` passes, offline (tests never call the network; `fetch(` appears only in `fetch.ts`: `git grep -n "fetch(" src/adapters/usda-plants`).
- [ ] Tests added for: CSV parsing, symbol matching (all outcomes), shade label mapping both ways, bloom season→months, cultivar rows ignored, hand-value conflict, and the dependency rule still passing.
- [ ] Integration tests on the real snapshot: each plant's `usdaSymbol` equals `matchSymbol` over its stored checklist rows *and* the stored profile `Symbol`; black walnut is `intolerant` and pawpaw `tolerant` (biology guard against the label inversion); `false-indigo` has `nitrogenFixation: "medium"` and still passes `validateCatalog`; apple has a symbol and no USDA properties; the 3 animals have `externalIds: {}`.
- [ ] The existing test "external ids are never filled in by hand" still passes: `git grep -n usdaSymbol src/adapters/ts-catalog` is empty.
- [ ] `npm run catalog -- show pawpaw` prints a USDA PLANTS line with `ASTR` and `tolerant`.
- [ ] `data/usda-plants/snapshot.json` is committed; `git check-ignore data/usda-plants/cache/plantlst.txt` succeeds.
- [ ] Docs updated: `learn/09-catalog-model.md`, `resources/flora.md`, `CLAUDE.md`, `vocabulary.ts`.
- [ ] Step 5 approval recorded under "Decisions and changes".
- [ ] `verify` agent: PASS.

Checks: `npm run check` while building; `npm run verify` at the end. There is no linter.

## Open questions for review
1. **Use the undocumented API for Characteristics?**
   - *Precedent:* when a government site has no bulk export, importers use the site's own JSON backend and pin a snapshot. The R package `plantr` and the ToolUniverse USDA tool both call this backend.
   - *Recommendation:* yes, with the committed snapshot and a fetch that fails loudly on any shape change.
   - *Options:* (a) as recommended; (b) import symbols only from the documented checklist and skip properties; (c) ask USDA's National Plant Data Team for a bulk export (slow; nothing to build until they reply).
2. **Apple → MAPU?** USDA files "Malus domestica" as a misapplied name under *Malus pumila* Mill., and has no Characteristics for it.
   - *Precedent:* importers follow the database's own synonymy to the accepted ID, and keep the local name.
   - *Recommendation:* set `usdaSymbol: MAPU` (matched `misapplied`), keep `scientificName: "Malus domestica"` (POWO and horticulture use it), and add a note.
   - *Options:* (a) as recommended; (b) no symbol for apple; (c) rename it to *Malus pumila* (clashes with common usage).
3. **Bloom Period (a season) → `bloomMonths`?**
   - *Precedent:* meteorological seasons are the standard month mapping.
   - *Recommendation:* the season→month table in the adapter, so no type change.
   - *Options:* (a) as recommended (lossy: one month for "Late Spring"); (b) add `bloomPeriod` holding USDA's term verbatim (a domain type change, and the checks don't use it yet); (c) don't import bloom.
4. **Snapshot location and commit.**
   - *Precedent:* vendoring small pinned raw data keeps builds reproducible offline.
   - *Recommendation:* commit `data/usda-plants/snapshot.json` and gitignore the 6.6 MB checklist.
   - *Options:* (a) as recommended; (b) commit nothing (`verify` would then need network, which breaks the cloud container); (c) commit the full checklist too (7 MB churn per refresh).
5. **Report the shade-label inversion to USDA?**
   - *Recommendation:* yes, one short email to the PLANTS data steward after the build.
   - *Options:* send it, or skip it. Our adapter handles both label sets either way.

## Follow-ups (found while planning, not changed here)
- **Toxicity:** USDA rates false indigo, black walnut, and yarrow "Slight". False indigo has no toxicity caution in `units.ts`, and CLAUDE.md requires one.
- **Deer:** USDA gives yarrow *Palatable Browse Animal: Medium*, but our unit has `deer-resistant`.
- **Heights:** USDA's national medians are higher than ours: persimmon 55 vs 40, walnut 100 vs 70, pawpaw 25 vs 20, false indigo 15 vs 10, yarrow 3 vs 2. Ours are typical for Middle TN, so keep them, but mention USDA's in notes if wanted.

## Decisions and changes
- **2026-12-01: plan approved by the user**, with the recommended option for every open question:
  1. Use the undocumented `plantsservices` backend for Characteristics, with a committed snapshot and a fetch that fails loudly on any shape change.
  2. Apple: set `usdaSymbol` MAPU (matched `misapplied`), keep `scientificName: "Malus domestica"`, and add a note explaining the misapplied-name synonym.
  3. Bloom: map seasons to months with the fixed meteorological-season table in the adapter. No domain type change.
  4. Commit `data/usda-plants/snapshot.json`; gitignore the full checklist cache.
  5. Email USDA about the shade-label inversion after the build. This is a follow-up for the user; nothing is sent as part of this plan.
- Approving the plan did **not** approve the import (step 5). The build stops after step 4 until the user approves the import.
- **2026-12-01: import approved by the user (step 5).** The step-5 stop listed the data (the Complete PLANTS Checklist, plus `PlantProfile` and `PlantCharacteristics` for the 6 symbols), the sources (`https://plants.usda.gov/DocumentLibrary/Txt/plantlst.txt` and the `https://plantsservices.sc.egov.usda.gov/api/` endpoints), and the license (not copyrighted; CC0 1.0 per data.gov; cite NRCS PLANTS with the access date). The user then replied "you have permission to make the runs".
- **2026-12-01 build, steps 1–4 done; stopped at step 5.** Not run: the fetch. No snapshot written. Left for after the import: step 7 (`index.ts`, `Source` entry, CLI, integration tests on the real snapshot), step 8 (docs, `CLAUDE.md` line), and the apple note from decision 2, which goes into `units.ts` once step 6 confirms the `misapplied` match.
- The type guards follow the API shapes recorded under "Findings". The first `npm run usda:fetch` is their first test against live data; any mismatch aborts before the snapshot is written.
- Matching drops any row with an `f.` token. An author written "L. f." (Linnaeus filius) would be dropped too. If that drops every row, the match fails loudly, so it can't pick a wrong symbol silently. None of the six plants has such an author.
- **2026-12-01 import (step 6).** `npm run usda:fetch` ran where there is network access. Checklist Last-Modified Thu, 29 May 2025 20:49:35 GMT, 93157 rows. It wrote `data/usda-plants/snapshot.json` (120 KB). The results match "What the six plants return":
  - american-persimmon: DIVI5, accepted. Tolerant, N none, bloom [5].
  - black-walnut: JUNI, accepted. Intolerant, N none, bloom [5].
  - pawpaw: ASTR, accepted. Tolerant, N none, bloom [4].
  - apple: MAPU, misapplied. No USDA properties.
  - false-indigo: AMFR, accepted (162 characteristic rows, cultivar rows included). Intolerant, N medium, bloom [5].
  - yarrow: ACMI2, accepted. Intermediate, N none, bloom [6].
  The user reviewed these values and approved going on ("go").
- **Apple finding.** On the live API, MADO4 resolves to MAPU (Id 90101), `HasCharacteristics: false`, and `PlantCharacteristics/90101` returns `[]`. The user chose symbol-only for apple: no hand-entered shade or bloom. The apple note in `units.ts` says so.
- **Steps 7–8 built** on 2026-12-01: `index.ts` (with `loadSnapshot` and `SNAPSHOT_FILE`, which `fetch.ts` now imports), the `usda-plants` `Source` (accessed 2026-12-01), the CLI switch and its USDA line, the real-snapshot tests, the apple note, and the docs.
