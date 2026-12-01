# 001: Domain foundation (one vertical slice)

**Status:** approved
**Size:** large

## Goal
Define the core types of the farm (**Unit → Relationship → Rule → Pattern → Check**) and prove them end to end with a small slice: about 6 plants and 3 animals, insects, or fungi. Follow ports and adapters, so the domain is pure and doesn't care where data comes from or how results are shown.

When this is done, `npm run catalog -- check native-persimmon-guild` prints a report like the [demo's](https://claude.ai/artifact/6EQkopx7qaS7RoBUFXQqZw) checker, built from typed data.

## Out of scope
- Going wide: no more than ~10 units. The full flora catalog comes later, and the fauna catalog after that.
- The existing simulation (`src/sim/`, `src/types.ts`). It stays untouched and keeps working. A later plan moves it onto the new domain.
- Strategy, finance, site layout, UI.
- Site features (ponds, fences, buildings). The design leaves room for them, but they aren't built here.
- **Importing external data** (USDA PLANTS, PFAF, GloBI). This plan only makes the types *ready* for importers. See "Stop point" below.

## Concepts (the CS behind it)

| Farm idea | CS concept | In code |
|---|---|---|
| Plants, animals, insects, fungi | **Nodes** of a graph, as a discriminated union | `Unit = Plant \| Animal \| Fungus` |
| "Pawpaw hosts zebra swallowtail" | **Typed, directed edge** | `Relationship` |
| "Walnut + juglone-sensitive = conflict" | **Inference rule**: a pure function from properties to edges (like Datalog) | `Rule` |
| A guild, a hedgerow | A **set** of nodes | `Pattern` |
| "Has a nitrogen-fixer?" | A **predicate** over the set and its edges | `Check` |
| Where data lives | **Port** (interface) + **adapter** (implementation) | `CatalogSource` |
| Evidence | **Provenance**: each edge cites its source | `Evidence` → `Source` |

**Functional core, imperative shell.** Everything in `src/domain/` is pure functions over plain data: no file reads, no printing, no randomness. Adapters do the I/O at the edges.

## Vocabulary alignment (don't invent what's already defined)

Our names follow established sources, so later importers map cleanly. Each mapping is recorded in `src/domain/vocabulary.ts` and explained in `learn/09-catalog-model.md`.

| Our field / term | Aligned to | Notes |
|---|---|---|
| `layer`, functions (`nitrogen-fixer`, `insectary`, `mulch-maker`, `groundcover`) | *Edible Forest Gardens* layers and plant functions | Same words as the book |
| `shadeTolerance`, `nitrogenFixation`, `phRange`, `bloomMonths`, `heightFt`, `droughtTolerance`, `deerPalatability` | USDA PLANTS Characteristics: *Shade Tolerance*, *Nitrogen Fixation*, *pH Minimum/Maximum*, *Bloom Period*, *Height, Mature*, *Drought Tolerance*, *Palatable Browse Animal* | The USDA field names are from its documentation. Confirm them against the real download before writing the importer |
| `RelationshipKind`: `pollinates`, `eats`, `host-of`, `parasite-of`, `pathogen-of`, `visits-flowers-of` | GloBI interaction types (Relations Ontology) | Middle TN-specific kinds with no GloBI equivalent (`juglone`, `nitrogen`, `mulches`, `decoys`) are marked `local` |
| `Pattern.scale` and kinds (`guild`, `alley-row`, `windbreak`, `silvopasture`, `forest-farming`, `riparian-buffer`) | *Edible Forest Gardens* guild types + USDA NAC's five practices | Guild subtypes: `mutual-support`, `resource-partitioning` |

Each unit carries **external IDs** (USDA PLANTS symbol, GBIF taxon key) so it links to every database. They are **optional and left empty** in this plan. An importer fills them later. We don't type them in from memory, because a wrong ID is worse than none.

## Layout

```
src/domain/            pure core: types and functions only, imports nothing outside domain/
  ids.ts               branded ids: UnitId, SourceId (a plain string can't stand in; a well-formed typo is caught at load)
  vocabulary.ts        our terms → USDA PLANTS / EFG / GloBI terms (data only)
  unit.ts              Unit, Plant, Animal, Fungus, Trait, Product, Month, Layer
  relationship.ts      Relationship, RelationshipKind, Effect, Evidence
  rules.ts             Rule type + the first rules (juglone, nitrogen)
  catalog.ts           Catalog = units + recorded edges; derive(), relationshipsOf()
  pattern.ts           Pattern, Check, Finding; checkPattern()
  checks.ts            the first checks
src/ports/
  catalog-source.ts    interface CatalogSource { load(): Catalog }
src/adapters/
  ts-catalog/          data written as TypeScript (the slice's units, edges, sources)
  cli/                 `npm run catalog`: prints a pattern report
  (later) usda-plants/ importer: USDA PLANTS Characteristics → Plant properties
  (later) globi/       importer: GloBI interactions → Relationships
test/domain/           unit tests for rules, checks, catalog integrity
```

The dependency rule: `domain` imports nothing from `ports` or `adapters`. `ports` import `domain`. `adapters` import both. A test enforces this.

## Type changes
New types only. `src/types.ts` is not changed.

```ts
// ids.ts: branded so a plain string can't be passed by mistake
type UnitId = string & { readonly __brand: "UnitId" };
type SourceId = string & { readonly __brand: "SourceId" };

// unit.ts
type Month = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
type Layer = "canopy" | "sub-canopy" | "shrub" | "herbaceous" | "groundcover" | "root" | "vine";
type Trait =
  | "nitrogen-fixer" | "insectary" | "groundcover" | "mulch-maker"
  | "makes-juglone" | "juglone-sensitive" | "juglone-tolerant"
  | "deer-resistant" | "shade-tolerant" | "needs-partner" | "spreads";
interface Product { what: "fruit" | "nut" | "berry" | "leaf" | "flower" | "tuber" | "mulch"; months: Month[] }

interface ExternalIds { usdaSymbol?: string; gbifTaxonKey?: number }   // filled by importers, never guessed
interface UnitBase { id: UnitId; commonName: string; scientificName: string; native: boolean; traits: Trait[]; notes: string[]; externalIds: ExternalIds }
type Level = "none" | "low" | "medium" | "high";                       // USDA-style relative scale
interface Plant extends UnitBase {
  kind: "plant"; layer: Layer; produces: Product[]; heightFt: number; zones: { min: number; max: number }
  shadeTolerance?: "intolerant" | "intermediate" | "tolerant"           // USDA Shade Tolerance
  nitrogenFixation?: Level                                              // USDA Nitrogen Fixation
  bloomMonths?: Month[]                                                 // USDA Bloom Period
}
interface Animal extends UnitBase { kind: "animal"; group: "insect" | "bird" | "mammal" | "other" }
interface Fungus extends UnitBase { kind: "fungus" }
type Unit = Plant | Animal | Fungus;

// relationship.ts
type RelationshipKind =
  | "host-of" | "pollinates" | "visits-flowers-of" | "eats" | "parasite-of" | "pathogen-of"   // GloBI-aligned
  | "juglone" | "nitrogen" | "mulches" | "decoys";                                           // local
type Effect = "helps" | "harms" | "neutral";
type Evidence =
  | { level: "research" | "extension" | "practitioner"; source: SourceId }
  | { level: "rule"; rule: string };
interface Relationship { from: UnitId; to: UnitId; kind: RelationshipKind; effect: Effect; why: string; evidence: Evidence }

// rules.ts
type Rule = { name: string; apply: (a: Unit, b: Unit) => Relationship | null };

// pattern.ts
type PatternKind = "mutual-support-guild" | "resource-partitioning-guild"
  | "alley-row" | "windbreak" | "silvopasture" | "forest-farming" | "riparian-buffer";
interface Pattern { id: string; name: string; kind: PatternKind; members: UnitId[] }
type Severity = "ok" | "warn" | "conflict";
interface Finding { check: string; severity: Severity; message: string; units: UnitId[] }
type Check = { name: string; run: (members: Unit[], edges: Relationship[]) => Finding[] };

// ports/catalog-source.ts
interface Catalog { units: Unit[]; relationships: Relationship[]; sources: Source[] }
interface Source { id: SourceId; title: string; url?: string; license?: string }  // matches entries in resources/
interface CatalogSource { load(): Catalog }
```

## Steps
1. **Domain types.** Add `ids.ts`, `unit.ts`, `relationship.ts`, `pattern.ts`, and `vocabulary.ts`, plus a test that the files in `domain/` import nothing outside it.
2. **Rules.** Add `rules.ts` with `juglone` (sensitive and tolerant) and `nitrogen`, plus `derive(catalog)`, which returns recorded and derived edges. Test each rule on a positive and a negative pair.
3. **Checks.** Add `checks.ts` with `hasNitrogenFixer`, `hasInsectary`, `hasGroundcover`, `noConflictsInside`, and `partnersNeeded`, plus `checkPattern()`. Test each one.
4. **Port and data adapter.** Add `CatalogSource` and the `ts-catalog` adapter with the slice: persimmon, black walnut, pawpaw, apple, false indigo, and yarrow; zebra swallowtail, white-tailed deer, and parasitoid wasps. Include 3–4 sources taken from `resources/`, and two patterns: *native persimmon guild* and *under a black walnut*.
5. **Integrity tests.** Every relationship endpoint exists, every evidence source exists, there are no duplicate ids, and every plant covers zones 7a–7b.
6. **CLI adapter.** Add `npm run catalog -- check <pattern-id>` and `npm run catalog -- show <unit-id>`.
7. **Docs.** Add `learn/09-catalog-model.md` covering Unit, Relationship, Rule, and Pattern in plain language, plus how to add a unit or a relationship. Update the README layout and CLAUDE.md (the dependency rule).
8. Run `npm run verify`, then the verify agent.

## Stop point
This plan ends **before any external data is imported**. Steps 1–8 use only hand-entered data for the ~9 slice units, with `externalIds` empty. The next plans (USDA PLANTS importer, GloBI importer) need network access to those sites, which this cloud container doesn't have. Stop there and hand back to the user.

## Done when
- [ ] `npm run verify` passes, and the existing sim still runs unchanged
- [ ] Tests for every rule, every check, catalog integrity, and the dependency rule
- [ ] `npm run catalog -- check under-black-walnut` reports the walnut → apple juglone conflict
- [ ] `learn/09-catalog-model.md` written
- [ ] `verify` agent: PASS

## Open questions for review
1. ~~Name: "Unit"?~~ **Decided:** `Unit`. Site features can join later as `Element = Unit | Feature`. Original question: You said "elements of the farm." `Unit` fits living things. Later, site features (pond, fence, existing walnut) could join as `Element = Unit | Feature`. Or should everything be called `Element` from the start?
2. ~~Traits as a closed list?~~ **Decided:** a closed list, with names aligned to USDA PLANTS and *Edible Forest Gardens* (see Vocabulary alignment).
3. ~~Fixed vs per-site facts?~~ **Decided:** skip shade in this slice. Original question: Juglone and nitrogen are true everywhere. Shade depends on placement. This slice only does facts that don't depend on the site. Shade waits for site layout. OK?

## Decisions and changes
- Use established vocabulary (USDA PLANTS, *Edible Forest Gardens*, GloBI, USDA NAC) instead of inventing terms. Units get optional external IDs. Importers are later adapters on the same port. (User, review round 1)
- Stop before importing external data. The user will set up a local environment with access to those sites. (User, review round 1)
- Approved with `Unit` as the name and shade left out. (User, review round 2)

**Changes made during the build** (the type sketch above is the original; the code is authoritative):
1. `Catalog` and `Source` live in `domain/catalog.ts`, not `ports/`. Domain functions need them, and domain may not import ports. `Catalog` also holds `patterns`.
2. Branded ids stop a plain string from being passed where an id is expected. A typo that's still well-formed (`unitId("pawpaww")`) is caught by `validateCatalog()` at load, not by the compiler.
3. The `shade-tolerant` trait was dropped in favor of the optional USDA-aligned `shadeTolerance` property, so there's one source of truth. `deerPalatability` wasn't added. The `deer-resistant` trait maps to USDA "Palatable Browse Animal: Low". That's lossy (USDA rates Low/Medium/High), and an importer may want the full field. `phRange` and `droughtTolerance` from the vocabulary table aren't implemented yet. `Pattern.scale` became `Pattern.kind`.
4. Added an `outside-threats` check (it surfaces the deer threat). `Check.run` takes a `PatternContext { members, inside, outside }`.
5. `Pattern` gained `description`. `PatternReport.supports` = animals and fungi linked to members by a helping edge, in either direction.
6. `effect` means good or bad for the planting, from the grower's view. GloBI has no effect field, so a GloBI importer will need a mapping from interaction kind to effect.
7. **Added `cautions: string[]` to every unit** (verify review). CLAUDE.md requires recording toxicity and invasiveness, and the original sketch had nowhere to put them.
8. `allRelationships()` drops a rule-derived edge when the same edge (from, kind, to) is recorded with a source.
9. `vocabulary.ts` also maps each layer to its *Edible Forest Gardens* name (e.g. our `sub-canopy` = EFG's "low-tree layer").
10. Evidence levels on the NWF and Xerces edges are `research`: the level describes the evidence behind the claim, and those guides summarize published host-plant and insectary research.
11. Data fixes from review: 'GoldRush' apple isn't rust-resistant (fixed here and in the old catalog); zebra swallowtail uses its current name *Protographium marcellus*; yarrow notes its mixed native and Eurasian strains; black walnut no longer `needs-partner` (it's monoecious; a lone tree sets some nuts); deer cages are 5–6 ft (also fixed in `learn/03`).
12. `package.json` engines is now `node >=22`, because the test script uses glob patterns that need Node 21+.
13. **Pending user approval:** two CLAUDE.md rule changes made during the build: "`as const` is fine: it's not a cast," and "don't add features to `src/sim` until it moves onto `domain/`."
