/** Small hand-made units for domain tests, independent of the real catalog data. */
import { unitId } from "../../src/domain/ids.ts";
import { isFood, type Animal, type Fungus, type Plant, type Trait } from "../../src/domain/unit.ts";

export function plant(id: string, traits: Trait[], extra: Partial<Plant> = {}): Plant {
  const produces = extra.produces ?? [{ what: "fruit", months: [8] }];
  // Keeps validateCatalog's rule: yearsToFirstYield is null exactly when nothing is food.
  const yearsToFirstYield = produces.some(isFood) ? 3 : null;
  return {
    kind: "plant",
    id: unitId(id),
    commonName: id,
    scientificName: id,
    native: true,
    traits,
    cautions: [],
    notes: [],
    externalIds: {},
    layer: "sub-canopy",
    produces,
    heightFt: 15,
    spreadFt: 15,
    pollination: { kind: "self" },
    growth: { yearsToMature: 8, yearsToFirstYield, minLight: 0.6, canopyDensity: 0.6 },
    zones: { min: 5, max: 8 },
    ...extra,
  };
}

export function animal(id: string, extra: Partial<Animal> = {}): Animal {
  return {
    kind: "animal",
    id: unitId(id),
    commonName: id,
    scientificName: id,
    native: true,
    traits: [],
    cautions: [],
    notes: [],
    externalIds: {},
    group: "insect",
    livestock: false,
    ...extra,
  };
}

export function fungus(id: string, extra: Partial<Fungus> = {}): Fungus {
  return {
    kind: "fungus",
    id: unitId(id),
    commonName: id,
    scientificName: id,
    native: false,
    traits: [],
    cautions: [],
    notes: [],
    externalIds: {},
    methods: ["log"],
    produces: [{ what: "mushroom", months: [5] }],
    ...extra,
  };
}
