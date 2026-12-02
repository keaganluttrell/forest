/**
 * Port: how the rest of the app gets a catalog, without knowing where it
 * comes from. Adapters implement it: ts-catalog (hand-written TypeScript
 * data) today, and `usda-plants` wraps another source to enrich it with USDA
 * PLANTS data. A GloBI importer comes later.
 *
 * `load()` returns a catalog that has already passed `validateCatalog()`.
 */
import type { Catalog } from "../domain/catalog.ts";

export interface CatalogSource {
  /** Human-readable name, e.g. "hand-written TypeScript catalog". */
  name: string;
  load: () => Catalog;
}
