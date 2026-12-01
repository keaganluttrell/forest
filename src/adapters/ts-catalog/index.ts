/** Adapter: the catalog as hand-written TypeScript data. */
import { validateCatalog, type Catalog } from "../../domain/catalog.ts";
import type { CatalogSource } from "../../ports/catalog-source.ts";
import { patterns } from "./patterns.ts";
import { relationships, sources } from "./relationships.ts";
import { units } from "./units.ts";

export const tsCatalogSource: CatalogSource = {
  name: "hand-written TypeScript catalog",
  load: (): Catalog => {
    const catalog: Catalog = { units, relationships, sources, patterns };
    const errors = validateCatalog(catalog);
    if (errors.length) throw new Error(`Catalog is invalid:\n  ${errors.join("\n  ")}`);
    return catalog;
  },
};
