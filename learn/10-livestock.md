# 10. Livestock

Chickens, sheep, hogs, and cattle are in the catalog. They're **units** like the plants ([9](09-catalog-model.md)), marked `livestock: true` so they don't show up as wildlife. The links between them and the plants are recorded from sources, one citation per pair. Try:

```bash
npm run catalog -- show chicken
npm run catalog -- show sheep
npm run catalog -- show cattle
npm run catalog -- check walnut-silvopasture
```

A site can draw paddocks and rotate herds through them, and `npm run sim` reports the first year each herd can reach a plant it has an edge with, such as cattle reaching black locust ([8](08-modeling.md#livestock)). Those are events only: there's no grazing, browse damage, manure, or rooting in the model.

## What each animal does here

**Chickens under apples.** Codling moth and apple maggot larvae drop out of the fruit onto the ground to pupate, where chickens can eat them. In Middle TN, apples ripen and drop from August to October. Oregon State's trial (EM 9320) found chickens give *partial* pest and weed control, not a complete solution. Predators took many of their free-range hens, so give the flock a coop that shelters them.

**Hogs for cleanup.** After harvest, hogs in organic orchards ate all the leftover fruit on the ground, which can harbor pest larvae, and they bared the ground and cut back the grass (Buehrer & Grieshop 2014, read via The Pig Site's summary because the paper is behind a login). They'll also dig Jerusalem artichokes: sunchokes are dug November to March here, so a hog can do the digging once the stems are cut. Feedipedia says not to do it in the rain, when pigs may damage the soil, and to limit their daily time on the patch.

**Sheep in a walnut–clover pasture.** The `walnut-silvopasture` pattern puts sheep on white clover under black walnut. The University of Missouri Center for Agroforestry (AF1001) lists black walnut among silvopasture nut trees and sheep among its livestock. Clover tolerates juglone and fixes nitrogen. The catch is **bloat**: lush clover can bloat sheep, worst after rain or dew and from pre-bud to bloom (Purdue). The pattern check flags it as a conflict on purpose. It's a risk to manage, not a reason to skip clover. One New York grazier keeps his sheep full and moves them onto new pasture in the evening, so they're too full to bloat when the morning dew comes.

## Plants that poison livestock

These are `toxic-to` edges, and each plant's cautions say the same thing:

- **White clover → sheep and cattle**: bloat (Purdue).
- **American plum → sheep and cattle**: the leaves hold cyanogenic glycosides. Wilted leaves are the most toxic: Cornell Weed ID names trees stressed by drought or frost.
- **Elderberry → sheep and cattle**: all parts are poisonous, especially new growth and wilted plants (Cornell). The elderberry entry notes that it "loves the moist spots and creek edges common in Middle TN", so check paddock edges along creeks for it.
- **White oak → sheep and cattle**: tannins in the acorns, buds, and young leaves. Cattle and sheep are hit hardest, goats and swine less, and it usually takes about half the diet as oak (Cornell Weed ID). Pregnant beef cows that eat oak can have deformed "acorn calves". Feed hay when forage is short, and rake up acorns in mast years.
- **White oak → chickens**: Arkansas Extension FSA3104 lists chickens among animals oaks can intermittently poison. It gives no dose or detail, so this edge is thin.
- **Black locust → cattle, chickens, and sheep**: the toxins are highest in the bark, seeds, and new growth. Cornell Weed ID names horses, cattle, and poultry, and says "it is best to avoid planting black locust as a shade tree in or around pastures". Cornell's livestock database adds sheep and goats. Contrast: the NRCS plant guide calls toxicity to cattle and sheep "unclear" and says most ruminants limit their intake. The harm runs both ways: cattle browsing a North Carolina pasture killed 75% of the young locust in 4 seasons (FEIS), so the catalog also records **cattle eats black locust** as a harm. **Our choice:** plant black locust outside paddocks, or fence it off while animals are in.
- **Partridge pea → cattle**: the foliage "should be considered potentially dangerous to cattle", and livestock that eat large quantities may die (FEIS).

Comfrey and daffodil each have one `toxic-to` edge, to cattle. They have none to sheep, hogs, or chickens, because no source checked names those animals as poisoned by eating the plants. Their cautions say what is known for each animal:

- **Daffodil → cattle**: all parts are poisonous, especially the bulbs. It "can cause poisoning in cattle" (Alberta Agriculture). Purdue says pets are primarily at risk from garden bulbs.
- **Comfrey → cattle**: its alkaloids poison cattle and horses (Feedipedia). Feedipedia says fresh comfrey is palatable to sheep, pigs, and poultry, and pigs did fine on up to a fifth of their diet. Chicks dosed with an extract of a related comfrey showed signs of poisoning in a USDA lab study, but that's not the plant eaten.

Fence both off while animals are in ([playbook 04](../playbooks/04-adding-livestock.md#plants-under-the-trees-toxicity)).

## Young trees

Keep livestock off young trees until they're established, or protect them with electric fence (UMCA).

For the signs that each animal is ready, and how to protect the trees, see [playbook 04](../playbooks/04-adding-livestock.md).

## What's sourced, and what isn't

Every link above cites a source that was checked when it was added: Purdue, Cornell, Arkansas Extension, Alberta Agriculture, FEIS, Oregon State, Feedipedia, a summary of Buehrer & Grieshop, UMCA, and USDA NAC. None of them is from Tennessee. These were left out because no source could be found or loaded: black walnut and any livestock, chickens eating dropped fruit or clover, hogs and chestnuts or persimmons, livestock toxicity for apple, and mulberry as fodder. A feral-swine caution waits until TWRA's wild hog page can be checked.

Comfrey's and daffodil's livestock cautions cite Feedipedia, Merck, Brown et al. 2016 (a USDA lab study in chicks), Alberta Agriculture, Purdue WS-9, the ASPCA, and NC State. Feedipedia names cattle for comfrey, and Alberta Agriculture names cattle for daffodil, so each has an edge to cattle. None names sheep, hogs, or chickens as poisoned by eating the plants (Brown dosed chicks with an extract), so neither has an edge to them.

## Why there are no stocking rates

How many animals an acre can carry depends on the forage growing on that land, that season. It's the livestock version of a yield target, which this project doesn't set (see VISION.md). So the catalog gives **observe-and-move** guidance instead: watch the forage and the animals, and move them on.

The same goes for the sim: a herd has no head count. Its only numbers are days per paddock and the rest that gives each paddock, checked against Hamilton's 1-week grazing period and Tuskegee's 7-day shortest recovery ([8](08-modeling.md#livestock)).
