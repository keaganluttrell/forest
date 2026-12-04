import { patternId, unitId } from "../../domain/ids.ts";
import type { Pattern } from "../../domain/pattern.ts";

/** Starter patterns for Middle Tennessee. See learn/03-guilds.md for the reasoning. */
export const patterns: Pattern[] = [
  {
    id: patternId("native-persimmon-guild"),
    name: "Native persimmon guild",
    kind: "mutual-support-guild",
    description:
      "An almost all-native guild around a persimmon. Low input, drought-tolerant, and good for wildlife. Works on heavy clay. False indigo fixes nitrogen and gives chop-and-drop mulch on the sunny south side; elderberry is a fast-yielding shrub while the persimmon grows; wild bergamot draws pollinators and predatory insects; yarrow is an insectary groundcover at the drip line; wild strawberry is an edible living mulch.",
    members: [
      unitId("american-persimmon"),
      unitId("false-indigo"),
      unitId("elderberry"),
      unitId("wild-bergamot"),
      unitId("yarrow"),
      unitId("wild-strawberry"),
    ],
  },
  {
    id: patternId("pawpaw-understory"),
    name: "Pawpaw understory patch",
    kind: "mutual-support-guild",
    description:
      "For partial shade at a woodland edge or near an existing walnut. Pawpaw, spicebush, and elderberry tolerate juglone; comfrey's tolerance is unknown. Plant a second, genetically different pawpaw for pollination; spicebush is a shade-tolerant shrub with spice berries and butterflies; elderberry fills the brighter edge of the patch; comfrey is a mulch source.",
    members: [unitId("pawpaw"), unitId("spicebush"), unitId("elderberry"), unitId("comfrey")],
  },
  {
    id: patternId("disease-resistant-apple-guild"),
    name: "Disease-resistant apple guild",
    kind: "mutual-support-guild",
    description:
      "The classic apple guild, adjusted for Middle TN humidity and cedar-apple rust. Keep it well away from any black walnut. Plant a second cultivar for cross-pollination; ring the drip line with comfrey for mulch; white clover is a nitrogen-fixing groundcover in place of grass; yarrow is an insectary that hosts the wasps that hunt codling moth; wild bergamot brings pollinators at bloom time.",
    members: [unitId("apple"), unitId("comfrey"), unitId("white-clover"), unitId("yarrow"), unitId("wild-bergamot")],
  },
  {
    id: patternId("under-black-walnut"),
    name: "Under a black walnut",
    kind: "mutual-support-guild",
    description: "Planting near an existing black walnut, a common Middle TN situation. Includes an apple to show the conflict.",
    members: [unitId("black-walnut"), unitId("pawpaw"), unitId("american-persimmon"), unitId("apple")],
  },
  {
    id: patternId("walnut-silvopasture"),
    name: "Walnut silvopasture",
    kind: "silvopasture",
    description:
      "Sheep grazing white clover under black walnut. The University of Missouri Center for Agroforestry (AF1001) lists black walnut among silvopasture nut trees and sheep among its livestock; USDA NAC defines the practice. White clover fixes nitrogen and tolerates juglone. Includes the clover to show the bloat conflict on purpose, as under-black-walnut includes the apple: graze clover with care, not without it. Keep the sheep off the young trees until they're established.",
    members: [unitId("black-walnut"), unitId("white-clover"), unitId("sheep")],
  },
  {
    id: patternId("oak-guild"),
    name: "White oak guild",
    kind: "mutual-support-guild",
    description:
      "Mark Shepard's oak companions (Stallings' notes from his 2014 class), fitted to Middle TN with UT Extension's home fruit series. Hazelnut and apple are his; American plum is his stone fruit, since UT says 'Stone fruits are the most challenging fruit crops to grow in Tennessee' (W895-F). Black raspberry is his raspberry, though UT calls it 'Challenging to grow in many parts of TN' (W895-B). Missouri gooseberry fills his currant and gooseberry, and summer grape ('Norton') his grape; UT says 'Diligent disease management is still required' for American bunch grapes (W895-E). False indigo fixes nitrogen, wild bergamot draws pollinators and predatory insects, and wild strawberry covers the ground. Give the grape its own trellis: it can smother small trees.",
    members: [
      unitId("white-oak"),
      unitId("american-hazelnut"),
      unitId("apple"),
      unitId("american-plum"),
      unitId("black-raspberry"),
      unitId("missouri-gooseberry"),
      unitId("summer-grape"),
      unitId("false-indigo"),
      unitId("wild-bergamot"),
      unitId("wild-strawberry"),
    ],
  },
  {
    id: patternId("hickory-guild"),
    name: "Shagbark hickory guild",
    kind: "mutual-support-guild",
    description:
      "Mark Shepard's hickory companions (Stallings' notes from his 2014 class), fitted to Middle TN. Persimmon and pawpaw are his; American plum is his Prunus, since UT says 'Stone fruits are the most challenging fruit crops to grow in Tennessee' (W895-F). Black raspberry and elderberry are his berries, though UT calls black raspberry 'Challenging to grow in many parts of TN' (W895-B). Summer grape ('Norton') is his grape; UT says 'Diligent disease management is still required' for American bunch grapes (W895-E). Maypop is his passionfruit. False indigo fixes nitrogen, and yarrow is an insectary groundcover. Give the grape its own trellis: it can smother small trees.",
    members: [
      unitId("shagbark-hickory"),
      unitId("american-persimmon"),
      unitId("pawpaw"),
      unitId("american-plum"),
      unitId("black-raspberry"),
      unitId("elderberry"),
      unitId("summer-grape"),
      unitId("maypop"),
      unitId("false-indigo"),
      unitId("yarrow"),
    ],
  },
];
