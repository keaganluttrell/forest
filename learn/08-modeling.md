# 8. How the simulation works

The simulation in [`src/sim/`](../src/sim/) is a **toy model for building intuition**. It reads each plant's numbers from the domain catalog ([`units.ts`](../src/adapters/ts-catalog/units.ts)): `heightFt`, `spreadFt`, `pollination`, and the `growth` fields `yearsToMature`, `yearsToFirstYield`, `minLight`, and `canopyDensity` ([9](09-catalog-model.md)). It shows how spacing, light, and time interact. It won't predict how many pounds of pawpaws you'll get. Every simplification is listed here so you know what it ignores.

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

**3. Growth.** If `light ≥ growth.minLight`, the plant grows at full speed. Below that, growth is proportional (`light / minLight`). Being near a plant with the `nitrogen-fixer` trait gives a 10% boost. "Near" means within the fixer's current crown radius plus 5 ft, measured trunk to trunk. Any plant gets it, herbs and other fixers included. That is broader than the catalog's `nitrogen-support` rule, which only links fixers to woody food plants; plan 005 moves the sim onto the rule.

**4. Death.** A plant with less than half its `minLight` for 5 years in a row dies.

**5. Yield.** Yield starts at `growth.yearsToFirstYield` at 10% and ramps to 1.0 at maturity, and it scales with light. Plants without a pollination partner yield 30%, which allows for wild pollinators and partial self-fertility. Male plants of dioecious species never yield.

**Pollination partners.** A partner is another planting in the same `pollination.partnerGroup`, within the plant's `pollination.maxDistanceFt`. For dioecious plants it must also be the other sex (an unsexed planting counts). The sim re-checks partners every year against the plants that are present, so a partner planted later starts counting in its planting year. A partner that dies counts through the year it dies, then stops.

**Planting year.** A planting with `plantedYear` isn't there until that year. It then starts at nursery size, like every planting does in year 0.

## Design checks

`npm run sim` runs these before the simulation ([`site-checks.ts`](../src/domain/site-checks.ts)). They use mature sizes and the full plan, so they flag problems years ahead. They return the same findings as pattern checks (`ok`, `warn`, `conflict`); the CLI prints `warn` as `[warning]` and `conflict` as `[error]`.

- **Unknown plant id:** an error (also for an id that names an animal or fungus), and `npm run sim` stops.
- **Zone:** a warning when the site's zone is outside the plant's range.
- **Out of bounds:** an error for a planting outside the site.
- **Pollination:** a warning when a plant has no partner, judged on the full plan (every planting, whatever its `plantedYear`).
- **Juglone:** an error for a juglone-sensitive plant within a juglone producer's mature spread. It uses the catalog's `juglone-harm` rule to decide who is harmed.
- **Crowding:** a warning when two woody plants on the same layer overlap more than 30% at maturity. Woody means canopy, sub-canopy, or shrub, the same definition the rules use. Vines aren't woody: maypop dies back each winter, and two vines on one trellis are normal.

## What it ignores (on purpose, for now)

- Soil, water, nutrients (except the nitrogen bonus), and root competition
- Pests, disease, deer, weather, and late frosts
- Pruning, which in reality is how you *manage* the shade it predicts
- Seasons and daily sun path. It uses one average sun elevation
- Plants spreading (suckering pawpaws, running maypop)
- Timing in the design checks. They use mature sizes and the full plan, not any given year, so a partner planted in year 25 satisfies the pollination check even though the sim gives no partner until then

## The golden snapshot

[`test/golden.test.ts`](../test/golden.test.ts) records the sim's full output for the example site: `npm run sim`, a 50-year run with maps, and every plant's state every year. Any change to what the sim computes or prints fails it. When a change is intended, regenerate it and review the diff:

```bash
node --import tsx --test --test-update-snapshots test/golden.test.ts
```

## Ideas for growing it

These make good learning projects:

- **Pruning and thinning events** in the site config, e.g. `{ year: 8, action: "remove", target: 3 }`.
- **Real sun path.** Compute the sun's position hour by hour for 36°N across the growing season.
- **Water budget.** Monthly rainfall vs. evapotranspiration, with root depth.
- **Spreading plants** that sucker or run.
- **Calibration.** Record real heights each fall in your journal and fit `yearsToMature` per plant.
- **A web view** that draws the map as an SVG, with a slider for the year.
