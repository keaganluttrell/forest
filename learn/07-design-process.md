# 7. The design process

A simple, repeatable process. Each step produces a file in your `sites/<name>/` folder.

For farm scale (buying land, a first planting block), follow the [playbooks](../playbooks/README.md).

## 1. Observe (ideally for a full year)

Write down what you notice in `sites/<name>/observations.md`:

- **Sun.** Where does the sun hit in June vs. December? Which spots are shaded by buildings or existing trees?
- **Water.** Where does water flow and pond after a big rain?
- **Wind.** Which direction do winter winds come from (usually NW)?
- **Soil.** Get a soil test (see [05-soil-and-water](05-soil-and-water.md)) and dig a few holes. How deep before you hit clay or rock?
- **Existing plants.** What's already there? Black walnuts? Invasives to clear? Wild persimmons that could serve as pollinators?
- **Frost pockets.** Where does frost linger on cold mornings?
- **Access.** Paths, hose reach, where you'll carry mulch, where the deer come in.

## 2. Goals

What do you actually want to eat, and how much time can you give it? A plan for "lots of fruit for fresh eating" looks different from "low-maintenance wildlife habitat with some snacks."

## 3. Map and place

1. Measure the site and set up coordinates: x = feet east from the west edge, y = feet south from the north edge.
2. Place **canopy trees first** at mature spacing, mostly on the north side.
3. Add sub-canopy trees in the sunny gaps.
4. Add shrubs, then herbs and groundcovers in guilds around each tree.
5. Write it as `sites/<name>/site.ts`, copied from the example.

## 4. Simulate and check

```bash
npm run sim -- sites/<name>/site.ts --years 25 --map 3,10,25
```

Look for:
- **Design-check warnings**: juglone, missing pollinators, crowding, zone problems.
- **Deaths from shade.** Planned (nurse plants) or a mistake?
- **Canopy cover.** Above ~70% at maturity means you've planted too many big trees.

Change the plan and run again. Trying ideas is cheap here and expensive in the ground.

## 5. Phase the work

You don't have to plant everything at once. A common order:

1. **Fall:** clear invasives, then sheet mulch.
2. **Late winter (Feb–Mar):** plant bare-root trees and shrubs. This is the best planting window in Middle TN.
3. **Spring:** add herbs, groundcovers, and pollinator plants.
4. **Following years:** fill in, adjust, and replace what failed.

Use `plantedYear` in your site config to model a phased plan.

## 6. Keep a journal

Record what you planted, what died, what fruited, and what you'd change in `journal/`. Use the observations to correct the plant numbers in the catalog. Your yard is better data than any book.
