import type { SiteInput } from "../../src/adapters/sites/load-site.ts";

/**
 * Test fixture (plan 016): four paddocks side by side, with chickens from
 * year 1, hogs from year 4, and cattle from year 6, all rotated through every
 * paddock (playbook 04's order). A strip on the east edge is outside every
 * paddock.
 *
 *   x:   0    40    80   120   160   200
 *        |  A  |  B  |  C  |  D  | out |
 */
const site: SiteInput = {
  name: "Livestock fixture",
  description: "Test fixture for paddocks, herds, and fenced plantings (plan 016).",
  zone: 7.5,
  widthFt: 200,
  lengthFt: 100,
  paddocks: [
    { id: "a", label: "A", x: 0, y: 0, widthFt: 40, lengthFt: 100 },
    { id: "b", label: "B", x: 40, y: 0, widthFt: 40, lengthFt: 100 },
    { id: "c", label: "C", x: 80, y: 0, widthFt: 40, lengthFt: 100 },
    { id: "d", label: "D", x: 120, y: 0, widthFt: 40, lengthFt: 100 },
  ],
  herds: [
    { animalId: "chicken", label: "Chickens", paddocks: ["a", "b", "c", "d"], daysPerPaddock: 3, fromYear: 1 },
    { animalId: "hog", label: "Hogs", paddocks: ["a", "b", "c", "d"], daysPerPaddock: 1, fromYear: 4, toYear: 12 },
    { animalId: "cattle", label: "Cattle", paddocks: ["a", "b", "c", "d"], daysPerPaddock: 3, fromYear: 6 },
  ],
  plantings: [
    // A: black locust, unfenced.
    { plantId: "black-locust", x: 20, y: 30 },
    { plantId: "black-locust", x: 20, y: 70 },
    // B: apples.
    { plantId: "apple", x: 60, y: 30 },
    { plantId: "apple", x: 60, y: 70 },
    // C: one comfrey open, two fenced off.
    { plantId: "comfrey", x: 100, y: 20 },
    { plantId: "comfrey", x: 100, y: 50, fenced: true },
    { plantId: "comfrey", x: 100, y: 80, fenced: true },
    // D: daffodils, all fenced; an American plum planted late.
    { plantId: "daffodil", x: 130, y: 20, fenced: true },
    { plantId: "daffodil", x: 150, y: 20, fenced: true },
    { plantId: "american-plum", x: 140, y: 60, plantedYear: 8 },
    // Outside every paddock.
    { plantId: "white-oak", x: 180, y: 50 },
  ],
};

export default site;
