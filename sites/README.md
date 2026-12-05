# Sites

One folder per real (or practice) place:

```
sites/<site-name>/
  site.ts            The plan: dimensions, zone, plantings (used by `npm run sim` and `npm run view`)
  observations.md    Sun, water, soil test, existing plants, frost pockets
```

Coordinates are in feet: **x = east from the west edge, y = south from the north edge**. North is up on the maps.

Start by copying `example-backyard/`.

## Livestock

A site can also have paddocks and herds ([learn/08](../learn/08-modeling.md#livestock)):

```ts
paddocks: [
  { id: "a", label: "A", x: 0, y: 0, widthFt: 40, lengthFt: 100 }, // x, y = north-west corner
  { id: "b", label: "B", x: 40, y: 0, widthFt: 40, lengthFt: 100 },
  { id: "c", label: "C", x: 80, y: 0, widthFt: 40, lengthFt: 100 },
  { id: "d", label: "D", x: 120, y: 0, widthFt: 40, lengthFt: 100 },
],
herds: [
  // Paddocks in rotation order, days in each, and the years on the site (toYear is optional).
  // 4 paddocks × 3 days gives each paddock 9 days of rest.
  { animalId: "cattle", label: "Cattle", paddocks: ["a", "b", "c", "d"], daysPerPaddock: 3, fromYear: 6 },
],
plantings: [
  { plantId: "comfrey", x: 20, y: 50, fenced: true }, // fenced off or caged: no herd can reach it
],
```

A herd has no head count ([learn/10](../learn/10-livestock.md#why-there-are-no-stocking-rates)). See [`test/fixtures/livestock.site.ts`](../test/fixtures/livestock.site.ts) for a full example.
