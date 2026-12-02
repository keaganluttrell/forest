# 006: USDA PLANTS for all 20 plants, plus three data fixes

**Status:** done
**Size:** large (importer, snapshot, catalog data, maybe the golden). Built in three parts, one commit each: 006a, 006b, 006c.
**Stops:** 1 plan approval; 2 import approval (before 006b); 3 review of the mapped values; 4 golden regeneration (only if a height changes).

## Goal
Every catalog plant that USDA PLANTS covers gets its symbol and Characteristics from the snapshot, and the plants USDA can't match are reported and skipped instead of crashing the fetch. Then fix three sourced data issues: false indigo's toxicity, yarrow's deer trait, and mature heights.

## Out of scope
- GloBI, fauna, GBIF keys, new plants.
- Importing more USDA fields (toxicity, palatability, height). The fixes in 006c are hand edits that cite a source.
- Domain type changes. `src/domain/*.ts` types are unchanged; only `vocabulary.ts` meaning text may change.
- Renaming any `scientificName`.
- Hand overrides of USDA values (plan 002's merge rule stays: a conflicting hand value fails the load).

## Type changes
None in `src/domain/`. In the adapter, `checklist.ts` gains a parsed-name type (internal) and a pure `resolvePlants` result type.

## Findings (planning check, 2026-12-02)
Run against the cached checklist (Last-Modified 29 May 2025) with today's `matchSymbol`, and a read-only peek at `PlantProfile`. **The builder must not copy these into data.** They are the expected output to review at stop 3.

**Why the fetch aborts today.** `fetch.ts` throws on the first `matchSymbol` failure, so the run dies at thornless blackberry and never reaches the rest. Three plants fail, not two:

| Plant | Our name | Today | Cause | After 006a |
|---|---|---|---|---|
| thornless-blackberry | Rubus (Arkansas thornless cultivars) | no row | Genus plus an informal cultivar note. USDA has only `Rubus L.` (RUBUS, genus, `HasCharacteristics: false`) | Skipped and reported: genus-level name |
| comfrey | Symphytum × uplandicum | no row | USDA writes the nothospecies as `Symphytum ×uplandicum Nyman (pro sp.)`, with × against the epithet (ICN H.3A.1). Ours has a space, so token 2 is `×` | SYUP, accepted, symbol only (no Characteristics) |
| wild-bergamot | Monarda fistulosa | 2 symbols | Homonym: `Monarda fistulosa Sims, nom. inq.` is a synonym under MOBR2; `Monarda fistulosa L.` is accepted MOFI | MOFI, accepted (decision 1) |

The other 17 already resolve to one symbol: DIVI5, CAMO83, JUNI, MORU2, ASTR, AMAR3, MAPU (misapplied), PRAM, SANIC4 (synonym: USDA files *Sambucus canadensis* under *S. nigra* ssp. *canadensis*), LIBE3, AMFR, ACMI2, TRRE3, FRVI, HETU, PAIN6, VIRO3. None of the 20 names has an infraspecific rank.

**What the 14 new plants return** (profile peek; values are species rows only):

| Plant | Symbol | Characteristics | Shade (mapped) | N-fix | Bloom | USDA height vs ours | USDA toxicity | USDA browse |
|---|---|---|---|---|---|---|---|---|
| chinese-chestnut | CAMO83 | yes | intolerant | none | Mid Spring | 50 / 45 | None | Low |
| red-mulberry | MORU2 | yes | tolerant | none | Early Spring | 70 / 35 | None | Low |
| serviceberry | AMAR3 | yes | tolerant | none | Mid Spring | 36 / 20 | None | Low |
| american-plum | PRAM | yes | intolerant | none | Mid Spring | 24 / 15 | Slight | Medium |
| elderberry | SANIC4 | yes | intolerant | none | Spring | **7 / 10** | None | Medium |
| spicebush | LIBE3 | yes | intermediate | none | Mid Spring | 12 / 9 | None | Medium |
| comfrey | SYUP | **no** | | | | | | |
| wild-bergamot | MOFI | yes | intermediate | none | Summer | 4.9 / 3 | None | Medium |
| white-clover | TRRE3 | yes | intolerant | high | Late Spring | 0.5 / 0.5 | **Slight** | High |
| wild-strawberry | FRVI | **no** | | | | | | |
| jerusalem-artichoke | HETU | yes | intermediate | none | Late Summer | 9.8 / 8 | None | High |
| maypop | PAIN6 | **no** | | | | | | |
| muscadine | VIRO3 | yes | intermediate | none | Late Spring | 30 / 8 (vine length vs trellis) | None | High |
| thornless-blackberry | (skipped) | | | | | | | |

So the fetch adds 13 symbols, 9 with Characteristics. Comfrey, wild strawberry, and maypop join apple as symbol-only. No hand values exist in `units.ts` for the USDA fields, and white clover's `high` agrees with its `nitrogen-fixer` trait, so `enrich` and `validateCatalog` should pass.

**Other things found.**
- Bloom seasons look off for Middle TN on a few plants: chestnut Mid Spring → Apr (flowers in June), elderberry Spring → Mar–May (late May–June), red mulberry Early Spring → Mar. Nothing uses `bloomMonths` except the CLI. See decision 4.
- White clover: USDA Toxicity "Slight", and its `cautions` is empty. CLAUDE.md requires toxicity. See decision 5.
- `deer-resistant` is defined in `vocabulary.ts` as USDA "Palatable Browse Animal: Low". Yarrow is Medium, so it breaks our own mapping. Rutgers E271 rates *Achillea millefolium* "Seldom Severely Damaged" (B). Serviceberry is USDA Low but deer browse it hard, so USDA browse isn't a deer-damage rating.
- False indigo: USDA Toxicity "Slight" is already in the committed snapshot (AMFR). NC State's Plant Toolbox has no toxicity entry. ASPCA wasn't confirmed while planning. Its "false indigo" may mean *Baptisia*, a different genus.
- Heights: `heightFt` is a top-level field, not in `growth`. The sim uses it for shadows, so changing it for any plant on the example site changes the golden. The golden loads `tsCatalogSource` only, so the USDA fetch itself can't change it.

## Steps

### 006a: name parsing and skip-on-ambiguity (no data change)
1. **`checklist.ts`: one canonical-name parser for both our names and USDA rows.** This follows the GBIF name parser and TNRS: compare canonical names, without authors.
   - Strip `(...)`, `[...]`, and quoted cultivar epithets `'...'`. That removes authors in parentheses, `[unnamed hybrid]`, and ICNCP cultivar names.
   - Token 1 is the genus.
   - The epithet is the next token if it is lowercase. If the next token is a standalone `×` or `x` followed by a lowercase word, join them to `×word` (the nothospecies).
   - If a `×` comes after the epithet, the name is a hybrid formula (`Rubus bifrons × laciniatus`). It never equals a species.
   - Infraspecific: take the last `var.` / `ssp.` / `subsp.` / `f.` that is followed by a lowercase epithet, and normalize `subsp.` to `ssp.`. An author such as `L. f.` is no longer mistaken for a rank, which closes plan 002's caveat.
   - Result: rank `genus | species | infraspecific`, plus the canonical string.
2. **`matchSymbol`:**
   - A genus-level query returns `ok: false` with "genus-level name (cultivar group); USDA matches species" (decision 2).
   - Otherwise, the candidates are the rows whose canonical name equals the query's.
   - One symbol is a match.
   - Several symbols: if exactly one candidate is an accepted row (empty Synonym Symbol), use it (decision 1). Otherwise return `ok: false`.
   - Status logic is unchanged.
   - `binomialRows` (what the snapshot stores) compares canonical genus and epithet, so the comfrey rows are kept.
3. **Pure `resolvePlants(plants, rows) → { resolved, skipped: {unit, query, reason}[] }`** in `checklist.ts`. `fetch.ts` uses it: it skips and logs instead of throwing, prints a "Skipped N plants" report at the end, and still writes the snapshot. Network errors, shape errors, and profile mismatches still abort, as in plan 002.
4. **Tests** (synthetic `Testus` rows, as in plan 002), in `test/adapters/usda-plants.test.ts`:
   - Hybrid: `Testus × hybridus`, `Testus ×hybridus`, and `Testus x hybridus` all match a `Testus ×hybridus Auth. (pro sp.)` row.
   - A hybrid-formula row (`Testus plantus × other [unnamed hybrid]`) doesn't match `Testus plantus`.
   - A cultivar group (`Testus (Some cultivars)`) and a bare genus are `ok: false` with the genus-level reason, even when a `Testus L.` row exists.
   - A cultivar epithet (`Testus plantus 'Red'`) matches the species.
   - Infraspecific: `Testus plantus subsp. minor` matches the `ssp. minor` row and not the species. A `Testus plantus L. f.` row counts as the species.
   - Homonym: an accepted row wins over a `Sims, nom. inq.` synonym row with another symbol. Two accepted rows are still ambiguous.
   - Skip-on-ambiguity: `resolvePlants` with one ambiguous plant and one good plant returns one resolved and one skipped (with its reason), and doesn't throw.
   - All existing tests pass unchanged, and the committed snapshot still loads.
5. `npm run verify`. The golden and the snapshot are untouched (`git diff -- data test/golden.test.ts.snapshot` is empty). Commit 006a.

**STOP 2: import approval.** Tell the user, and wait:
- *Data:* `PlantProfile` and `PlantCharacteristics` JSON for 13 more symbols (CAMO83, MORU2, AMAR3, PRAM, SANIC4, LIBE3, SYUP, MOFI, TRRE3, FRVI, HETU, PAIN6, VIRO3), plus a re-fetch of the 6 already there. The checklist is already cached (29 May 2025) and is reused.
- *From:* `https://plantsservices.sc.egov.usda.gov/api/` (`PlantProfile?symbol=`, `PlantCharacteristics/{Id}`), the undocumented backend of plants.usda.gov.
- *License:* not copyrighted, free for any use (PLANTS Help); CC0 1.0 per data.gov. Cite: Natural Resources Conservation Service. PLANTS Database. https://plants.usda.gov. Accessed <date>.
- Approving this plan does **not** approve the import, unless the user says so in the same message.

### 006b: fetch and review
6. Run `npm run usda:fetch` where there is network access. The skip report must list only thornless-blackberry.
7. **STOP 3: value review.** Show the mapped values next to the Findings table, and flag any difference (a symbol, a missing plant, a new label, `HasCharacteristics`). Also flag bloom values that disagree with a regional source. Wait for "go" (plan 002 step 6 precedent). The 6 existing plants must come out unchanged.
8. **Data notes** in `units.ts` (hand notes, like apple's):
   - elderberry: matched as a synonym of *S. nigra* ssp. *canadensis* (SANIC4).
   - comfrey, wild-strawberry, maypop: USDA has no Characteristics, so symbol only.
   - thornless-blackberry: no USDA match (cultivar group; USDA has only genus *Rubus*, with no Characteristics).
9. **Integration tests** on the real snapshot:
   - The 19 named plants have a `usdaSymbol`; thornless-blackberry has none.
   - wild-bergamot is MOFI and accepted; comfrey is SYUP and accepted; elderberry is SANIC4 via synonym.
   - comfrey, wild-strawberry, and maypop have no USDA properties.
   - white-clover is `nitrogenFixation: "high"` and still validates.
   - The existing biology guards still pass.
10. **Docs:**
    - `learn/09`, "Matching a name to a symbol": canonical names; hybrids (×); cultivar groups and genus names skipped; infraspecific ranks; homonyms; the skip report.
    - `learn/09`, "Refreshing": the skip report.
    - `learn/09`: the list of symbol-only plants.
    - `resources/flora.md`: the access date.
11. `npm run verify`, then commit 006b with the snapshot.

### 006c: data fixes (each cites a source in the plant's `cautions` or `notes`)
12. **False indigo toxicity.**
    - Check ASPCA's lists for *Amorpha* (not *Baptisia*), and check a university extension.
    - Add a caution citing what supports it, at minimum USDA PLANTS Toxicity "Slight" (from the snapshot).
    - If ASPCA doesn't list it, say "not on the ASPCA list (checked <date>)". Don't invent symptoms.
12b. **Stop 3 review flags** (added 2026-12-02 after the stop 3 review). Each one needs a regional source (a university extension, Missouri Botanical Garden, NC State, ASPCA); where no source supports a flag, say so and change nothing:
   - Middle TN bloom notes (decision 4) for chestnut, red mulberry, elderberry, spicebush and serviceberry. Check white clover and Jerusalem artichoke too.
   - A red mulberry caution for the unripe fruit and the sap.
   - A spicebush note: USDA shade "Medium" vs our deep-shade minLight 0.2.
   - Confirm the elderberry and muscadine cautions against a toxicity source, since USDA says "None".
13. **Yarrow deer trait:** apply decision 3, and record the sources in the yarrow notes.
14. **Heights.** Make a table for every plant: ours, USDA, and one regional range (Missouri Botanical Garden Plant Finder or NC State Plant Toolbox). Apply decision 6. Expected: every value we have sits inside the regional range, so none change. Where USDA differs a lot (muscadine, mulberry, serviceberry), add a one-line note.
15. **If any `heightFt` changes for a plant on the example site:** STOP 4. Use plan 005's B2 precedent: a scratchpad diff of the old vs the new golden output, user approval, then regenerate once. Update the header in `golden.test.ts` and the golden section in `learn/08`. If nothing changes, the golden must be byte-identical.
16. **Docs:**
    - `vocabulary.ts` `heightFt` meaning: say it's the Middle TN typical value, not imported, and that USDA's national figure is often taller.
    - `vocabulary.ts` `deer-resistant` meaning, if decision 3 changes it.
    - `learn/09`: one line on heights.
17. `npm run verify`, then the `verify` agent. Mark this plan `Status: done` in the 006c commit.

## Done when
- [x] `npm run verify` passes after each part, offline (`git grep -n "fetch(" src/adapters/usda-plants` shows only `fetch.ts`).
- [x] Tests added for: the hybrid × (spaced, joined, and `x`), hybrid formula, cultivar group and genus, cultivar epithet, infraspecific and `L. f.`, homonym accepted-wins, two accepted rows still ambiguous, `resolvePlants` skip-on-ambiguity, and the real-snapshot checks in step 9.
- [x] `git grep -n usdaSymbol src/adapters/ts-catalog` finds only the existing comment at `units.ts:8` (no data sets it).
- [x] `npm run catalog -- show wild-bergamot` prints `USDA PLANTS MOFI`.
- [x] 006a: `git diff -- data test/golden.test.ts.snapshot` is empty.
- [x] Golden is unchanged, or regenerated once after STOP 4 approval.
- [x] Each 006c fix cites its source. Where no source supports one, that's stated rather than invented.
- [x] Docs updated: `learn/09-catalog-model.md`, `resources/flora.md`, `vocabulary.ts` (meaning text), and `learn/08` only if the golden changes.
- [x] STOP 2 and STOP 3 approvals recorded below.
- [x] `verify` agent: PASS (minor wording findings fixed before commit).

Checks: `npm run check` while building; `npm run verify` at the end of each part. There is no linter.

## Open questions for review
1. **Homonyms (wild bergamot).**
   - *Precedent:* GBIF and TNRS separate homonyms by author and otherwise prefer the accepted name.
   - *Recommendation:* (a). It needs no type change, and an accepted row for our exact name is what we mean.
   - *Options:* (a) accepted-wins when exactly one candidate is accepted; (b) add an author to catalog names (a domain type change); (c) skip wild bergamot.
2. **Genus-only and cultivar-group names (thornless blackberry).**
   - *Precedent:* GBIF reports these as a `HIGHERRANK` match, and most species-level importers reject them.
   - *Recommendation:* (a). RUBUS has no Characteristics, so a genus symbol would add only a misleading ID.
   - *Options:* (a) skip and report; (b) set the genus symbol RUBUS, symbol only.
3. **Yarrow `deer-resistant`.**
   - *Precedent:* the project names properties after USDA Characteristics. Extension deer ratings (Rutgers E271) measure garden deer damage directly.
   - *Recommendation:* (a). It keeps our own vocabulary consistent and still tells the reader what Rutgers says.
   - *Options:* (a) drop the trait and note both sources (USDA Medium; Rutgers "Seldom Severely Damaged"); (b) keep the trait and re-source `deer-resistant` in `vocabulary.ts` to Rutgers A–B. Pawpaw would then need a Rutgers check too. (c) Leave it as it is (contradicts `vocabulary.ts`).
4. **USDA bloom seasons that are off for Middle TN** (chestnut, elderberry, mulberry).
   - *Precedent:* plan 002 accepted the lossy national season → month table.
   - *Recommendation:* (a). Nothing uses bloom but the CLI, and the limits are already documented.
   - *Options:* (a) import as is, plus a hand note with the TN bloom time and its source; (b) add an override list (breaks the merge rule); (c) stop importing bloom.
5. **White clover toxicity** (a fourth gap found here).
   - *Precedent:* CLAUDE.md says to always record toxicity.
   - *Recommendation:* (a). It's one line, done the same way as step 12.
   - *Options:* (a) add a sourced caution in 006c; (b) leave it for a later plan.
6. **Heights.**
   - *Precedent:* CLAUDE.md asks for Middle TN typical values, and plan 002 chose to keep ours.
   - *Recommendation:* (a). That likely means no golden change.
   - *Options:* (a) change a value only if it falls outside a regional range, and note USDA's figure where it differs a lot; (b) adopt USDA's heights (changes the golden; USDA's are national); (c) leave them as they are, with no notes.

## Decisions and changes
Approved 2026-12-02 (user replied "go") with the planner's six picks:
1. Wild bergamot uses the accepted name when exactly one matching row is accepted.
2. Thornless blackberry, a genus-only name, is skipped and reported.
3. Yarrow drops `deer-resistant` and notes both sources.
4. Bloom seasons that are wrong for Middle TN are imported as they are, plus a sourced local note.
5. White clover gets a sourced toxicity caution.
6. A height changes only if it falls outside a regional range.

This approval does **not** cover the import (STOP 2). `npm run usda:fetch` waits for the user's separate approval.

STOP 2 (import) approved 2026-12-02: the user replied "go". `npm run usda:fetch` ran the same day: the snapshot says `retrieved: 2026-12-02`, reused the cached checklist (Last-Modified 29 May 2025), and holds 19 plants.

Learned while building 006a:
- One existing test changed. "zero or several symbols is an error" used an accepted row plus an `auct.` row with another symbol. Under decision 1 the accepted row wins, so that case now matches. The test's "several" case now uses two accepted rows. Every other existing test is unchanged.
- A hybrid formula is any standalone `×` (or `x`) token after the epithet, so infraspecific formulas such as `Sorghum bicolor var. bicolor × bicolor var. sudanense` (SOBI5), and the Phragmites and Platanthera rows, never match a variety. A joined `×epithet` later in the name, as in `Quercus ashei Sterrett, nom. illeg., non Quercus ×ashei Trel.`, doesn't count, so that row is still the species. The parser returns a fourth rank, `hybrid formula`. (Changed after verify: the first build only counted a `×` right after the epithet.)
- `de`, `von`, and `van` right after a genus are author particles, not epithets (`Dacrycarpus (Endl.) de Laub.`, `Eragrostis von Wolf`).
- `f.` followed by `ex` or `non` is an author (`Hook. f. ex Hemsl.`, 32 rows in the checklist), not a forma.
- The `learn/09` text for matching and the skip report moved into 006a, since the behavior changed there. The symbol-only list and `resources/flora.md` stay in 006b.
- Stop 3 review: on 2026-12-02 the user reviewed the mapped values and replied "go" to commit 006b as fetched. The flags from the review became step 12b in 006c. package-lock.json (engines.node >=22, matching package.json) goes in the 006b commit.
- Stop 4: on 2026-12-02 the user reviewed the maypop golden diff (heightFt 15 → 8, UT Extension 6–8 ft and UF/IFAS 5–10 ft) and replied "go". The golden was regenerated once and checked line by line against the reviewed output.
- Not sourced, left unchanged: comfrey height (3 ft; the only figure found is RHS, UK, 1.5–2.5 m), thornless blackberry height (5 ft; Arkansas FSA6105 gives only a pruning height). Missouri Botanical Garden pages failed with a TLS error, so NC State and UT Extension were used. Both heights are marked as rough guesses in their notes.
- Bloom checks for white clover (USDA May vs NC State "Spring, Summer") and Jerusalem artichoke (USDA Aug vs NC State "August to September") agree, so no note was added.
- The UF/IFAS 5–10 ft maypop figure was dropped: neither the verify agent nor the coordinator could load the page. UT Extension's 6–8 ft supports 8 ft alone.
