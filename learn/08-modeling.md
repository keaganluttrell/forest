# 8. How the simulation works

The simulation in [`src/sim/`](../src/sim/) is a **toy model for building intuition**. It reads each plant's numbers from the domain catalog ([`units.ts`](../src/adapters/ts-catalog/units.ts)): `heightFt`, `spreadFt`, `pollination`, and the `growth` fields `yearsToMature`, `yearsToFirstYield`, `minLight`, and `canopyDensity` ([9](09-catalog-model.md)). `yearsToFirstYield` sets the year of first harvest. It shows how spacing, light, and time interact. It won't predict how many pounds of pawpaws you'll get, and it prints no harvest amounts. Every simplification is listed here so you know what it ignores.

## The model, year by year

**1. Size.** Each plant tracks *growth progress*: effective years of growing. A sunlit plant gains 1 per year. A shaded plant gains less. Size follows a curve from 15% of mature size at planting up to 100% at `growth.yearsToMature`, growing fast early and leveling off.

**2. Light.** Seen from above, every crown is a circle. A taller plant casts a shadow that reaches north:

```
shadow length = (height difference) / tan(sun elevation)
```

With the default sun elevation of 60°, a tree 20 ft taller than its neighbor shades about 11.5 ft to the north. The shadow footprint is a circle covering the crown plus that northward sweep. The light a plant gets is:

```
light = Π over taller neighbors of (1 − growth.canopyDensity × fraction of my crown in their shadow)
```

**3. Growth.** If `light ≥ growth.minLight`, the plant grows at full speed. Below that, growth is proportional (`light / minLight`). A plant gets a 10% boost when the catalog's `nitrogen-support` rule links a nearby fixer to it: a `nitrogen-fixer` helps a woody food plant (canopy, sub-canopy, or shrub) that isn't a fixer itself ([9](09-catalog-model.md)). "Near" means within the fixer's current crown radius plus 5 ft, measured trunk to trunk. Herbs like comfrey and other fixers like clover get no boost.

**4. Death.** A plant with less than half its `minLight` for 5 years in a row dies.

**5. First harvest.** A living plant is first harvested in the year its growth progress reaches `growth.yearsToFirstYield`. This is timing only, not an amount. Plants with no `yearsToFirstYield` (not grown for food) and male plants of dioecious species never harvest.

**Pollination partners.** A partner is another planting in the same `pollination.partnerGroup`, within the plant's `pollination.maxDistanceFt`. For dioecious plants it must also be the other sex (an unsexed planting counts). Partners matter only to the design check below. The sim itself doesn't track them.

**Planting year.** A planting with `plantedYear` isn't there until that year. It then starts at nursery size, like every planting does in year 0.

## Livestock

A site can draw **paddocks** and bring in **herds** ([sites/README](../sites/README.md)). A paddock is "a fenced area used to confine livestock" *(Hamilton, USDA NAC, glossary p. 70)*, drawn as a rectangle. A herd is one kind of livestock (`chicken`, `hog`, `cattle`, or `sheep`), the paddocks it rotates through in order, how many days it spends in each (`daysPerPaddock`), and the years it's on the site (`fromYear` to `toYear`). A herd has no head count ([10](10-livestock.md#why-there-are-no-stocking-rates)).

**Exposure events.** In each year a herd is on the site, a planting is *reachable* when it's planted, alive, not `fenced: true`, and its trunk point is inside one of the herd's paddocks. The catalog records edges between each animal and some plants: `toxic-to` (the plant poisons the animal), `eats`, and `controls-pests-of` ([10](10-livestock.md)). The first year a herd can reach a species it has an edge with, the sim adds one event per edge, for example:

```
year 4: Hogs can reach Apple (disease-resistant, semi-dwarf) (2 plants, paddock B): eats, helps.
year 6: Cattle can reach Comfrey 'Bocking 14' (1 plant, paddock C): toxic-to, harms.
year 6: Cattle can reach Black locust (2 plants, paddock A): toxic-to, harms.
year 6: Cattle can reach Black locust (2 plants, paddock A): eats, harms.
```

That's all a herd does. It changes no plant's growth or survival, the same way first harvest is timing only.

**Rest days.** `npm run sim` prints a `Livestock` section for a site with herds: each herd's years, paddocks, days per paddock, and rest days. Rest is `(paddocks − 1) × daysPerPaddock`, the arithmetic behind Tuskegee's examples: 4 paddocks give about 1 week of grazing and 3 weeks of rest, and 8 give about 4 days and 28 days *(Tuskegee p. 62–63)*. The section header repeats Hamilton's typical recovery period, 2 to 5 weeks *(Hamilton p. 43)*.

**The two numbers.** The rotation checks below use only these, and the code cites them in [`livestock-checks.ts`](../src/domain/livestock-checks.ts):

| Number | Meaning | Source |
|---|---|---|
| 7 days | The longest usual grazing period: "Grazing periods generally range from 1 day to 1 week." | Hamilton p. 42 |
| 7 days | The shortest usual recovery period in Table 5.1 (bermudagrass, white clover, dallisgrass, annual ryegrass, small grains) | Tuskegee p. 62, from Ball et al. 2007 |

**Limits:**
- Events only. No browse or trampling damage, no deaths from browse or poison, no manure, no nitrogen from animals, no rooting, no compaction. Each would need a rate no source gives for this setting.
- No head counts, animal units, forage supply, stocking rates, or carrying capacity ([10](10-livestock.md#why-there-are-no-stocking-rates)).
- One rotation for the whole year. No seasons within a year (hogs only when fruit is down), and no per-animal grazing periods (cattle within 3 days, pigs 1 day or less, in [playbook 04](../playbooks/04-adding-livestock.md)).
- Paddocks are rectangles on flat ground, and a planting is a point at its trunk. A crown that hangs over a fence doesn't count.
- `fenced: true` keeps every herd away from that planting in every year.
- Herds don't share or follow each other through a paddock (leader–follower).

Sources: J. Hamilton (ed.), *Silvopasture: Establishment & management principles for pine forests in the Southeastern United States*, USDA National Agroforestry Center (2008), p. 42–43, 70. 1890 Agroforestry Consortium, *Sustainable Agroforestry Practices in the Southeastern United States* (Tuskegee, 2015), p. 62–63. Full links are in [playbook 04](../playbooks/04-adding-livestock.md#sources).

## What the output shows

`npm run sim` prints the design checks, a `Livestock` section (only for a site with herds), a legend, maps, a summary table, a plant table, and the events.

The **summary** has one row per sampled year:

- `alive`: plants in the ground and alive at the end of that year. A plant that dies that year isn't counted.
- `cover`: the share of the site under at least one crown.
- `shaded`: living plants getting less light than their `minLight`. It rises before the deaths do, so it's the early warning.
- `notes`: deaths since the previous row.

The **plant table** shows each plant's height, spread, and light in the last year, and `first harvest`: the year of its first harvest, or `-` if it hasn't had one.

## Design checks

`npm run sim` runs these before the simulation ([`site-checks.ts`](../src/domain/site-checks.ts)). They use mature sizes and the full plan, so they flag problems years ahead. They return the same findings as pattern checks (`ok`, `warn`, `conflict`); the CLI prints `warn` as `[warning]` and `conflict` as `[error]`.

- **Unknown plant id:** an error (also for an id that names an animal or fungus), and `npm run sim` stops.
- **Zone:** a warning when the site's zone is outside the plant's range.
- **Out of bounds:** an error for a planting outside the site.
- **Pollination:** a warning when a plant has no partner, judged on the full plan (every planting, whatever its `plantedYear`).
- **Juglone:** an error for a juglone-sensitive plant within a juglone producer's mature spread. It uses the catalog's `juglone-harm` rule to decide who is harmed.
- **Unknown animal or paddock:** an error for a herd whose id isn't in the catalog or isn't livestock, or whose paddock list is empty, names a paddock the site doesn't have, or names one paddock twice. `npm run sim` stops ([`site.ts`](../src/domain/site.ts), `placeHerds`).
- **Paddock id and size:** an error for two paddocks with the same id, or a paddock whose width or length isn't above 0.
- **Paddock out of bounds:** an error for a paddock that runs off the site.
- **Herd days and years:** an error when `daysPerPaddock` isn't above 0, or `fromYear` is after `toYear`. A warning when `fromYear` is after the run's last year, so the herd never comes in.
- **Continuous grazing:** a warning for a herd with one paddock. Continuous stocking is "not generally recommended for silvopasture systems" *(Hamilton p. 42)*.
- **Grazing period:** a warning when `daysPerPaddock` is over 7 *(Hamilton p. 42)*.
- **Recovery period:** a warning when rest is under 7 days, the shortest usual recovery in Tuskegee's Table 5.1 *(p. 62)*. It's skipped for a one-paddock herd, which the continuous-grazing warning covers.
- **Crowding:** a warning when two woody plants on the same layer overlap more than 30% at maturity. Woody means canopy, sub-canopy, or shrub, the same definition the rules use. Vines are excluded: maypop dies back each winter, and two vines on one trellis are normal. Expect this warning when you plant tight on purpose to thin later ([playbook 02](../playbooks/02-first-planting.md)).

## What it ignores (on purpose, for now)

- Soil, water, nutrients (except the nitrogen bonus), and root competition
- Pests, disease, deer, weather, and late frosts
- What livestock do to plants. Herds only produce exposure events (see [Livestock](#livestock))
- Pruning, which in reality is how you *manage* the shade it predicts
- Seasons and daily sun path. It uses one average sun elevation
- Plants spreading (suckering pawpaws, running maypop)
- Timing in the design checks. They use mature sizes and the full plan, not any given year, so a partner planted in year 25 satisfies the pollination check
- Partners and light in first harvest. A plant with no partner, or in shade, still gets its first harvest on time
- Fungi. Shiitake, oyster, and wine cap are in the catalog, but a site can't place them (a fungus id in a planting is a conflict), so the sim and the 3D view never see them. A later version could add a log yard and check its shade against the light model: shiitake logs want 75–80% shade (NAC AN-13)

## The golden snapshot

[`test/golden.test.ts`](../test/golden.test.ts) records the sim's full output for the example site: `npm run sim`, a 50-year run with maps, and every plant's state every year. Any change to what the sim computes or prints fails it. When a change is intended, regenerate it and review the diff:

```bash
node --import tsx --test --test-update-snapshots test/golden.test.ts
```

Plan 005 regenerated it once, when the sim stopped printing yield. Before regenerating, a check proved that only the intended parts changed: the summary's `yield` column became `shaded`, `alive` stopped counting plants in their death year, the plant table's `yield` became `first harvest`, and each plant's state traded `yieldIndex`, `hasYielded` and `hasPartner` for `firstHarvestYear`. Everything else was byte-identical.

Plan 006 regenerated it once more, when maypop's `heightFt` went from 15 to 8 ft to match the regional range (UT Extension 6–8 ft). The shorter vines changed the maypops' and Apple 'Liberty's light, one row in each shade map, and the `shaded` count (+1 from year 7). No deaths or events changed.

Adding chickens to the example site regenerated it a third time. The text runs gained a `Livestock` section and one event (chickens can reach the apples, `controls-pests-of`). Every plant's state was byte-identical: the state test calls `simulate` without herds, and exposure events don't change growth anyway. Only the text runs record the example's herd events.

## Seeing it in 3D

`npm run view` writes the same run as one web page (`out/<site>-view.html`, not committed). Open it in a browser, then drag the year slider or press **Play** to watch the site grow. Drag to orbit, scroll to zoom, and click a plant to read its height, spread, light, and first harvest year that year. It needs internet, because it loads three.js from a CDN.

```bash
npm run view                                     # example site, 30 years
npm run view -- sites/my-yard/site.ts --years 40
```

**What you see:**

| Shape | Layer |
|---|---|
| Trunk with a dome crown on its top 60% | Canopy and sub-canopy |
| Rounded clump | Shrub |
| Cylinder at the plant's height and spread (a low disc for groundcover, a column for a tall sunchoke) | Herbaceous, groundcover, and root crops |
| Thin column | Vine |

The ground grid is in 10 ft squares on a yard, or 100 ft squares on a site over 200 ft across. **Paddocks** are brown outlines with their labels, filled in brown in the years a herd rotates through them. The year's exposure events show in the sidebar with the rest. Each species has one color. A plant turns **grey** when it gets less light than its `minLight`, the same plants the summary counts as `shaded`. A **stump** marks a plant that died. The compass shows north. Shadows fall north from one sun at the site's `sunElevationDeg`.

**Limits:**
- The page adds no math. Every size, light value, and death comes from the sim above, so the view has every limit listed under "What it ignores".
- The shapes are simple stand-ins sized from height and spread, not real tree forms.
- The shadows on screen are a **visual cue only**. three.js draws them. The light numbers come from the sim's top-down model, so the two won't match exactly.
- There's one sun angle, all year, and the ground is flat.

## Ideas for growing it

These make good learning projects:

- **Pruning and thinning events** in the site config, e.g. `{ year: 8, action: "remove", target: 3 }`.
- **Real sun path.** Compute the sun's position hour by hour for 36°N across the growing season.
- **Water budget.** Monthly rainfall vs. evapotranspiration, with root depth.
- **Spreading plants** that sucker or run.
- **Calibration.** Record real heights each fall in your journal and fit `yearsToMature` per plant.
- **Terrain and a real sun path** in the 3D view: slope, aspect, and frost pockets.
