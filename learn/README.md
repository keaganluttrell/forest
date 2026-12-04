# Learn

A learning path, in order. Each page is short. Read one, then go try something in the simulation.

1. [Foundations](01-foundations.md): what a food forest is and isn't
2. [Layers](02-layers.md): using vertical space, and the sun budget
3. [Guilds](03-guilds.md): plants that help each other
4. [Succession](04-succession.md): designing for year 1 *and* year 20
5. [Soil and water](05-soil-and-water.md): sheet mulching, fungi, drought, and karst
6. [Middle Tennessee](06-middle-tennessee.md): climate, soils, pests, invasives, natives
7. [Design process](07-design-process.md): observe, map, simulate, plant, record
8. [How the simulation works](08-modeling.md): the model and its limits
9. [The catalog model](09-catalog-model.md): units, relationships, rules, and patterns
10. [Livestock](10-livestock.md): chickens, sheep, hogs, and cattle, and the plants that feed or poison them

Ready to act? The [playbooks](../playbooks/README.md) turn these pages into checklists, stage by stage.

Going deeper: [resources/](../resources/README.md) lists the books, organizations, and databases behind these pages, and how far to trust each one.

## Exercises

- [ ] Run `npm run sim` and figure out why the female spicebush dies but the male survives.
- [ ] Move the elderberries so they survive to year 20. What did you give up?
- [ ] Add a black walnut to the example site and see what the checks report.
- [ ] Look up your address on the USDA Web Soil Survey and write down the soil series.
- [ ] Add a plant to the catalog in [`src/adapters/ts-catalog/units.ts`](../src/adapters/ts-catalog/units.ts), such as groundnut or hardy kiwi. Follow [9. Adding to the catalog](09-catalog-model.md#adding-to-the-catalog).
