# 9. The catalog model

The catalog describes the farm with three building blocks, plus rules and checks that work on them. The code is in [`src/domain/`](../src/domain/). You can try it:

```bash
npm run catalog -- list
npm run catalog -- show pawpaw
npm run catalog -- check under-black-walnut
```

## 1. Unit: a living thing with properties

A **unit** is one species: a plant, an animal (insects count), or a fungus. Every unit has a common and scientific name, whether it's native to Middle TN, a list of **traits**, **cautions** (toxicity to people, pets, or livestock; invasiveness), and notes. Plants also have a layer, height and spread, hardiness zones, and what they **produce** and in which months. Two more plant fields feed the growth simulation ([08](08-modeling.md)):

- **pollination**: how it sets fruit. `self` (one plant is enough), `needs-partner` (a genetically different plant of the same `partnerGroup` within `maxDistanceFt`), or `dioecious` (separate male and female plants; only females fruit).
- **growth**: `yearsToMature`, `yearsToFirstYield` (`null` for a plant not grown for food), `minLight` (the fraction of full sun it needs, 0–1), and `canopyDensity` (how much light its crown blocks, 0–1). These are typical values for the teaching model, not measurements.

Animals have a **group** (`insect`, `bird`, `mammal`, or `other`) and a **livestock** flag: `true` for animals raised on the farm (chickens, sheep, hogs), `false` for wildlife (deer, swallowtails, parasitoid wasps). "Livestock" follows USDA NAC, which counts chickens. `show` prints it, as in `animal, bird, livestock`.

Fungi are cultivated mushrooms: shiitake, oyster, and wine cap. A fungus has **methods**, how it's grown outdoors (`log`, `stump`, `totem`, or `bed`, after Cornell Small Farms' "Preferred Methods" and NC State Extension's logs, totems, and beds), and what it **produces** (a `mushroom`, and in which months). `show` prints it as `fungus, log, non-native`. Fungi have no layer, height, zones, or growth numbers. Dave Jacke's online synopsis of *Edible Forest Gardens* treats layers as vegetation and puts mushrooms under food webs, so fungi are a kind of unit, not a layer. Some guides count a "fungal layer" ([02](02-layers.md)). Fungi can't be planted on a site, so the simulation never sees them ([08](08-modeling.md)).

Only cultivated fungi are in the catalog, not wild ones. Chanterelles and morels are wild and are left out: Shepard's forest farming is "NOT wildcrafting", and no extension source we read gives foraging guidance. Chanterelles also have a poisonous look-alike, the jack-o'-lantern (MDC). Don't eat a wild mushroom unless an expert confirms it. Reishi is left out too: *Ganoderma lucidum* "can kill a wide variety of hardwood tree species" (UK CCD CP-79).

**Traits** are a fixed list (`TRAITS` in [`unit.ts`](../src/domain/unit.ts)), such as `nitrogen-fixer`, `insectary`, `juglone-sensitive`, `deer-resistant`, and `spreads`. Needing a partner isn't a trait: it follows from `pollination`. A fixed list means a typo is a compile error, and every trait has a written meaning in [`vocabulary.ts`](../src/domain/vocabulary.ts).

## 2. Relationship: one unit acting on another

A **relationship** is a typed, directed edge: *pawpaw* **host-of** *zebra swallowtail*, *deer* **eats** *apple*. Each one has:

- **kind**: what happens (`host-of`, `pollinates`, `eats`, `juglone`, `nitrogen`, `toxic-to`, `controls-pests-of`, `acquires-nutrients-from`...)
- **effect**: good or bad for the planting, from the grower's view (`helps`, `harms`, `neutral`)
- **why**: one plain sentence
- **evidence**: where we know it from

Three kinds only make sense one way round, and loading the catalog checks it. **`toxic-to`** goes from a plant to an animal (the plant is poisonous to it). GloBI has no toxicity interaction, so this kind is local, and the plant's `cautions` must say the same thing in words. **`controls-pests-of`** goes from an animal to a plant (the animal eats the plant's pests). Livestock forage is plain `eats`. **`acquires-nutrients-from`** goes from a fungus to a plant: the fungus feeds on that tree's wood, as cut logs, stumps, or chips (*shiitake* **acquires-nutrients-from** *white oak*). It's GloBI's `acquiresNutrientsFrom` (RO_0002457). GloBI's `eats` needs a mouth, and `host-of` needs a living host, so neither fits a fungus on a cut log.

Evidence is either **recorded** (`research`, `extension`, or `practitioner`, citing a source from [`resources/`](../resources/README.md)) or **derived by a rule**.

## 3. Rules: relationships computed from properties

Many relationships follow from traits, so we don't write them by hand for every pair. A **rule** is a function of two units that returns a relationship or nothing ([`rules.ts`](../src/domain/rules.ts)):

| Rule | If... | Then... |
|---|---|---|
| `juglone-harm` | A *makes juglone* and B is *juglone-sensitive* | A harms B |
| `juglone-tolerated` | A *makes juglone* and B is *juglone-tolerant* | neutral: safe together |
| `nitrogen-support` | A is a *nitrogen-fixer* and B is a woody food plant (canopy, sub-canopy, or shrub) that isn't a fixer | A helps B. The sim's 10% growth bonus near a fixer uses this rule ([8](08-modeling.md)) |

Add a hundred plants with the right traits and the rules connect all of them. Rules only cover facts that hold **wherever** things are planted. Shade and root competition depend on placement, so they wait for site layout.

## 4. Pattern: a set of units, and the checks it must pass

A **pattern** is a named set of units meant to work together. Its kinds come from established sources:

- **Guilds** (*Edible Forest Gardens*): `mutual-support-guild`, `resource-partitioning-guild`
- **Farm-scale practices** (USDA National Agroforestry Center): `alley-row`, `windbreak`, `silvopasture`, `forest-farming`, `riparian-buffer`

A **check** asks a question of a pattern ([`checks.ts`](../src/domain/checks.ts)). Is there a nitrogen-fixer? An insectary plant? A groundcover? Does any member harm another? Who needs a pollination partner (any `pollination` other than `self`)? What outside the pattern threatens it? Each check returns findings marked `ok`, `warn`, or `conflict`.

The pattern report also lists what's linked from outside. **Wildlife supported** is every wild animal a member helps or is helped by. Fungi aren't wildlife, so they're left out (`oak-guild` doesn't list shiitake). Livestock is left out of it too and gets its own list, **Livestock links**: every edge between a member and a livestock unit outside the pattern, helping or harming (forage, cleanup, pest control, toxicity). The livestock themselves are covered in [10. Livestock](10-livestock.md).

## Sites: units placed on real ground

Rules and pattern checks hold wherever things are planted. A **site** ([`site.ts`](../src/domain/site.ts)) adds placement: a piece of land with **plantings**, each a plant id at x, y in feet (x east, y south). `placePlantings` resolves each planting's plant from the catalog once, into a **placement**; an unknown id, or an id that names an animal or a fungus, is a `conflict`. The **site checks** ([`site-checks.ts`](../src/domain/site-checks.ts)) then ask placement questions that patterns can't: is it in the site, in its zone, near a pollination partner, inside a walnut's reach (the `juglone-harm` rule plus distance), or crowding a woody neighbor? They return the same `ok` / `warn` / `conflict` findings. The growth simulation runs on placements ([08](08-modeling.md)).

Site files (`sites/*/site.ts`) write plant ids as plain strings. The `sites` adapter checks the file's shape and turns them into ids.

## Borrowed vocabulary

We don't invent terms that already exist. Layers, functions, and guild types come from *Edible Forest Gardens*. Plant properties are named after USDA PLANTS Characteristics fields. Relationship kinds use GloBI's interaction names. Farm-scale patterns use USDA NAC's practices. Every mapping is written down in [`vocabulary.ts`](../src/domain/vocabulary.ts), so importers can connect our catalog to those databases later.

## How the code is arranged (ports and adapters)

```
src/domain/     the model: types and pure functions, no file reads, no printing
src/ports/      what the model needs from outside: a CatalogSource that load()s a catalog
src/sim/        the growth simulation: pure and deterministic, built on domain
src/adapters/   the outside: ts-catalog (data as TypeScript), usda-plants (USDA data),
                sites (loads sites/*/site.ts), cli (npm run catalog, npm run sim)
```

`domain` imports nothing outside itself, `sim` imports only `domain` and `sim`, and a test enforces both. To get data from somewhere new, write a new adapter, as `usda-plants` does. The model doesn't change.

## Imported data: USDA PLANTS

The `usda-plants` adapter fills four plant fields from the [USDA PLANTS Database](https://plants.usda.gov): `externalIds.usdaSymbol`, `shadeTolerance`, `nitrogenFixation`, and `bloomMonths`. Nothing else is imported. The CLI shows them on one line: `npm run catalog -- show pawpaw` prints `USDA PLANTS ASTR: shade tolerant, N-fixation none, bloom Apr`.

**Where it comes from.** A raw snapshot, [`data/usda-plants/snapshot.json`](../data/usda-plants/snapshot.json), is committed so everything works offline. It holds USDA's own rows: the checklist rows for each plant's name, part of its profile, and its Characteristics rows. The values are computed from it every time the catalog loads, never typed into `units.ts`. If a hand value in `units.ts` disagrees with USDA, loading fails.

**Matching a name to a symbol.** The adapter compares canonical names: names without authors, the way the GBIF name parser and TNRS do it. It drops anything in `(...)` or `[...]` and quoted cultivar names like `'Red'`, then reads the genus, the species epithet, and any variety, subspecies, or forma (`var.`, `ssp.`, `subsp.`, `f.`). The checklist rows with the same canonical name must point to exactly one accepted symbol, or loading fails. The match can be the accepted name, a synonym, or a misapplied name. Apple is the misapplied case: USDA files *Malus domestica* under *Malus pumila* (MAPU), and has no Characteristics for it, so apple gets a symbol and nothing else. A few special cases:

- **Hybrids.** USDA writes *Symphytum ×uplandicum* with the × against the epithet. `× uplandicum`, `×uplandicum`, and `x uplandicum` all match it. A hybrid formula, a name with a standalone × between two parents such as *Rubus bifrons × laciniatus*, never matches a single species or variety.
- **Genus names and cultivar groups** such as thornless blackberry's "Rubus (Arkansas thornless cultivars)" are not matched: USDA matches species.
- **Homonyms.** When the same name points to several symbols, the one accepted row wins. *Monarda fistulosa* L. (MOFI) beats *Monarda fistulosa* Sims, nom. inq., a synonym under another symbol. Two accepted rows are still ambiguous.

The fetch skips a plant that doesn't match (see Refreshing), so it has no snapshot entry and loads without USDA data. Today that's only thornless blackberry. Elderberry matches through a synonym: USDA files *Sambucus canadensis* under *Sambucus nigra* ssp. *canadensis* (SANIC4).

**Symbol-only plants.** USDA has no Characteristics for some species, so those plants get a USDA symbol and nothing else: shade tolerance, nitrogen fixation, and bloom months stay unset rather than being entered by hand. Today they are apple (MAPU), comfrey (SYUP), wild strawberry (FRVI), maypop (PAIN6), daffodil (NAPS), Missouri gooseberry (RIMI), and blue wild indigo (BAAU).

**Heights are not imported.** `heightFt` is a typical Middle TN value entered by hand. USDA's Height, Mature is national and often taller (red mulberry: USDA 70 ft, ours 35 ft). A height changes only when it falls outside a regional range from NC State Extension or UT Extension, and the plant's notes say where USDA differs a lot.

**Bloom: seasons, not months.** USDA's Bloom Period is a season: when most of the plant's bloom happens, nationwide. It becomes months by meteorological season (spring = Mar–May):

| USDA | Months |
|---|---|
| Late Winter | Feb |
| Winter | Dec, Jan, Feb |
| Early / Mid / Late Spring | Mar / Apr / May |
| Spring | Mar–May |
| Early / Mid / Late Summer | Jun / Jul / Aug |
| Summer | Jun–Aug |
| Fall | Sep–Nov |
| Indeterminate | left unset |

That's lossy: "Late Spring" becomes May only. It's also the national picture, not Middle TN's.

**National approximations.** USDA says to treat its Characteristics as approximate values for the whole country. Nitrogen fixation uses its thresholds: Low under 85, Medium 85–160, High over 160 lb N/acre/yr.

**The shade-label quirk.** USDA documents Shade Tolerance as Intolerant / Intermediate / Tolerant, but the data service returns Low / Medium / High, **inverted**: High means intolerant, Low means tolerant. The adapter maps both sets, and a test checks that black walnut comes out intolerant and pawpaw tolerant.

**Refreshing.** `npm run usda:fetch` downloads the checklist (cached in `data/usda-plants/cache/`, not committed), fetches each plant from USDA's data service, and rewrites the snapshot. It needs network access. A plant whose name has no single match is skipped, and the fetch ends with a "Skipped N plants" report that gives each reason. The 2026-12-03 fetch skipped one plant, thornless blackberry (genus-level name). The service is undocumented, so the fetch stops on any unexpected response instead of writing a bad snapshot. Review the diff before committing it.

## Adding to the catalog

**A unit:** add an entry to [`src/adapters/ts-catalog/units.ts`](../src/adapters/ts-catalog/units.ts). Give the right traits and the rules connect it automatically. Leave `externalIds` empty, and leave the USDA fields (`shadeTolerance`, `nitrogenFixation`, `bloomMonths`) unset: the USDA adapter fills them. Then run `npm run usda:fetch` to add the plant to the snapshot. Until then the plant loads without USDA data.

**A relationship:** add it to [`relationships.ts`](../src/adapters/ts-catalog/relationships.ts) with a source. If the source isn't listed yet, add it to `sources` (and to `resources/`).

**A trait:** add it to `TRAITS` in `unit.ts`. The compiler will then require its entry in `vocabulary.ts`.

Then run `npm run verify`. Loading the catalog checks for duplicate ids, references to units or sources that don't exist, and contradictions such as a plant that's both juglone-sensitive and juglone-tolerant, or a `yearsToFirstYield` that doesn't match what it produces (it must be `null` exactly when the plant produces no food; mulch doesn't count).
