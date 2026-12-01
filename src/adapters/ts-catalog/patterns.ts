import { patternId, unitId } from "../../domain/ids.ts";
import type { Pattern } from "../../domain/pattern.ts";

export const patterns: Pattern[] = [
  {
    id: patternId("native-persimmon-guild"),
    name: "Native persimmon guild",
    kind: "mutual-support-guild",
    description: "An all-native guild around a persimmon: nitrogen, insectary, and groundcover support, plus a pawpaw understory.",
    members: [unitId("american-persimmon"), unitId("false-indigo"), unitId("yarrow"), unitId("pawpaw")],
  },
  {
    id: patternId("under-black-walnut"),
    name: "Under a black walnut",
    kind: "mutual-support-guild",
    description: "Planting near an existing black walnut, a common Middle TN situation. Includes an apple to show the conflict.",
    members: [unitId("black-walnut"), unitId("pawpaw"), unitId("american-persimmon"), unitId("apple")],
  },
];
