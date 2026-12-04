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
  // ── Livestock (resources/fauna.md) ──
  {
    id: sourceId("purdue-sipac-toxic-plants"),
    title: "Purdue SIPAC Toxic Plants: White Clover",
    url: "https://ag.purdue.edu/department/arge/PACs/sipac/toxic-plants/white-clover.html",
  },
  {
    id: sourceId("cornell-weed-id-poisonous-trees"),
    title: "Cornell Weed Identification: Poisonous Trees of Pasture",
    url: "https://blogs.cornell.edu/weedid/poisonoustreesofpasture",
  },
  {
    id: sourceId("uaex-fsa3104"),
    title: "University of Arkansas Cooperative Extension FSA3104: Acorn Poisoning in Cattle (Jeremy Powell)",
    url: "https://www.uaex.uada.edu/publications/pdf/FSA-3104.pdf",
  },
  {
    id: sourceId("cornell-small-farms-sheep-bloat"),
    title: "Cornell Small Farms: Pasture Bloat in Sheep (Ulf Kintzel, 2010)",
    url: "https://smallfarms.cornell.edu/2010/10/pasture-bloat-in-sheep/",
  },
  {
    id: sourceId("osu-em9320"),
    title: "Oregon State University Extension EM 9320: Chicken tractors: Moveable flocks help manage orchard pests (Miller, Witmer, Brewer 2021)",
    url: "https://extension.oregonstate.edu/catalog/em-9320-chicken-tractors-moveable-flocks-help-manage-orchard-pests",
  },
  {
    // The paper is behind Springer's login. The URL is the page actually read: The Pig Site's summary of it (loaded 2026-12-02).
    id: sourceId("buehrer-grieshop-2014"),
    title:
      "Buehrer & Grieshop 2014, Postharvest grazing of hogs in organic fruit orchards for weed, fruit, and insect pest management, Organic Agriculture 4(3):223–232, doi:10.1007/s13165-014-0076-0. Page read: The Pig Site's summary of the paper (2014-11-25)",
    url: "https://www.thepigsite.com/articles/postharvest-grazing-of-hogs-in-organic-fruit-orchards-for-weed-fruit-and-insect-pest-management",
  },
  {
    id: sourceId("feedipedia-jerusalem-artichoke"),
    title: "Feedipedia (INRAE, CIRAD, AFZ, FAO): Jerusalem artichoke (Helianthus tuberosus)",
    url: "https://www.feedipedia.org/node/544",
    license: "© INRA, CIRAD, AFZ and FAO. Reproduction encouraged for private study, research, teaching, and limited non-commercial use, with attribution (feedipedia.org copyright page).",
  },
  {
    id: sourceId("feedipedia-comfrey"),
    title: "Feedipedia (INRAE, CIRAD, AFZ, FAO): Russian comfrey (Symphytum × uplandicum) (Tran G., 2015)",
    url: "https://www.feedipedia.org/node/92",
    license: "© INRA, CIRAD, AFZ and FAO. Reproduction encouraged for private study, research, teaching, and limited non-commercial use, with attribution (feedipedia.org copyright page).",
  },
  {
    id: sourceId("alberta-agdex13351"),
    title: "Government of Alberta, Agriculture: Poisonous Outdoor Plants – Garden Plants: Flowers (Agdex 13351, Nov 2010)",
    url: "https://www1.agric.gov.ab.ca/$department/deptdocs.nsf/all/agdex13351",
    license: "© Government of Alberta. Quoted only.",
  },
  {
    id: sourceId("cornell-plants-poisonous-to-livestock"),
    title: "Cornell University Department of Animal Science: Plants Poisonous to Livestock, Robinia pseudoacacia",
    url: "https://poisonousplants.ansci.cornell.edu/php/plants.php?action=indiv&byname=scientific&keynum=74",
    license: "© Cornell University. Quoted only.",
  },
  {
    id: sourceId("feis-robinia-pseudoacacia"),
    title: "Stone, K. R. 2009. Robinia pseudoacacia, black locust. Fire Effects Information System (FEIS), USDA Forest Service, Rocky Mountain Research Station",
    url: "https://research.fs.usda.gov/feis/species-reviews/robpse",
    license: "US federal government work (USDA Forest Service). Quoted with citation.",
  },
  {
    id: sourceId("feis-chamaecrista-fasciculata"),
    title: "Tesky, J. L. 1992. Chamaecrista fasciculata. Fire Effects Information System (FEIS), USDA Forest Service, Rocky Mountain Research Station",
    url: "https://research.fs.usda.gov/feis/species-reviews/chafas",
    license: "US federal government work (USDA Forest Service). Quoted with citation.",
  },
  // ── Fungi (resources/flora.md, "Mushrooms") ──
  {
    id: sourceId("ccd-cpa-cp5-mushrooms-tn"),
    title: "Wolff, B. & M. Ernst (2022). Growing and Marketing Mushrooms in Tennessee: Basic Considerations. CCD-CPA-CP-5, Center for Crop Diversification, University of Kentucky, with UT Center for Profitable Agriculture",
    url: "https://ccd.uky.edu/sites/default/files/2024-12/ccd-cpa-cp-5_mushrooms.pdf",
  },
  {
    id: sourceId("ccd-cp79-gourmet-mushrooms"),
    title: "Kaiser, C. & M. Ernst (2021). Gourmet & Medicinal Mushrooms. CCD-CP-79, Center for Crop Diversification, University of Kentucky",
    url: "https://ccd.uky.edu/sites/default/files/2024-11/ccd-cp-079_gourmet-and-medicinal-mushrooms.pdf",
  },
  {
    id: sourceId("nac-an13-exotic-mushrooms"),
    title: "USDA National Agroforestry Center, Agroforestry Notes AN-13 (Forest Farming 2): Farming Exotic Mushrooms in the Forest (July 1999)",
    url: "https://www.fs.usda.gov/nac/assets/documents/agroforestrynotes/an13ff02.pdf",
    license: "US federal government work (USDA Forest Service and NRCS). Quoted with citation.",
  },
  {
    id: sourceId("cornell-small-farms-outdoor-mushrooms"),
    title: "Cornell Small Farms Program: Specialty Mushrooms, Outdoor Production",
    url: "https://smallfarms.cornell.edu/resources/outdoor-production/",
    license: "© 2026 Cornell Small Farms Program, All Rights Reserved. Quoted only.",
  },
  {
    id: sourceId("ncsu-richmond-outdoor-mushrooms"),
    title: "N.C. Cooperative Extension, Richmond County Center: Outdoor Mushroom Cultivation (Kinsey Watkins, 2025)",
    url: "https://richmond.ces.ncsu.edu/news/outdoor-mushroom-cultivation/",
  },
  {
    id: sourceId("ncsu-henderson-shiitake"),
    title: "N.C. Cooperative Extension, Henderson County Center: Forcing Shiitake Mushroom Logs to Fruit (Karen Blaedow, 2020, updated 2023)",
    url: "https://henderson.ces.ncsu.edu/news/forcing-shiitake-mushroom-logs-to-fruit/",
  },
  {
    id: sourceId("aces-unp0027-shiitake"),
    title: "Alabama Cooperative Extension System UNP-0027: Shiitake Mushroom Gardening (revised May 2026)",
    url: "https://www.aces.edu/wp-content/uploads/2026/05/UNP-0027_ShiitakeMushroomGardening_051826_RL.pdf",
    license: "© 2026 by the Alabama Cooperative Extension System. All rights reserved. Quoted only.",
  },
  {
    id: sourceId("mdc-oyster-mushroom"),
    title: "Missouri Department of Conservation Field Guide: Oyster Mushroom",
    url: "https://mdc.mo.gov/discover-nature/field-guide/oyster-mushroom",
    license: "Copyright ©2026 Conservation Commission of Missouri. All Rights Reserved. Quoted only.",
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

  // ── Livestock ──
  {
    from: unitId("sheep"),
    to: unitId("white-clover"),
    kind: "eats",
    effect: "helps",
    why: "Clover is good sheep forage. One New York grazier keeps 50–70% legumes in his sheep pasture and manages bloat by keeping the sheep full and moving them in the evening.",
    evidence: { level: "practitioner", source: sourceId("cornell-small-farms-sheep-bloat") },
  },
  {
    from: unitId("white-clover"),
    to: unitId("sheep"),
    kind: "toxic-to",
    effect: "harms",
    why: "Lush clover can bloat sheep, worst after rain or dew and at the pre-bud and bloom stages.",
    evidence: { level: "extension", source: sourceId("purdue-sipac-toxic-plants") },
  },
  {
    from: unitId("american-plum"),
    to: unitId("sheep"),
    kind: "toxic-to",
    effect: "harms",
    why: "Prunus leaves hold cyanogenic glycosides that poison sheep; wilted leaves, after drought or frost, are the most toxic.",
    evidence: { level: "extension", source: sourceId("cornell-weed-id-poisonous-trees") },
  },
  {
    from: unitId("elderberry"),
    to: unitId("sheep"),
    kind: "toxic-to",
    effect: "harms",
    why: "All parts of elderberry are poisonous to sheep, especially new growth and wilted plants.",
    evidence: { level: "extension", source: sourceId("cornell-weed-id-poisonous-trees") },
  },
  {
    from: unitId("white-oak"),
    to: unitId("sheep"),
    kind: "toxic-to",
    effect: "harms",
    why: "Oak tannins in acorns, buds, and young leaves poison sheep, usually when oak makes up about half the diet. Feed hay when forage is short, and rake up acorns in mast years.",
    evidence: { level: "extension", source: sourceId("cornell-weed-id-poisonous-trees") },
  },
  {
    from: unitId("white-oak"),
    to: unitId("chicken"),
    kind: "toxic-to",
    effect: "harms",
    why: "Arkansas Extension FSA3104 lists chickens among animals oaks can intermittently poison (genus-level; no dose or detail given).",
    evidence: { level: "extension", source: sourceId("uaex-fsa3104") },
  },
  {
    from: unitId("chicken"),
    to: unitId("apple"),
    kind: "controls-pests-of",
    effect: "helps",
    why: "Codling moth and apple maggot larvae drop from the fruit to the orchard floor, where foraging chickens eat them. Partial control, not a complete solution.",
    evidence: { level: "extension", source: sourceId("osu-em9320") },
  },
  {
    from: unitId("hog"),
    to: unitId("apple"),
    kind: "eats",
    effect: "helps",
    why: "Turned in after harvest, hogs ate all the leftover fruit on the orchard floor (Buehrer & Grieshop 2014, read via The Pig Site's summary).",
    evidence: { level: "research", source: sourceId("buehrer-grieshop-2014") },
  },
  {
    from: unitId("hog"),
    to: unitId("jerusalem-artichoke"),
    kind: "eats",
    effect: "helps",
    why: "Pigs dig and eat the tubers once the stems are cut. Not in rain, when they may damage the soil, and limit their daily time on the patch.",
    evidence: { level: "research", source: sourceId("feedipedia-jerusalem-artichoke") },
  },

  // ── Cattle (plan 014) ──
  {
    from: unitId("white-oak"),
    to: unitId("cattle"),
    kind: "toxic-to",
    effect: "harms",
    why: "Oak tannins in acorns, buds, and young leaves poison cattle, usually when oak makes up about half the diet, and pregnant beef cows that eat oak can have deformed 'acorn calves'. Feed hay when forage is short, and rake up acorns in mast years.",
    evidence: { level: "extension", source: sourceId("cornell-weed-id-poisonous-trees") },
  },
  {
    from: unitId("american-plum"),
    to: unitId("cattle"),
    kind: "toxic-to",
    effect: "harms",
    why: "Prunus leaves hold cyanogenic glycosides that poison cattle; wilted leaves, after drought or frost, are the most toxic. Genus-level for American plum.",
    evidence: { level: "extension", source: sourceId("cornell-weed-id-poisonous-trees") },
  },
  {
    from: unitId("elderberry"),
    to: unitId("cattle"),
    kind: "toxic-to",
    effect: "harms",
    why: "All parts of elderberry are poisonous to cattle, especially new growth and wilted plants. Cattle and sheep are the most affected.",
    evidence: { level: "extension", source: sourceId("cornell-weed-id-poisonous-trees") },
  },
  {
    from: unitId("white-clover"),
    to: unitId("cattle"),
    kind: "toxic-to",
    effect: "harms",
    why: "Lush clover can bloat cattle, worst after rain or dew and at the pre-bud and bloom stages.",
    evidence: { level: "extension", source: sourceId("purdue-sipac-toxic-plants") },
  },
  {
    from: unitId("daffodil"),
    to: unitId("cattle"),
    kind: "toxic-to",
    effect: "harms",
    why: "Daffodil can poison cattle, with convulsions, drowsiness, and gastroenteritis. All parts are poisonous, especially the bulbs.",
    evidence: { level: "extension", source: sourceId("alberta-agdex13351") },
  },
  {
    from: unitId("comfrey"),
    to: unitId("cattle"),
    kind: "toxic-to",
    effect: "harms",
    why: "Comfrey's pyrrolizidine alkaloids cause acute necrosis of the liver and lungs in cattle and horses. Fence it off while cattle are in.",
    evidence: { level: "research", source: sourceId("feedipedia-comfrey") },
  },

  // ── Black locust and partridge pea (plan 014) ──
  {
    from: unitId("black-locust"),
    to: unitId("cattle"),
    kind: "toxic-to",
    effect: "harms",
    why: "Black locust's toxins, robin and phasin, are highest in the bark, seeds, and new growth, and cattle are among the livestock most often affected. Plant it outside paddocks, or fence it off.",
    evidence: { level: "extension", source: sourceId("cornell-weed-id-poisonous-trees") },
  },
  {
    from: unitId("black-locust"),
    to: unitId("chicken"),
    kind: "toxic-to",
    effect: "harms",
    why: "Poultry are among the livestock most often poisoned by black locust; the toxins are highest in the bark and seeds.",
    evidence: { level: "extension", source: sourceId("cornell-weed-id-poisonous-trees") },
  },
  {
    from: unitId("black-locust"),
    to: unitId("sheep"),
    kind: "toxic-to",
    effect: "harms",
    why: "Black locust bark, leaves, and seeds poison livestock, sheep among them. The NRCS plant guide calls toxicity to sheep unclear, so treat it as a risk and fence it off.",
    evidence: { level: "extension", source: sourceId("cornell-plants-poisonous-to-livestock") },
  },
  {
    from: unitId("partridge-pea"),
    to: unitId("cattle"),
    kind: "toxic-to",
    effect: "harms",
    why: "Partridge pea foliage can be poisonous and should be considered potentially dangerous to cattle; livestock that eat large quantities may be stressed and die.",
    evidence: { level: "research", source: sourceId("feis-chamaecrista-fasciculata") },
  },
  {
    from: unitId("cattle"),
    to: unitId("black-locust"),
    kind: "eats",
    effect: "harms",
    why: "On an abandoned North Carolina orchard, cattle defoliated black locust shoots again and again; after 4 seasons, 75% of the locust was dead in the cattle-only pasture. Keep cattle off young locust.",
    evidence: { level: "research", source: sourceId("feis-robinia-pseudoacacia") },
  },

  // ── Fungi ──
  {
    from: unitId("shiitake"),
    to: unitId("white-oak"),
    kind: "acquires-nutrients-from",
    effect: "helps",
    why: "Shiitake is grown on freshly cut white oak logs; the first flush typically comes a year or two after inoculation.",
    evidence: { level: "extension", source: sourceId("ncsu-henderson-shiitake") },
  },
];
