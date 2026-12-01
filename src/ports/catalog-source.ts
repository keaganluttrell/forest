/**
 * Port: how the rest of the app gets a catalog, without knowing where it
 * comes from. Adapters implement it: hand-written TypeScript data today, and
 * later USDA PLANTS and GloBI importers.
 *
 * `load()` returns a catalog that has already passed `validateCatalog()`.
 */
import type { Catalog } from "../domain/catalog.ts";

export interface CatalogSource {
  /** Human-readable name, e.g. "hand-written TypeScript catalog". */
  name: string;
  load: () => Catalog;
}
