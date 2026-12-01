import type { Guild } from "../types.ts";

/** Starter guilds for Middle Tennessee. See learn/03-guilds.md for the reasoning. */
export const guilds: Guild[] = [
  {
    id: "persimmon-native",
    name: "Native persimmon guild",
    description:
      "An almost all-native guild around a persimmon. Low input, drought-tolerant, and good for wildlife. Works on heavy clay.",
    center: "american-persimmon",
    members: [
      { plantId: "false-indigo", role: "Nitrogen-fixer and chop-and-drop mulch on the sunny south side" },
      { plantId: "elderberry", role: "Fast-yielding shrub while the persimmon grows" },
      { plantId: "wild-bergamot", role: "Draws pollinators and predatory insects" },
      { plantId: "yarrow", role: "Insectary groundcover at the drip line" },
      { plantId: "wild-strawberry", role: "Edible living mulch" },
    ],
  },
  {
    id: "pawpaw-understory",
    name: "Pawpaw understory patch",
    description:
      "For partial shade at a woodland edge or near an existing walnut. Every member tolerates juglone.",
    center: "pawpaw",
    members: [
      { plantId: "pawpaw", role: "Second genetically different pawpaw for pollination" },
      { plantId: "spicebush", role: "Shade-tolerant shrub; spice berries and butterflies" },
      { plantId: "elderberry", role: "Fills the brighter edge of the patch" },
      { plantId: "comfrey", role: "Mulch source and nutrient pump" },
    ],
  },
  {
    id: "apple-resistant",
    name: "Disease-resistant apple guild",
    description:
      "The classic apple guild, adjusted for Middle TN humidity and cedar-apple rust. Keep it well away from any black walnut.",
    center: "apple-disease-resistant",
    members: [
      { plantId: "apple-disease-resistant", role: "Second cultivar for cross-pollination" },
      { plantId: "comfrey", role: "Ring of mulch plants at the drip line" },
      { plantId: "white-clover", role: "Nitrogen-fixing groundcover in place of grass" },
      { plantId: "yarrow", role: "Insectary: hosts the wasps that hunt codling moth" },
      { plantId: "wild-bergamot", role: "Pollinators at bloom time and aromatic pest confusion" },
    ],
  },
];
