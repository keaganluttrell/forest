# Notes for Claude

Food forest learning, simulation, and planning repo for **Middle Tennessee (USDA 7a–7b)**.

- Docs are Markdown in `learn/`. TypeScript is the config language for sites (`sites/*/site.ts`) and the plant catalog (`src/adapters/ts-catalog/`).
- Coordinates: feet, x = east, y = south (north is smaller y). Shadows fall north.
- The simulation is a teaching model. Document any new mechanic and its limits in `learn/08-modeling.md`.
- `npm run sim` runs the example site; `npm run view` writes it as a 3D page in `out/` (gitignored; three.js from a pinned CDN with SRI, see `src/adapters/view/html.ts`); `npm run catalog -- check <pattern>` checks a pattern; `npm run verify` is the full gate (typecheck, tests, every site).
- `npm run usda:fetch` refreshes `data/usda-plants/snapshot.json` from USDA PLANTS. It needs network access to plants.usda.gov and plantsservices.sc.egov.usda.gov.

## Architecture: ports and adapters

- `src/domain/`: the model (Unit, Relationship, Rule, Pattern, Check). Types and pure functions only: no file reads, no printing, no randomness. **Imports only from `domain/`.**
- `src/ports/`: interfaces the domain needs from outside. Imports only `domain/` and `ports/`.
- `src/adapters/`: everything that touches the outside world (data, CLI, later importers). May import anything.
- `src/sim/`: the growth simulation. Pure and deterministic, like `domain/`. **Imports only `domain/` and `sim/`.**
- A test (`test/domain/dependencies.test.ts`) enforces these rules.
- Catalog data lives in `src/adapters/ts-catalog/`. Rule-derived relationships are computed, never written into the data.

## Workflow: plan → build → verify

Match the process to the size of the change:

| Size | Examples | Plan | Verify |
|---|---|---|---|
| **Small** | Typo, doc wording, one plant's numbers, a test fix | None. Just do it | `npm run verify` |
| **Medium** | New plant field, new check, new CLI flag, new learn page | In chat: goal, steps, out of scope. Wait for approval. No file needed | `npm run verify` + `verify` agent |
| **Large** | Type changes, new sim mechanic, new module, anything touching many files | `plans/NNN-title.md`. Wait for approval | `npm run verify` + `verify` agent |

**When unsure, go one size up.** Any change to the types in `src/domain/*.ts` is large.

### Plan
- Large changes: write `plans/NNN-title.md` from `plans/TEMPLATE.md`, numbered in order (`001-`, `002-`...). Medium changes: the chat plan is enough, though a file is fine if it helps.
- Say what is out of scope, too.
- Stop and get the user's approval before building. Record changes they ask for in the plan.

### Build
- **Types first.** Change the types in `src/domain/*.ts` before code that uses them, and let `tsc` show every place that needs updating.
- **Tests with the change.** New behavior gets a test in `test/`. Bug fixes get a test that would have caught the bug.
- Work in small steps and run `npm run check` often, not only at the end.
- If the plan turns out wrong mid-build, stop. Update the plan and tell the user; don't quietly drift.

### Verify
1. `npm run verify` must pass (typecheck, tests, and a sim run of every site).
2. For medium and large changes, run the **`verify` agent** (`.claude/agents/verify.md`). Give it the plan (file path or the chat summary) and the list of changed files. It's read-only and reports PASS or FAIL with evidence.
3. On FAIL: fix, then verify again. Don't argue a FAIL away. Either fix it, or tell the user why you think it's wrong and let them decide.
4. Tell the user the result honestly, including anything skipped.

### Commit
- One plan → one commit (or a few clear ones). Message says what and why.
- If there's a plan file, mark it `Status: done` in the same commit.
- Push to the session's working branch only.

## Rules

**Code**
- Strict TypeScript. No `any`, and no `as` casts. Narrow `unknown` with a type guard instead (see `isSiteInput` in `src/adapters/sites/load-site.ts`, `unitId` in `src/domain/ids.ts`). `as const` is fine: it's not a cast.
- `!` non-null assertions are allowed only on array indexes that are in bounds by construction (e.g. inside a loop over that array's length).
- Data (plants, guilds, sites) is plain typed objects: no classes, no logic in data files.
- Keep the sim deterministic: no randomness unless seeded and documented.
- No new dependencies without asking. Today: `typescript`, `tsx`, `@types/node` only.

**Plant data**
- Facts must be accurate for Middle TN. Numbers are typical values. If a number is a rough guess, say so in that plant's `notes`.
- Always record toxicity, invasiveness, and juglone sensitivity in `cautions` / flags.
- Never add invasive species as plantable (autumn olive, white mulberry, bush honeysuckle, privet, Callery pear...). They can be mentioned as things to remove.
- New plants must cover zones 7a–7b (a test enforces this).

**External data**
- **Stop before importing external data.** When a step needs data from an outside source (USDA PLANTS, PFAF, GloBI, GBIF...), stop and tell the user what's needed, from where, and under what license. Don't hand-copy bulk data from memory, and never make up records or IDs.
- Use established vocabulary instead of inventing it: *Edible Forest Gardens* for layers, functions, and guild types; USDA PLANTS Characteristics for plant properties; GloBI / Relations Ontology for interaction kinds; USDA NAC for farm-scale practices. Record each mapping in `src/domain/vocabulary.ts`.
- External IDs (USDA symbol, GBIF key) come from an importer or a checked lookup. Never guess them.
- Record each source's license in its `Source` entry. Confirm PFAF's terms before importing, and check GloBI's per source dataset.
- Imports need network access to the source. The USDA PLANTS hosts were reachable from the cloud container on 2026-12-03; others (PFAF, GloBI, GBIF) are untested. Check the host is reachable before running an import.

**Docs**
- Short pages, plain language, Middle TN examples.
- If code behavior changes, update the doc that describes it in the same change.
