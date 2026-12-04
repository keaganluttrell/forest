# forest

Learn, simulate, and build **food forests in Middle Tennessee** (USDA zones 7a–7b).

- **Learn:** short guides on layers, guilds, succession, soil, and the regional specifics of Middle TN, backed by [annotated resources](resources/README.md).
- **Playbooks:** numbered, step-by-step checklists for starting a farm: choosing land, goals, a first planting. Start at [playbooks/README.md](playbooks/README.md).
- **Simulate:** describe a site in TypeScript, then watch it grow for 20+ years, as text or in a 3D view. The sim tracks shade, deaths, canopy cover, and first harvests, and design checks catch juglone conflicts, missing pollinators, and crowding.
- **Build:** site plans, observations, and a planting journal for real places.

## Quick start

```bash
npm install
npm run sim                                                      # example site, 20 years
npm run view                                                     # the same site in 3D: writes out/example-backyard-view.html
npm run sim -- sites/example-backyard/site.ts --years 30 --map 3,10,30
npm run verify                                                   # typecheck + tests + every site
npm run catalog -- check native-persimmon-guild                  # check a pattern against the catalog
```

## How we work

Changes follow **plan → build → verify**. Small changes skip the written plan. Large ones get a plan file in `plans/` that you approve first, and an independent read-only `verify` agent checks the result before commit. The rules are in [CLAUDE.md](CLAUDE.md).

Sample output (year 5 of the example backyard; capitals are trunks, lowercase are crowns, north is up; `a` persimmon, `b` pawpaw, `c` apple, `d` serviceberry, `e` elderberry):

```
|m · · · · · a a a a a a a a · · · · · a a a A a a a · · · · |
|m m · · · · a a a a A a a a · e e · · a a a a a a a · · · · |
|M m · · · · a a a a a a a a e e e e e · a a a a a b b b b · |
|m · · · · · f a a a a a a · e e E e e e · a a a b b b b b b |
|m · · · · f f f a a a a · · · e e e E e · · · · b b b b b b |
|m m · · · f f F f · · · · · · · · d d d d · · · b b b B b b |
|M m c c c c f f · · · · · · · · d d d d d d · g b b b b b b |
```

## Layout

```
learn/                 Learning path. Start at learn/README.md
playbooks/             Step-by-step runbooks by stage (00 choose land, 01 goals, 02 first planting...)
resources/             Annotated sources: people, books, organizations, flora, fauna
src/
  domain/              The model: Unit, Relationship, Rule, Pattern, Check, and Site with its design checks (pure, no I/O)
  ports/               Interfaces the domain needs from outside (CatalogSource)
  adapters/            ts-catalog (27 plants for Middle TN, mostly natives, plus guilds as patterns), usda-plants (`npm run usda:fetch`),
                       sites (loads and shape-checks a site.ts), cli (`npm run catalog`, `npm run sim`, `npm run view`), view (the 3D page)
  sim/simulate.ts      Yearly growth and shade model (pure; imports only domain/)
  sim/render.ts        ASCII map and tables
  sim/scene.ts         The sim's output shaped for the 3D view (adapters/view/ draws it; `npm run view`)
data/usda-plants/snapshot.json  USDA PLANTS data the usda-plants adapter reads
sites/
  example-backyard/    A worked 60×40 ft Nashville backyard. Copy it for your own site
journal/               Dated notes on what you planted and what happened
test/                  Tests (node:test)
scripts/               verify-sites.ts: runs checks + sim on every site
plans/                 Written plans for large changes (TEMPLATE.md)
.claude/agents/        verify.md: the independent verifier agent
```

## Start your own site

```bash
cp -r sites/example-backyard sites/my-yard
```

Then edit `sites/my-yard/site.ts`, run `npm run sim -- sites/my-yard/site.ts` (or `npm run view -- sites/my-yard/site.ts` to watch it grow in 3D), and keep notes in `sites/my-yard/observations.md`. The process is in [learn/07-design-process.md](learn/07-design-process.md).

## A note on the numbers

Plant sizes, timelines, and light needs are typical values. Real plants vary with cultivar, soil, and care. The simulation is a model for building intuition, **not** a harvest forecast (see [learn/08-modeling.md](learn/08-modeling.md)). Correct the catalog when your own observations disagree with it.
