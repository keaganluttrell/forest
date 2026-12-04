# 3. Guilds

A **guild** is a small group of plants placed together so each one does a job for the others. Usually there's a central fruit or nut tree surrounded by support plants.

## The jobs

| Job | What it does | Examples here |
|---|---|---|
| **Nitrogen-fixer** | Hosts bacteria that pull nitrogen from the air. Releases it when roots die back or leaves drop. | Black locust (tree), false indigo, New Jersey tea, and hazel alder (shrubs), blue wild indigo and partridge pea (herbaceous), white clover (groundcover), groundnut (vine) |
| **Dynamic accumulator / mulch maker** | Deep roots and lots of leaves you can chop and drop as mulch. (The "pulls up nutrients" claim is debated. The mulch benefit is real.) | Comfrey, yarrow |
| **Insectary** | Flowers that feed pollinators *and* the predatory wasps and flies that eat pests. | Yarrow, wild bergamot, mountain mint |
| **Pest confuser** | Strong scents that can mask target plants. | Bergamot, alliums |
| **Groundcover** | Covers bare soil, holds moisture, and outcompetes grass. | Strawberry, clover |
| **Decoy** | Ripens early and draws birds away from other fruit. | Mulberry, serviceberry |

## Example: native persimmon guild

```
              N
              ↑
         [bergamot]   [yarrow]
    [elderberry]  PERSIMMON
    [strawberry] [false indigo] [yarrow]
              ↓
              S
```

- **False indigo** on the sunny south side feeds nitrogen. Cut it back every year or two.
- **Elderberry** fruits in year 2 while you wait for persimmons, then fades as shade grows.
- **Bergamot and yarrow** bring in pollinators and predators.
- **Wild strawberry** covers the ground under the drip line.

This guild and two more (`pawpaw-understory`, `disease-resistant-apple-guild`) are patterns in [`patterns.ts`](../src/adapters/ts-catalog/patterns.ts). Run `npm run catalog -- check native-persimmon-guild` to see its checks.

## Guild gotchas in Middle Tennessee

- **Black walnut.** Juglone from walnut roots poisons apples, blueberries, tomatoes, blackberries, and others. Pawpaw, persimmon, and elderberry tolerate it. `npm run sim` flags conflicts.
- **Cedar-apple rust.** Eastern red cedar hosts a fungus that also infects apples. You can't remove every cedar in Middle TN, so choose resistant apple cultivars.
- **Deer.** A guild is pointless if deer eat it to the ground. Cage young trees (5–6 ft wire, staked: deer browse up to about 6 ft) until their lower branches are out of reach.
- **Grass is the enemy of young trees.** Fescue and Bermuda compete hard for water and nitrogen. Sheet mulch at least out to the future drip line.
