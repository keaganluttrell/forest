# 001: Domain foundation (one vertical slice)

**Status:** draft
**Size:** large

## Goal
Define the core types of the farm (**Unit → Relationship → Rule → Pattern → Check**) and prove them end to end with a small slice: about 6 plants and 3 animals, insects, or fungi. Follow ports and adapters, so the domain is pure and doesn't care where data comes from or how results are shown.

When this is done, `npm run catalog -- check native-persimmon-guild` prints a report like the [demo's](https://claude.ai/artifact/6EQkopx7qaS7RoBUFXQqZw) checker, built from typed data.

## Out of scope
- Going wide: no more than ~10 units. The full flora catalog comes later, and the fauna catalog after that.
- The existing simulation (`src/sim/`, `src/types.ts`). It stays untouched and keeps working. A later plan moves it onto the new domain.
- Strategy, finance, site layout, UI.
- Site features (ponds, fences, buildings). The design leaves room for them, but they aren't built here.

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

## Layout

```
src/domain/            pure core: types and functions only, imports nothing outside domain/
  ids.ts               branded ids: UnitId, SourceId (a typo'd id is a type error)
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

interface UnitBase { id: UnitId; commonName: string; scientificName: string; native: boolean; traits: Trait[]; notes: string[] }
interface Plant  extends UnitBase { kind: "plant"; layer: Layer; produces: Product[]; heightFt: number; zones: { min: number; max: number } }
interface Animal extends UnitBase { kind: "animal"; group: "insect" | "bird" | "mammal" | "other" }
interface Fungus extends UnitBase { kind: "fungus" }
type Unit = Plant | Animal | Fungus;

// relationship.ts
type RelationshipKind = "hosts" | "pollinates" | "feeds" | "protects" | "mulches"
  | "eats" | "browses" | "infects" | "juglone" | "nitrogen";
type Effect = "helps" | "harms" | "neutral";
type Evidence =
  | { level: "research" | "extension" | "practitioner"; source: SourceId }
  | { level: "rule"; rule: string };
interface Relationship { from: UnitId; to: UnitId; kind: RelationshipKind; effect: Effect; why: string; evidence: Evidence }

// rules.ts
type Rule = { name: string; apply: (a: Unit, b: Unit) => Relationship | null };

// pattern.ts
interface Pattern { id: string; name: string; scale: "guild" | "row" | "block"; members: UnitId[] }
type Severity = "ok" | "warn" | "conflict";
interface Finding { check: string; severity: Severity; message: string; units: UnitId[] }
type Check = { name: string; run: (members: Unit[], edges: Relationship[]) => Finding[] };

// ports/catalog-source.ts
interface Catalog { units: Unit[]; relationships: Relationship[]; sources: Source[] }
interface Source { id: SourceId; title: string; url?: string }  // matches entries in resources/
interface CatalogSource { load(): Catalog }
```

## Steps
1. **Domain types.** Add `ids.ts`, `unit.ts`, `relationship.ts`, and `pattern.ts`, plus a test that the files in `domain/` import nothing outside it.
2. **Rules.** Add `rules.ts` with `juglone` (sensitive and tolerant) and `nitrogen`, plus `derive(catalog)`, which returns recorded and derived edges. Test each rule on a positive and a negative pair.
3. **Checks.** Add `checks.ts` with `hasNitrogenFixer`, `hasInsectary`, `hasGroundcover`, `noConflictsInside`, and `partnersNeeded`, plus `checkPattern()`. Test each one.
4. **Port and data adapter.** Add `CatalogSource` and the `ts-catalog` adapter with the slice: persimmon, black walnut, pawpaw, apple, false indigo, and yarrow; zebra swallowtail, white-tailed deer, and parasitoid wasps. Include 3–4 sources taken from `resources/`, and two patterns: *native persimmon guild* and *under a black walnut*.
5. **Integrity tests.** Every relationship endpoint exists, every evidence source exists, there are no duplicate ids, and every plant covers zones 7a–7b.
6. **CLI adapter.** Add `npm run catalog -- check <pattern-id>` and `npm run catalog -- show <unit-id>`.
7. **Docs.** Add `learn/09-catalog-model.md` covering Unit, Relationship, Rule, and Pattern in plain language, plus how to add a unit or a relationship. Update the README layout and CLAUDE.md (the dependency rule).
8. Run `npm run verify`, then the verify agent.

## Done when
- [ ] `npm run verify` passes, and the existing sim still runs unchanged
- [ ] Tests for every rule, every check, catalog integrity, and the dependency rule
- [ ] `npm run catalog -- check under-black-walnut` reports the walnut → apple juglone conflict
- [ ] `learn/09-catalog-model.md` written
- [ ] `verify` agent: PASS

## Open questions for review
1. **Name: "Unit"?** You said "elements of the farm." `Unit` fits living things. Later, site features (pond, fence, existing walnut) could join as `Element = Unit | Feature`. Or should everything be called `Element` from the start?
2. **Traits as a closed list.** A fixed `Trait` union means the compiler catches typos, but every new trait needs a code change. That's my recommendation for now. The alternative is free-form tags.
3. **Fixed vs per-site facts.** Juglone and nitrogen are true everywhere. Shade depends on placement. This slice only does facts that don't depend on the site. Shade waits for site layout. OK?

## Decisions and changes
(Filled in during review.)
