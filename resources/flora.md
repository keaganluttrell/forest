# Flora

Plant databases and lists. Use these to check the plant catalog in [`src/adapters/ts-catalog/units.ts`](../src/adapters/ts-catalog/units.ts). Growth numbers are each plant's `growth` field in the same file.

## Is it native here?

### Tennessee-Kentucky Plant Atlas
**Type:** database · **Fit:** high

The authoritative answer to "does this plant grow wild in Tennessee, and in which counties?" A species is listed only if a herbarium specimen documents it. It covers native and non-native species, with photos and county maps. Supported by the Tennessee Native Plant Society.

**Use it for:** setting `native` in the plant catalog, and checking that a plant grows in your county.

[tennessee-kentucky.plantatlas.usf.edu](https://tennessee-kentucky.plantatlas.usf.edu/)

### University of Tennessee Herbarium: vascular plant database
**Type:** database · **Fit:** high

Search Tennessee flora by name, county, or genus, including **state status** (rare, threatened, endangered).

**Use it for:** checking whether a plant on your site is rare before you clear anything.

[herbarium.utk.edu/vascular](https://herbarium.utk.edu/vascular/)

### Tennessee Native Plant Society (TNPS)
**Type:** community · **Fit:** high

Monthly online seminars, field trips, native plant sales, and the standard books: *Guide to the Vascular Plants of Tennessee* and *Wildflowers of Tennessee*.

**Use it for:** sourcing native plants and learning from local botanists.

[tnps.org](https://www.tnps.org/)

## What not to plant

### Tennessee Invasive Plant Council (TN-IPC)
**Type:** database · **Fit:** high

The standard list of **invasive plants in Tennessee**. It has a *natural areas* list (ranked by threat level) and a *disturbed habitats* list. It was formerly the TN Exotic Pest Plant Council (TN-EPPC).

**Use it for:** checking any non-native plant before it goes in the catalog, and finding what to remove on a new site.

[tnipc.org](https://www.tnipc.org/)

## Plant facts

### USDA PLANTS Database
**Type:** database · **Fit:** medium (national)

Standard names, synonyms, native status by state, distribution maps, and Conservation Plant Characteristics (national approximations).

**Use it for:** checking `scientificName` in the catalog. The `usda-plants` adapter imports each plant's USDA symbol, shade tolerance, nitrogen fixation, and bloom period from it (see [the catalog model](../learn/09-catalog-model.md#imported-data-usda-plants)).

**License:** not copyrighted, free for any use (PLANTS Help); CC0 1.0 per data.gov. Images are licensed separately and are not imported. **Cite:** Natural Resources Conservation Service. PLANTS Database. https://plants.usda.gov. Accessed 2026-12-02.

[plants.usda.gov](https://plants.usda.gov/)

### NC State Extension Gardener Plant Toolbox
**Type:** extension database · **Fit:** medium (North Carolina, a near neighbor)

Plant profiles with size, hardiness zones, light, bloom time, wildlife value, and poison severity and symptoms for people, pets, and horses.

**Use it for:** height, spread, and zones in the catalog, such as white oak, shagbark hickory, daffodil, and the nitrogen-fixers added in plan 014.

[plants.ces.ncsu.edu](https://plants.ces.ncsu.edu/) · [Narcissus](https://plants.ces.ncsu.edu/plants/narcissus/) · [Narcissus pseudonarcissus](https://plants.ces.ncsu.edu/plants/narcissus-pseudonarcissus/)

### USDA Forest Service: Fire Effects Information System (FEIS)
**Type:** research reviews · **Fit:** medium (national, often with Tennessee records)

Literature reviews of each species: native range, habitat, growth, nitrogen fixation, value to livestock and wildlife, and fire. Each review cites its studies.

**Use it for:** checking whether a legume really fixes nitrogen (honeylocust and eastern redbud don't), native range, and livestock and deer use, as for black locust (Stone 2009), New Jersey tea (Coladonato 1993), and partridge pea (Tesky 1992).

[FEIS](https://research.fs.usda.gov/feis) · [Black locust](https://research.fs.usda.gov/feis/species-reviews/robpse) · [New Jersey tea](https://research.fs.usda.gov/feis/species-reviews/ceaame) · [Partridge pea](https://research.fs.usda.gov/feis/species-reviews/chafas)

### USDA Forest Service: Silvics of North America
**Type:** reference · **Fit:** medium (national)

The Forest Service's 1990 handbook of North American trees, one chapter per species: range, climate, soils, growth, shade tolerance, and seed crops.

**Use it for:** tree heights, shade tolerance, and seed-bearing ages, as for white oak, shagbark hickory, and black locust ("a nitrogen fixer", "very intolerant of shade").

[Black locust](https://research.fs.usda.gov/silvics/black-locust)

### USDA NRCS plant guides and fact sheets
**Type:** government · **Fit:** medium (national)

Short guides on a species' uses, establishment, and problems, from the NRCS Plant Materials Program.

**Use it for:** nitrogen fixation, site needs, and weediness, as for black locust (Belt 2025), hazel alder (smooth alder fact sheet), partridge pea (Houck & Row), and groundnut (Stevens).

[Black locust](https://plants.sc.egov.usda.gov/DocumentLibrary/plantguide/pdf/pg_rops.pdf) · [Hazel alder](https://plants.usda.gov/DocumentLibrary/factsheet/pdf/fs_alse2.pdf) · [Partridge pea](https://plants.sc.egov.usda.gov/DocumentLibrary/plantguide/pdf/pg_chfa2.pdf) · [Groundnut](https://plants.sc.egov.usda.gov/DocumentLibrary/plantguide/pdf/pg_apam.pdf)

### UT Extension: home fruit series
**Type:** extension publications · **Fit:** high (Tennessee)

Free PDFs on growing fruit at home in Tennessee. *Selecting … for Residential Production in Tennessee* (W895) rates cultivars by difficulty and says which crops suit which parts of the state: blueberries (W895-A), caneberries (W895-B), grapes (W895-E), and peaches, plums, and cherries (W895-F). *Planting and Managing … for Residential Production in Tennessee* (W1297) covers site, planting, pruning, and pests for blueberries (W1297-A), caneberries (W1297-B), and strawberries (W1297-C). *Disease and Insect Control in Home Fruit Plantings* (PB1622) gives the spray schedules.

**Use it for:** checking whether a fruit suits Middle TN before it goes in the catalog, as for black raspberry and summer grape, and for why peaches and cherries are left out.

[W895 series](https://solutions.tennessee.edu/publicationseries/W895/) · [W1297 series](https://solutions.tennessee.edu/publicationseries/W1297/) · [PB1622](https://solutions.tennessee.edu/publication/PB1622/)

### Lady Bird Johnson Wildflower Center: Native Plant Database
**Type:** database · **Fit:** medium (national, Texas-based)

Native plant profiles with light, water, and soil needs, bloom times, and wildlife value. Search by state.

**Use it for:** checking light and soil needs (`minLight`, notes) for native plants.

[wildflower.org/plants](https://www.wildflower.org/plants/)

## Soil

### USDA Web Soil Survey
**Type:** database · **Fit:** high

Draw your property on a map and get the **soil series**, drainage class, depth to bedrock, typical pH, and limits for building or farming.

**Use it for:** the first step on any new site, before you buy a single plant.

[websoilsurvey.nrcs.usda.gov](https://websoilsurvey.nrcs.usda.gov/)

### UT Soil, Plant and Pest Center
**Type:** extension · **Fit:** high

The lab for your actual soil test. It's cheap and comes with recommendations. See [organizations](organizations.md#ut-extension-university-of-tennessee).

**Use it for:** real pH and nutrient numbers for `sites/<name>/observations.md`.

[soillab.tennessee.edu](https://soillab.tennessee.edu/)
