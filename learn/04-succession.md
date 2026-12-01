# 4. Succession: designing for time

An abandoned field in Middle Tennessee changes in a predictable way: **weeds and grass → briars and cedar → sassafras, persimmon, and sumac → oak and hickory.** That process is called **ecological succession**. A food forest is a guided, sped-up version of it.

## Plan in phases

| Phase | Years | What's happening | Your yields |
|---|---|---|---|
| **Establishment** | 0–3 | Small trees, lots of sun, bare ground to cover | Strawberries, herbs, sunchokes, first berries |
| **Shrub phase** | 3–8 | Shrubs at full size, trees growing fast | Elderberry, blackberry, serviceberry, early apples |
| **Young forest** | 8–15 | Canopy closing, shade spreading | Pawpaw, persimmon, plums coming on strong |
| **Mature** | 15+ | Stable structure. You prune, thin, and harvest | Tree crops dominate; shade plants under them |

## Placeholder and nurse plants

Because trees take years to fill their space, you can **plant densely on purpose** and remove or lose plants later:

- **Nurse plants** (elderberry, false indigo, sunchokes) grow fast, feed or shelter young trees, and yield early. They're *expected* to get shaded out or cut down.
- **Placeholders** are the sun-loving annuals and short-lived perennials you grow in the gaps until the canopy arrives.

Run the example site and you'll see this: the elderberries yield from year 2 and die under the persimmons around year 15. That's fine if you planned for it and a problem if you didn't.

```bash
npm run sim -- --years 20 --map 3,10,20
```

## Questions to ask about any design

1. What does it look like in **year 1** (lots of bare ground: what covers it)?
2. What does it look like in **year 10** (who is shading whom)?
3. What happens in **year 20** (which plants are gone, and is that OK)?
4. What will I **thin or remove**, and when?
