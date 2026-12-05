import type { SiteInput } from "../../src/adapters/sites/load-site.ts";

/**
 * An example suburban backyard in the Nashville area: 60 ft wide (east–west)
 * and 40 ft deep (north–south), with the house along the south edge.
 *
 * Copy this folder to start your own site: sites/<your-site>/site.ts
 *
 * Layout logic:
 *  - Tall trees go on the north side so they don't shade everything else.
 *  - Pawpaws sit on the east edge, where they get afternoon shade from the
 *    persimmon and neighbor's fence.
 *  - Nitrogen-fixers and mulch plants sit inside the young trees' future drip lines.
 *  - Sun-loving low plants fill the south side, nearest the house and easiest to tend.
 *
 * Livestock: a small flock of chickens rotates through four 30×20 ft paddocks
 * (the yard's quarters) from year 1. Chickens can come in at any stage
 * (playbooks/04). The comfrey is fenced off, our choice for all animals.
 *
 * Run it and look at the year-15 deaths. Can you rearrange it so the shrubs survive?
 */
const site: SiteInput = {
  name: "Example backyard (Nashville, 7b)",
  description: "A 60×40 ft backyard converted from lawn. House to the south.",
  zone: 7.5,
  widthFt: 60,
  lengthFt: 40,
  sunElevationDeg: 60,
  notes: [
    "Pretend soil test: pH 6.8, silty clay loam over limestone, organic matter 2.5%.",
    "Drainage: water ponds briefly in the NE corner after heavy rain.",
    "Wild black walnut in the neighbor's yard, about 80 ft north. Beyond juglone range, but keep watching.",
  ],
  // Four quarters of the yard. x, y = north-west corner.
  paddocks: [
    { id: "nw", label: "NW", x: 0, y: 0, widthFt: 30, lengthFt: 20 },
    { id: "ne", label: "NE", x: 30, y: 0, widthFt: 30, lengthFt: 20 },
    { id: "se", label: "SE", x: 30, y: 20, widthFt: 30, lengthFt: 20 },
    { id: "sw", label: "SW", x: 0, y: 20, widthFt: 30, lengthFt: 20 },
  ],
  herds: [
    // Rest = the other 3 paddocks × 3 days = 9 days. That passes the 7-day
    // minimum but sits at the short end of the typical 2–5 weeks (learn/08).
    { animalId: "chicken", label: "Chickens", paddocks: ["nw", "ne", "se", "sw"], daysPerPaddock: 3, fromYear: 1 },
  ],
  plantings: [
    // Canopy, north side
    { plantId: "american-persimmon", x: 20, y: 8, label: "Persimmon 'Prok'" },
    { plantId: "american-persimmon", x: 45, y: 6, label: "Persimmon (male)", sex: "male" },

    // Sub-canopy
    { plantId: "pawpaw", x: 54, y: 16, label: "Pawpaw 'Shenandoah'" },
    { plantId: "pawpaw", x: 55, y: 26, label: "Pawpaw 'Susquehanna'" },
    { plantId: "apple", x: 8, y: 24, label: "Apple 'Liberty'" },
    { plantId: "apple", x: 24, y: 26, label: "Apple 'Enterprise'" },
    { plantId: "serviceberry", x: 38, y: 22 },

    // Shrubs. The elderberries are fast "nurse" plants: they yield in year 2
    // and get shaded out as the persimmons close in. That's by design.
    { plantId: "elderberry", x: 32, y: 12, label: "Elderberry 'Adams'" },
    { plantId: "elderberry", x: 36, y: 14, label: "Elderberry 'York'" },
    { plantId: "false-indigo", x: 14, y: 16 },
    { plantId: "spicebush", x: 50, y: 20, label: "Spicebush (female)", sex: "female" },
    { plantId: "spicebush", x: 49, y: 30, label: "Spicebush (male)", sex: "male" },
    { plantId: "thornless-blackberry", x: 4, y: 36, label: "Blackberry 'Ouachita'" },

    // Herbaceous and groundcover
    // Comfrey is fenced off while the chickens are in (playbooks/04).
    { plantId: "comfrey", x: 11, y: 28, fenced: true },
    { plantId: "comfrey", x: 21, y: 30, fenced: true },
    { plantId: "wild-bergamot", x: 30, y: 34 },
    { plantId: "yarrow", x: 16, y: 36 },
    { plantId: "wild-strawberry", x: 40, y: 34 },

    // Vines, on a trellis along the west fence
    { plantId: "maypop", x: 1, y: 10 },
    { plantId: "maypop", x: 1, y: 18 },

    // Second wave in year 2, once the first plantings are established
    { plantId: "jerusalem-artichoke", x: 58, y: 38, plantedYear: 2 },
  ],
};

export default site;
