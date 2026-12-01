# 9. The catalog model

The catalog describes the farm with three building blocks, plus rules and checks that work on them. The code is in [`src/domain/`](../src/domain/). You can try it:

```bash
npm run catalog -- list
npm run catalog -- show pawpaw
npm run catalog -- check under-black-walnut
```

## 1. Unit: a living thing with properties

A **unit** is one species: a plant, an animal (insects count), or a fungus. Every unit has a common and scientific name, whether it's native to Middle TN, a list of **traits**, **cautions** (toxicity to people, pets, or livestock; invasiveness), and notes. Plants also have a layer, height, hardiness zones, and what they **produce** and in which months.

**Traits** are a fixed list (`TRAITS` in [`unit.ts`](../src/domain/unit.ts)), such as `nitrogen-fixer`, `insectary`, `juglone-sensitive`, `needs-partner`, and `deer-resistant`. A fixed list means a typo is a compile error, and every trait has a written meaning in [`vocabulary.ts`](../src/domain/vocabulary.ts).

## 2. Relationship: one unit acting on another

A **relationship** is a typed, directed edge: *pawpaw* **host-of** *zebra swallowtail*, *deer* **eats** *apple*. Each one has:

- **kind**: what happens (`host-of`, `pollinates`, `eats`, `juglone`, `nitrogen`...)
- **effect**: good or bad for the planting, from the grower's view (`helps`, `harms`, `neutral`)
- **why**: one plain sentence
- **evidence**: where we know it from

Evidence is either **recorded** (`research`, `extension`, or `practitioner`, citing a source from [`resources/`](../resources/README.md)) or **derived by a rule**.

## 3. Rules: relationships computed from properties

Many relationships follow from traits, so we don't write them by hand for every pair. A **rule** is a function of two units that returns a relationship or nothing ([`rules.ts`](../src/domain/rules.ts)):

| Rule | If... | Then... |
|---|---|---|
| `juglone-harm` | A *makes juglone* and B is *juglone-sensitive* | A harms B |
| `juglone-tolerated` | A *makes juglone* and B is *juglone-tolerant* | neutral: safe together |
| `nitrogen-support` | A is a *nitrogen-fixer* and B is a woody food plant | A helps B |

Add a hundred plants with the right traits and the rules connect all of them. Rules only cover facts that hold **wherever** things are planted. Shade and root competition depend on placement, so they wait for site layout.

## 4. Pattern: a set of units, and the checks it must pass

A **pattern** is a named set of units meant to work together. Its kinds come from established sources:

- **Guilds** (*Edible Forest Gardens*): `mutual-support-guild`, `resource-partitioning-guild`
- **Farm-scale practices** (USDA National Agroforestry Center): `alley-row`, `windbreak`, `silvopasture`, `forest-farming`, `riparian-buffer`

A **check** asks a question of a pattern ([`checks.ts`](../src/domain/checks.ts)). Is there a nitrogen-fixer? An insectary plant? A groundcover? Does any member harm another? Who needs a pollination partner? What outside the pattern threatens it? Each check returns findings marked `ok`, `warn`, or `conflict`.

## Borrowed vocabulary

We don't invent terms that already exist. Layers, functions, and guild types come from *Edible Forest Gardens*. Plant properties are named after USDA PLANTS Characteristics fields. Relationship kinds use GloBI's interaction names. Farm-scale patterns use USDA NAC's practices. Every mapping is written down in [`vocabulary.ts`](../src/domain/vocabulary.ts), so importers can connect our catalog to those databases later.

## How the code is arranged (ports and adapters)

```
src/domain/     the model: types and pure functions, no file reads, no printing
src/ports/      what the model needs from outside: a CatalogSource that load()s a catalog
src/adapters/   the outside: ts-catalog (data as TypeScript), cli (npm run catalog)
```

`domain` imports nothing from the other two, and a test enforces it. To get data from somewhere new, like a USDA PLANTS download, write a new adapter. The model doesn't change.

## Adding to the catalog

**A unit:** add an entry to [`src/adapters/ts-catalog/units.ts`](../src/adapters/ts-catalog/units.ts). Give the right traits and the rules connect it automatically. Leave `externalIds` empty; importers fill them.

**A relationship:** add it to [`relationships.ts`](../src/adapters/ts-catalog/relationships.ts) with a source. If the source isn't listed yet, add it to `sources` (and to `resources/`).

**A trait:** add it to `TRAITS` in `unit.ts`. The compiler will then require its entry in `vocabulary.ts`.

Then run `npm run verify`. Loading the catalog checks for duplicate ids, references to units or sources that don't exist, and contradictions such as a plant that's both juglone-sensitive and juglone-tolerant.
