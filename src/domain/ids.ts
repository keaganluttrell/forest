/**
 * Branded ids. A UnitId is a string at runtime, but the compiler won't let a
 * plain string stand in for one: ids must go through `unitId()`, which checks
 * the format. References to ids that don't exist are caught by
 * `validateCatalog()` when the catalog loads.
 */

declare const brand: unique symbol;
type Brand<T, B extends string> = T & { readonly [brand]: B };

export type UnitId = Brand<string, "UnitId">;
export type SourceId = Brand<string, "SourceId">;
export type PatternId = Brand<string, "PatternId">;

/** kebab-case: lowercase letters and digits, separated by single hyphens. */
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function isUnitId(s: string): s is UnitId {
  return KEBAB.test(s);
}
function isSourceId(s: string): s is SourceId {
  return KEBAB.test(s);
}
function isPatternId(s: string): s is PatternId {
  return KEBAB.test(s);
}

export function unitId(s: string): UnitId {
  if (!isUnitId(s)) throw new Error(`Invalid unit id "${s}": use kebab-case, e.g. "black-walnut".`);
  return s;
}

export function sourceId(s: string): SourceId {
  if (!isSourceId(s)) throw new Error(`Invalid source id "${s}": use kebab-case.`);
  return s;
}

export function patternId(s: string): PatternId {
  if (!isPatternId(s)) throw new Error(`Invalid pattern id "${s}": use kebab-case.`);
  return s;
}
