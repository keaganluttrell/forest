/**
 * Where our terms come from. Every trait, relationship kind, and pattern kind
 * must have an entry. `Record<...>` makes a missing one a compile error.
 *
 * USDA PLANTS field names and values were confirmed against USDA PLANTS on
 * 2026-12-01: the PLANTS Help Document (Conservation Plant Characteristics),
 * https://plants.usda.gov/DocumentLibrary/Pdf/PLANTS_Help_Document.pdf, and the
 * site's data service, https://plantsservices.sc.egov.usda.gov/api/
 * (PlantProfile, PlantCharacteristics). GloBI interaction names come from
 * GloBI's documentation; confirm them against the real data before writing
 * that importer.
 */
import type { RelationshipKind } from "./relationship.ts";
import type { PatternKind } from "./pattern.ts";
import type { Animal, Fungus, Layer, Plant, Trait } from "./unit.ts";

export type VocabularySource = "edible-forest-gardens" | "usda-plants" | "globi" | "usda-nac" | "local";

export interface Term {
  meaning: string;
  source: VocabularySource;
  /** The term as the source spells it. */
  sourceTerm: string;
}

export const traitTerms: Record<Trait, Term> = {
  "nitrogen-fixer": { meaning: "Hosts bacteria that fix nitrogen from the air.", source: "edible-forest-gardens", sourceTerm: "nitrogen fixer" },
  insectary: { meaning: "Flowers that feed pollinators and predatory or parasitoid insects.", source: "edible-forest-gardens", sourceTerm: "insectary plant" },
  groundcover: { meaning: "Low plant that covers bare soil.", source: "edible-forest-gardens", sourceTerm: "ground cover" },
  "mulch-maker": { meaning: "Grown to be cut for mulch (chop and drop).", source: "edible-forest-gardens", sourceTerm: "mulch maker" },
  "makes-juglone": { meaning: "Roots release juglone, which harms sensitive plants.", source: "local", sourceTerm: "juglone producer" },
  "juglone-sensitive": { meaning: "Stunted or killed by juglone.", source: "local", sourceTerm: "juglone sensitive" },
  "juglone-tolerant": { meaning: "Grows normally near black walnut.", source: "local", sourceTerm: "juglone tolerant" },
  // Lossy: USDA rates Low/Medium/High; we keep only "Low" as this trait. An importer may want a full field.
  "deer-resistant": {
    meaning: "Deer rarely browse it: USDA PLANTS rates its Palatable Browse Animal Low. Extension deer-damage ratings (such as Rutgers E271) are a different measure and go in the plant's notes, not this trait.",
    source: "usda-plants",
    sourceTerm: "Palatable Browse Animal: Low",
  },
  spreads: { meaning: "Spreads by roots, runners, or suckers beyond where planted.", source: "edible-forest-gardens", sourceTerm: "running / thicket-forming habit" },
};

/**
 * Our layer names are shorter; EFG's are recorded here.
 * Fungi aren't a layer: Jacke's synopsis of Edible Forest Gardens treats layers
 * as vegetation and puts mushrooms under food webs. NCAT IP651's "Fungal Layer"
 * is a practitioner term. Fungi are a unit kind instead (see fungusFieldTerms).
 */
export const layerTerms: Record<Layer, Term> = {
  canopy: { meaning: "Tall trees, 30 ft and up.", source: "edible-forest-gardens", sourceTerm: "tall-tree layer (canopy)" },
  "sub-canopy": { meaning: "Small trees, 10–30 ft.", source: "edible-forest-gardens", sourceTerm: "low-tree layer" },
  shrub: { meaning: "Woody plants, 3–10 ft.", source: "edible-forest-gardens", sourceTerm: "shrub layer" },
  herbaceous: { meaning: "Non-woody plants, 1–4 ft.", source: "edible-forest-gardens", sourceTerm: "herbaceous layer" },
  groundcover: { meaning: "Low plants that cover the soil.", source: "edible-forest-gardens", sourceTerm: "ground-cover layer" },
  root: { meaning: "Plants grown for underground parts.", source: "edible-forest-gardens", sourceTerm: "underground layer" },
  vine: { meaning: "Climbers.", source: "edible-forest-gardens", sourceTerm: "vine layer" },
};

export const relationshipTerms: Record<RelationshipKind, Term> = {
  "host-of": { meaning: "From is food or home for To (e.g. a caterpillar's host plant).", source: "globi", sourceTerm: "hostOf" },
  pollinates: { meaning: "From pollinates To.", source: "globi", sourceTerm: "pollinates" },
  "visits-flowers-of": { meaning: "From feeds at To's flowers.", source: "globi", sourceTerm: "visitsFlowersOf" },
  eats: { meaning: "From eats To (including deer browsing and livestock forage).", source: "globi", sourceTerm: "eats" },
  "parasite-of": { meaning: "From lives on or in To, at its expense.", source: "globi", sourceTerm: "parasiteOf" },
  "pathogen-of": { meaning: "From causes disease in To.", source: "globi", sourceTerm: "pathogenOf" },
  // Not "eats" (RO_0002470 needs a mouth) or "host-of" (a living host): cut logs are dead wood.
  // Checked 2026-12-03 against GloBI's interaction types and EBI OLS.
  "acquires-nutrients-from": {
    meaning: "From (a fungus) feeds on To's wood: cut logs, stumps, or chips of that tree.",
    source: "globi",
    sourceTerm: "acquiresNutrientsFrom (RO_0002457)",
  },
  juglone: { meaning: "From's juglone reaches To.", source: "local", sourceTerm: "allelopathy (juglone)" },
  nitrogen: { meaning: "From supplies nitrogen to To through leaf and root turnover.", source: "local", sourceTerm: "nitrogen support" },
  mulches: { meaning: "From is cut as mulch for To.", source: "local", sourceTerm: "chop and drop" },
  decoys: { meaning: "From draws a pest or bird away from To.", source: "local", sourceTerm: "decoy / trap crop" },
  // GloBI has no toxicity interaction (checked 2026-12-02), so this one is local.
  "toxic-to": {
    meaning: "From (a plant) is poisonous to To (an animal). The plant's cautions say the same in prose.",
    source: "local",
    sourceTerm: "poisonous to (livestock poisonous-plant lists: Purdue, Cornell)",
  },
  "controls-pests-of": { meaning: "From (an animal) eats or kills pests of To (a plant).", source: "local", sourceTerm: "biological pest control" },
};

export const patternTerms: Record<PatternKind, Term> = {
  "mutual-support-guild": { meaning: "Plants placed together to help each other.", source: "edible-forest-gardens", sourceTerm: "mutual-support guild" },
  "resource-partitioning-guild": { meaning: "Plants that share a space by using different resources (light, depth, season).", source: "edible-forest-gardens", sourceTerm: "resource-partitioning guild" },
  "alley-row": { meaning: "Rows of trees with crops or forage in the alleys.", source: "usda-nac", sourceTerm: "alley cropping" },
  windbreak: { meaning: "Rows of trees and shrubs that slow the wind.", source: "usda-nac", sourceTerm: "windbreak" },
  silvopasture: { meaning: "Trees, forage, and livestock on the same land.", source: "usda-nac", sourceTerm: "silvopasture" },
  "forest-farming": { meaning: "Crops grown under a managed forest canopy.", source: "usda-nac", sourceTerm: "forest farming" },
  "riparian-buffer": { meaning: "Trees and shrubs along a stream.", source: "usda-nac", sourceTerm: "riparian forest buffer" },
};

type PlantField =
  | "layer"
  | "heightFt"
  | "spreadFt"
  | "zones"
  | "shadeTolerance"
  | "nitrogenFixation"
  | "bloomMonths"
  | "produces"
  | "pollination"
  | "growth";

export const plantFieldTerms: Record<PlantField & keyof Plant, Term> = {
  layer: { meaning: "Vertical layer of the forest.", source: "edible-forest-gardens", sourceTerm: "layer" },
  heightFt: {
    meaning: "Typical mature height in feet for Middle Tennessee, entered by hand and checked against a regional range (NC State Extension or UT Extension) where one exists; a plant's notes say when it isn't. Not imported: USDA's figure is national and often taller.",
    source: "usda-plants",
    sourceTerm: "Height, Mature (feet)",
  },
  spreadFt: { meaning: "Typical mature crown width in feet. USDA PLANTS has no crown-width field.", source: "local", sourceTerm: "mature spread" },
  zones: { meaning: "USDA hardiness zones it survives. USDA gives the lowest temperature in the plant's historical range, not a zone; a zone would be derived from it. Not imported.", source: "usda-plants", sourceTerm: "Temperature, Minimum (°F)" },
  shadeTolerance: { meaning: "How much shade it tolerates.", source: "usda-plants", sourceTerm: "Shade Tolerance" },
  nitrogenFixation: { meaning: "How much nitrogen it fixes. USDA thresholds: Low under 85, Medium 85–160, High over 160 lb N/acre/yr.", source: "usda-plants", sourceTerm: "Nitrogen Fixation" },
  bloomMonths: { meaning: "Months it flowers. USDA's Bloom Period is a season (when most bloom happens, nationwide); the importer turns it into months with a fixed season→month table, which is lossy.", source: "usda-plants", sourceTerm: "Bloom Period" },
  produces: { meaning: "What it yields and when. USDA's Fruit/Seed Period (the seasons fruit is visibly present) is related, not imported.", source: "usda-plants", sourceTerm: "Fruit/Seed Period Begin/End" },
  pollination: {
    meaning: "How it sets fruit: alone (self), only with a genetically different plant of its group nearby (needs-partner), or with separate male and female plants (dioecious).",
    source: "local",
    sourceTerm: "cross-pollination required / dioecious",
  },
  growth: {
    meaning: "The growth simulation's numbers: years to mature size and to first harvest, the light it needs, and how much light its crown blocks. Typical values, not measurements. Related, not imported: USDA's Growth Rate, Height at 20 Years, Maximum (feet), and Foliage Porosity Summer.",
    source: "local",
    sourceTerm: "growth model parameters",
  },
};

export const animalFieldTerms: Record<("group" | "livestock") & keyof Animal, Term> = {
  group: { meaning: "Broad animal group: insect, bird, mammal, or other.", source: "local", sourceTerm: "animal group" },
  livestock: {
    meaning: "Raised on the farm, as opposed to wildlife. Chickens count, as NAC counts them.",
    source: "usda-nac",
    sourceTerm: "Potential livestock choices include: cattle, sheep, goats, horses, turkeys, chickens",
  },
};

export const fungusFieldTerms: Record<"methods" & keyof Fungus, Term> = {
  methods: {
    meaning: "How it's grown outdoors: on cut logs, on stumps, on totems (log sections stacked on end), or in beds of wood chips or straw.",
    source: "local",
    sourceTerm: "Preferred Methods: Bolts, Stumps, Beds (Cornell Small Farms); logs, totems, and beds (NC State Extension)",
  },
};

/**
 * Grazing terms for paddocks and herds on a site (plan 016). Wording from
 * USDA NAC: Hamilton (ed.), Silvopasture handbook (2008), p. 42–43 and the
 * glossary (p. 70).
 */
export const grazingTerms: Record<"paddock" | "rotational-grazing" | "grazing-period" | "recovery-period", Term> = {
  paddock: { meaning: "A fenced area used to confine livestock. On a site, a rectangle.", source: "usda-nac", sourceTerm: "paddock" },
  "rotational-grazing": {
    meaning: "Recurring periods of grazing and recovery, with animals rotated among paddocks. A herd with one paddock is continuous grazing instead.",
    source: "usda-nac",
    sourceTerm: "rotational grazing",
  },
  "grazing-period": { meaning: "Days a herd spends in one paddock before it moves on (a herd's daysPerPaddock).", source: "usda-nac", sourceTerm: "grazing period" },
  "recovery-period": {
    meaning: "Days a paddock rests while its forage regrows. On a site: (paddocks − 1) × daysPerPaddock.",
    source: "usda-nac",
    sourceTerm: "recovery period",
  },
};
