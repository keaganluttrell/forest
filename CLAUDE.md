# Notes for Claude

Food forest learning, simulation, and planning repo for **Middle Tennessee (USDA 7a–7b)**.

- Docs are Markdown in `learn/`. TypeScript is the config language for sites (`sites/*/site.ts`) and the plant catalog (`src/catalog/`).
- Coordinates: feet, x = east, y = south (north is smaller y). Shadows fall north.
- Run `npm run check` (tsc + node:test) after changes. `npm run sim` runs the example site.
- Plant facts should be accurate for Middle TN. Flag invasives, toxicity, and juglone sensitivity in `cautions`. Never recommend planting invasives (e.g. autumn olive, white mulberry).
- The simulation is a teaching model. Document any new mechanic and its limits in `learn/08-modeling.md`.
