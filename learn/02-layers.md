# 2. The layers

A natural forest edge has plants at every height. A food forest uses each one. The `Layer` type in [`src/domain/unit.ts`](../src/domain/unit.ts) uses the same names.

```
  canopy        ████████████          30 ft +    persimmon, chestnut, walnut, mulberry
  sub-canopy       ██████             10–30 ft   pawpaw, apple, plum, serviceberry
  shrub              ████             3–10 ft    elderberry, spicebush, blackberry
  herbaceous          ▓▓              1–4 ft     comfrey, bergamot, herbs
  groundcover         ░░░░░           < 1 ft     strawberry, clover, yarrow
  root                 ¦¦             below      sunchoke, (onions, garlic)
  vine            §  climbs everything           maypop, muscadine
```

## Layer by layer (with Middle TN examples)

**Canopy (30 ft+).** The big trees. In a small yard you may have room for only one or two, or none. Place them on the **north** side so their shade falls away from everything else.
*Examples: American persimmon, Chinese chestnut, red mulberry, pecan, black locust (nitrogen; poisonous to livestock, so keep it out of paddocks). Black walnut is usually already there.*

**Sub-canopy (10–30 ft).** Small fruit trees. For most backyards, this is the real "canopy."
*Examples: pawpaw, semi-dwarf apple, American plum, serviceberry.*

**Shrub (3–10 ft).** Berries and support shrubs. Shrubs yield fast, so they pay you back while trees grow.
*Examples: elderberry, spicebush, thornless blackberry, and for nitrogen: false indigo, New Jersey tea (dry sites), hazel alder (wet sites; it can top 10 ft).*

**Herbaceous (1–4 ft).** Perennial herbs and support plants: mulch makers, pollinator magnets, medicinals.
*Examples: comfrey, wild bergamot, mountain mint, chives, and for nitrogen: blue wild indigo, partridge pea (an annual that reseeds).*

**Groundcover (< 1 ft).** Living mulch that keeps soil covered and weeds out.
*Examples: wild strawberry, white clover, yarrow, creeping thyme.*

**Root.** Plants grown for underground parts. Plant them where digging won't disturb tree roots.
*Examples: Jerusalem artichoke, garlic, groundnut (Apios americana).*

**Vine.** Climbers use vertical space. Give them a trellis or a tree that can handle them. Never let a vigorous vine climb a young fruit tree.
*Examples: maypop, muscadine, hardy kiwi, groundnut (a nitrogen-fixer with edible tubers; the catalog files it as a vine because it climbs).*

**Fungi are not a layer here.** Some guides count mushrooms as an eighth, "fungal" layer. NCAT describes forest gardens with "up to eight vertical layers of plants and fungi", and Nashville's Grow Enrichment food forest lists wine cap as its "Fungal Layer" *(NCAT IP651)*. Dave Jacke's online synopsis of *Edible Forest Gardens* treats layers as vegetation and puts mushrooms under food webs, so the catalog keeps fungi as their own kind of unit, with how they're grown instead of a height ([09](09-catalog-model.md#1-unit-a-living-thing-with-properties)).

## The sun budget

Every layer competes for the same sunlight. Two rules handle most of it:

1. **Tall on the north, short on the south.** At Nashville's latitude (~36°N), midday shadows always point north.
2. **Leave gaps.** Aim for **no more than 60–70% canopy cover at maturity**. The simulation reports cover each year, so you can watch it close in.

Shade tolerance varies a lot. Spicebush and pawpaw (when young) handle shade. Apples, plums, muscadines, and sunchokes want full sun. Each plant's `minLight` value in the catalog encodes this.
