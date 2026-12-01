/** Small hand-made units for domain tests, independent of the real catalog data. */
import { unitId } from "../../src/domain/ids.ts";
import type { Animal, Plant, Trait } from "../../src/domain/unit.ts";

export function plant(id: string, traits: Trait[], extra: Partial<Plant> = {}): Plant {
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
    produces: [{ what: "fruit", months: [8] }],
    heightFt: 15,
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
    ...extra,
  };
}
