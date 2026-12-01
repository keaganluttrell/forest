/**
 * Relationships recorded from sources. Rule-derived ones (juglone, nitrogen)
 * are not written here. The domain computes them.
 */
import { sourceId, unitId } from "../../domain/ids.ts";
import type { Relationship } from "../../domain/relationship.ts";
import type { Source } from "../../domain/catalog.ts";

export const sources: Source[] = [
  {
    id: sourceId("nwf-keystone-plants"),
    title: "National Wildlife Federation: Native Plant Finder and Keystone Plants",
    url: "https://www.nwf.org/keystoneplants",
  },
  {
    id: sourceId("xerces-society"),
    title: "Xerces Society: pollinator and beneficial insect guides",
    url: "https://xerces.org/pollinator-conservation/pollinator-friendly-plant-lists",
  },
  {
    id: sourceId("ut-extension"),
    title: "UT Extension: fruit and wildlife damage publications",
    url: "https://utextension.tennessee.edu/",
  },
];

export const relationships: Relationship[] = [
  {
    from: unitId("pawpaw"),
    to: unitId("zebra-swallowtail"),
    kind: "host-of",
    effect: "helps",
    why: "Zebra swallowtail caterpillars eat only pawpaw and its relatives. In Middle TN, pawpaw is their host.",
    evidence: { level: "research", source: sourceId("nwf-keystone-plants") },
  },
  {
    from: unitId("parasitoid-wasps"),
    to: unitId("yarrow"),
    kind: "visits-flowers-of",
    effect: "helps",
    why: "Yarrow's tiny flowers feed adult parasitoid wasps, which then hunt pest caterpillars nearby.",
    evidence: { level: "research", source: sourceId("xerces-society") },
  },
  {
    from: unitId("white-tailed-deer"),
    to: unitId("apple"),
    kind: "eats",
    effect: "harms",
    why: "Deer browse young apple trees. Cage them 5–6 ft high until the lower branches are out of reach.",
    evidence: { level: "extension", source: sourceId("ut-extension") },
  },
];
