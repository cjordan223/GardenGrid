# GardenGrid Baseline Planning Specification

**Garden:** Personal square-foot garden in the Halcyon / Arroyo Grande, California corridor  
**Primary use:** Baseline crop-selection and planning document for the GardenGrid application  
**Audience:** Gardener and developer  
**Date:** 2026-05-01  
**Status:** Working baseline, intended to be revised as the app and garden evolve

---

## 1. Planning Philosophy

This garden should not be treated as a pure production system or an assembly line. The goal is a practical, nutrient-rich, enjoyable personal garden that balances:

1. **High-use crops** — vegetables and herbs likely to be eaten often.
2. **High-leverage crops** — crops that are expensive, fragile, unusually good fresh, or useful in small quantities.
3. **Nutrient density** — especially leafy greens, herbs, alliums, roots with edible greens, and compact fruiting crops.
4. **Climate fit** — plants that tolerate cool marine mornings, fog, coastal humidity, and moderate summer heat.
5. **Personal-garden value** — snackable, beautiful, fragrant, unusual, or experimental crops that make the garden rewarding beyond calories and yield.

The system should recommend intelligent defaults, but it should also leave room for a small number of “delight” crops: strawberries, edible flowers, sorrel, cucamelons, ground cherries, shishito peppers, alpine strawberries, or similar items that are useful or enjoyable even if they are not maximum-yield choices.

---

## 2. Site and Climate Assumptions

### Location

- **Region:** Arroyo Grande, California
- **Microclimate focus:** Halcyon corridor / valley-influenced coastal microclimate
- **Garden style:** Square-foot gardening, raised beds
- **Observed app state:** Two 4×8 beds, 64 total squares
- **Original planning document basis:** 32-square framework; this baseline scales the logic to both 32 and 64 squares

### Climate Pattern

The garden is assumed to sit in a coastal-influenced, fog-prone area with relatively mild temperatures.

Important implications:

- **May planting is viable**, but warm-season crops may start slowly.
- **June Gloom / marine layer** can reduce heat accumulation and slow ripening of heat-loving crops.
- **Leaf wetness and humidity** increase powdery mildew and fungal disease risk.
- **Natural rainfall is minimal in summer**, so irrigation must be intentional.
- **Nighttime coolness matters** more than average daytime warmth for tomatoes, peppers, eggplant, melons, and cucurbits.

### Soil Assumptions

- Likely productive alluvial loam, described in the prior document as Elder / Mocho loam logic.
- Good fertility and water-holding capacity are expected.
- Soil may be neutral to slightly alkaline.
- Acid-loving crops such as blueberries should generally be handled in containers rather than the main bed.

### Gopher Protection

For this location, the app should treat gopher protection as a hard viability flag.

**Rule:** A bed is not considered fully viable unless it has 1/2-inch hardware cloth or equivalent gopher exclusion beneath the growing zone.

Suggested app field:

```yaml
gopher_protection_required: true
gopher_protection_confirmed: boolean
```

---

## 3. Current GardenGrid App Context

Based on the current app view:

- The app supports a visual square-foot bed layout.
- Current layout shows **2 beds**, each **4×8**, for **64 total squares**.
- Current planted count is **7 squares**.
- Currently visible planted crops:
  - Basil
  - Asparagus ×2
  - Hot pepper
  - Beets
  - Bell pepper
  - Pole beans
- The app has a right-side summary panel with:
  - Total beds
  - Total squares
  - Planted count
  - Percent planted
  - Harvest timeline by crop
- The app appears to support plan, calendar, catalog, settings, print, visual, and info views.

### Developer Note

The app should support at least three planning layers:

1. **Actual layout** — what is planted now.
2. **Recommended baseline layout** — what the system suggests for this site and season.
3. **Scenario / future layout** — planning variants for later seasons or personal preferences.

This lets the gardener compare current decisions against a recommended baseline without forcing the garden into a rigid plan.

---

## 4. Crop-Selection Model

The crop recommender should not rank crops by yield alone. Use a weighted model.

### Recommended Scoring Dimensions

| Dimension | Meaning | Example high-scoring crops |
|---|---|---|
| Practicality | Frequently used, easy to harvest, low waste | Scallions, parsley, basil, chard, cherry tomatoes |
| Nutrient density | High micronutrient value per square | Chard, kale, beet greens, parsley, cress, arugula |
| Climate fit | Performs well in cool coastal conditions | Chard, kale, parsley, beets, carrots, strawberries |
| Freshness advantage | Much better fresh than store-bought | Strawberries, basil, cherry tomatoes, herbs, peas |
| Space efficiency | Strong output from limited square footage | Scallions, carrots, beets, greens, trellised beans |
| Personal-garden value | Snackable, beautiful, unusual, fragrant, fun | Strawberries, nasturtium, sorrel, cucamelon, ground cherry |
| Maintenance burden | Lower is better unless intentionally experimental | Chard, parsley, scallions, bush beans |
| Disease risk | Lower is better in foggy conditions | Chard, kale, scallions, parsley |

### Suggested Formula

This does not need to be final, but it gives the developer a starting point.

```text
crop_score =
  0.22 * practicality_score +
  0.20 * nutrient_density_score +
  0.18 * climate_fit_score +
  0.15 * freshness_advantage_score +
  0.10 * space_efficiency_score +
  0.10 * personal_garden_value_score -
  0.05 * maintenance_burden_score -
  0.05 * disease_risk_score
```

### Important Design Requirement

The app should allow a few lower-efficiency crops when they provide personal value. This can be modeled as an **experiment quota** or **delight quota**.

Suggested setting:

```yaml
personal_garden_mode: true
experiment_square_allowance:
  32_square_plan: 2-4
  64_square_plan: 4-8
```

---

## 5. Recommended Crop Categories

### A. Nutrient-Dense Core Crops

These should form the backbone of the garden.

| Crop | Why it belongs | Suggested density / use |
|---|---|---|
| Swiss chard | Very productive, cut-and-come-again, strong nutrient profile, coastal tolerant | 2–4 per square depending on variety |
| Lacinato kale | Reliable coastal brassica, nutrient-dense, useful cooked or raw | 1 per square |
| Beets | Dual-use crop: roots plus highly nutritious greens | 9 per square for small roots |
| Parsley | Treat as a vegetable-herb, not just garnish; nutrient-dense and useful | 1–4 per square depending on harvest style |
| Scallions / bunching onions | Dense planting, year-round utility, frequent kitchen use | 16 per square |
| Carrots | Practical, compact, good companion with alliums | 16 per square if soil is loose |
| Arugula / cress / leaf lettuce | Fast, repeatable, high freshness value | Succession sow every 2–3 weeks |

### B. Fruiting and Trellised Crops

These provide flavor and enjoyment, but should not dominate the garden in a foggy coastal site.

| Crop | Recommendation | Notes |
|---|---|---|
| Cherry tomato | Strongly recommended | Prefer small-fruited, early, fog-tolerant types. Use trellis/cage. |
| Pole beans | Recommended | Good vertical crop; watch humidity and airflow. |
| Bush beans | Recommended if trellis space is limited | Productive and easy, but less vertical leverage. |
| Shishito pepper | Recommended | High personal-garden value; snackable and productive. |
| Jalapeño or small hot pepper | Recommended if used often | Practical, compact, and useful in small amounts. |
| Bell pepper | Conditional | Useful but often less reliable in cool coastal sites than smaller peppers. |
| Cucumber / cucamelon | Conditional | Use trellis; prioritize airflow. Cucamelon has higher novelty value. |
| Ground cherry | Experimental | Fun, snackable, unusual; give it space and warmth. |
| Eggplant | Low priority | Needs more heat; only use the warmest microspot. |
| Melons | Generally avoid | Usually poor fit for foggy, low-heat-unit conditions. |

### C. Herbs

Herbs should be divided into annual high-use herbs and perennial edge/container herbs.

#### Keep in Main Grid

| Crop | Reason |
|---|---|
| Basil | High-value seasonal herb; excellent with tomatoes |
| Parsley | Nutrient-dense, culinary, repeat harvest |
| Cilantro | Useful if eaten often; succession crop, not permanent allocation |
| Chives | Compact perennial allium; high kitchen value |

#### Move Outside Main Grid When Possible

| Crop | Better location |
|---|---|
| Thyme | Pot, edge, or dry herb strip |
| Oregano | Pot or perennial strip; can spread |
| Rosemary | Separate perennial zone, not core square-foot bed |
| Lavender | Pollinator/perennial border, not main production bed |
| Sage | Pot or dry edge zone |

### D. Personal-Garden Value Crops

These are not purely utilitarian but are appropriate for a personal garden.

| Crop | Value |
|---|---|
| Day-neutral strawberries | Fresh snack crop; high enjoyment; strong garden reward |
| Alpine strawberries | Lower yield but high novelty and flavor value |
| Sorrel | Perennial lemony green; useful in salads, sauces, eggs, and soups |
| Nasturtium | Edible flowers and leaves; visual interest; pollinator value |
| Calendula | Edible petals, flowers, beneficial insects |
| Borage | Pollinator value; edible flowers; can become large |
| Upland cress | Easier than true watercress; peppery, nutrient-dense green |
| Cucamelon | Fun trellised novelty; snack/pickle crop |
| Ground cherry | Snackable novelty fruit; good personal garden crop if space allows |

---

## 6. Crops to De-Prioritize in the Main Bed

These crops are not forbidden, but the app should flag them as lower-priority for a small personal square-foot garden in this microclimate.

| Crop | Reason | Better alternative |
|---|---|---|
| Bulk potatoes | Cheap, bulky, and space-consuming | 1 novelty square or grow bags |
| Corn | Poor square-foot efficiency unless grown in a larger block | Beans, tomatoes, greens |
| Melons | Need more heat and space | Strawberries, ground cherries, cucamelons |
| Large slicing tomatoes | More ripening risk under fog and cool nights | Cherry tomatoes, early small tomatoes |
| Standard zucchini | Productive but spatially aggressive | Trellised cucumber, compact summer squash only if desired |
| Blueberries in main bed | Acidic soil requirement conflicts with main-bed pH | Container blueberries with acid mix |
| Asparagus in annual rotation bed | Long-term perennial space lock; slow establishment | Dedicated perennial bed or outside main grid |

### Asparagus Note

The current app screenshot shows asparagus planted in the grid. This should be flagged by the app as a **perennial commitment**.

Asparagus is not a bad crop, but it behaves differently from annual vegetables:

- It occupies space for years.
- It generally should not be rotated like annual crops.
- It has a delayed harvest payoff.
- It may be better in a dedicated perennial bed or border.

Suggested app flag:

```yaml
crop: asparagus
category: perennial_vegetable
space_lock_years: 10+
rotation_compatible: false
recommendation: "Use only if intentionally dedicating this square/bed to a perennial crop."
```

---

## 7. Recommended 64-Square Baseline Layout

The current app shows two 4×8 beds, or 64 squares total. This is the preferred baseline for the current application state.

### Bed-Level Strategy

| Bed | Role | Notes |
|---|---|---|
| Bed 1 | Warm-season, trellised, herbs, experimental crops | Use north side for trellises. Keep airflow high. |
| Bed 2 | Nutrient-dense greens, roots, alliums, strawberries, succession crops | More stable, practical, repeat-harvest bed. |

### 64-Square Allocation

| Category | Squares | Purpose |
|---|---:|---|
| Nutrient-dense greens | 14–16 | Chard, kale, beet greens, parsley, arugula/cress, lettuce |
| Roots and alliums | 12–14 | Carrots, beets, scallions, green garlic, radish/salad turnip |
| Fruiting / trellised crops | 12–14 | Cherry tomatoes, beans, peppers, cucumber/cucamelon |
| Herbs | 6–8 | Basil, parsley, chives, cilantro succession |
| Strawberries / small fruit | 4–8 | Day-neutral strawberries; optional alpine strawberry edge |
| Personal-garden experiments | 4–8 | Sorrel, edible flowers, ground cherry, cucamelon, unusual greens |
| Open / succession squares | 4–6 | Reseeding, replacements, failures, seasonal pivots |

### Example 64-Square Crop Plan

| Crop | Squares | Notes |
|---|---:|---|
| Cherry tomato | 3 | Trellised/caged; use early or cherry types |
| Pole beans | 4 | North trellis; do not overcrowd |
| Peppers, mixed | 4 | Prefer shishito, jalapeño, small sweet pepper; bell pepper optional |
| Cucamelon or cucumber | 2 | Trellised; choose one unless there is ample space |
| Ground cherry | 1 | Optional novelty fruit |
| Basil | 3 | Near tomatoes but not crowding them |
| Parsley | 3 | Treat as nutrient-dense herb/green |
| Chives or scallion reserve | 1 | Perennial/utility allium |
| Swiss chard | 4 | Main repeat-harvest green |
| Kale or collards | 4 | Main brassica greens |
| Beets | 4 | Roots plus greens |
| Carrots | 4 | Loose soil; pair near alliums |
| Scallions / bunching onions | 4 | Dense, high-use, practical |
| Green garlic or leeks | 2 | Useful allium category |
| Arugula / upland cress / lettuce | 4 | Succession squares |
| Strawberries | 6 | Prefer edge or accessible squares |
| Sorrel | 1 | Perennial lemony green |
| Nasturtium / calendula | 2 | Edible flowers and beneficial insects |
| New potatoes | 1–2 | Optional novelty, not bulk production |
| Open succession / backup | 4–6 | Leave deliberately flexible |

---

## 8. Scaled 32-Square Baseline Layout

If the app or planning document needs a smaller 32-square model, use this allocation.

| Category | Squares | Suggested crops |
|---|---:|---|
| Fruiting / trellised crops | 8 | 2 cherry tomatoes, 2 beans, 2 peppers, 1 cucumber/cucamelon, 1 novelty fruit |
| Nutrient-dense greens | 8 | 2 chard, 2 kale/collards, 2 beets, 1 parsley, 1 arugula/cress/lettuce |
| Roots and alliums | 8 | 2 carrots, 2 scallions, 1 green garlic, 1 radish/turnip, 1 new potato, 1 leek/chive/onion |
| Personal-garden value | 8 | 3 strawberries, 1 basil, 1 sorrel, 1 edible flower, 1 succession square, 1 wildcard |

---

## 9. Layout Rules for the App

### Trellis Placement

**Rule:** Trellised crops should default to the north side of a bed to reduce shading of smaller crops.

Crops requiring trellis/cage support:

- Pole beans
- Cherry tomatoes
- Cucumbers
- Cucamelons
- Tall peas
- Indeterminate tomatoes

Suggested metadata:

```yaml
requires_trellis: true
preferred_bed_edge: north
shade_casting: medium_to_high
```

### Airflow and Fog-Disease Logic

Because the site is fog-prone, the app should warn against overcrowding humidity-sensitive crops.

Higher fungal-risk crops:

- Tomatoes
- Beans
- Cucumbers
- Squash
- Peas
- Strawberries

Suggested app behavior:

- Warn if too many fungal-risk crops are clustered.
- Warn if tomato, bean, cucumber, and squash squares are packed together without airflow spacing.
- Increase fungal-alert frequency in May, June, and July.
- Recommend pruning lower tomato leaves and avoiding overhead irrigation.

### Companion / Neighbor Logic

Use companion rules lightly. They should guide placement but not overrule practical spacing, sunlight, and airflow.

| Pairing | Rule |
|---|---|
| Tomato + basil | Good pairing, but avoid crowding tomato airflow |
| Carrot + scallion/onion | Good pairing; alliums may help mask carrot scent |
| Beans + alliums | Avoid direct clustering if using strict companion logic |
| Strawberries + borage/calendula | Good beneficial-insect / personal-value pairing |
| Brassicas + nasturtium | Useful, but nasturtium can sprawl |

### Perennial Lock Logic

Perennial crops should be visibly marked in the UI.

Examples:

- Asparagus
- Sorrel
- Strawberries
- Chives
- Thyme
- Oregano
- Rosemary

Suggested UI indicators:

```yaml
is_perennial: true
rotation_locked: true|false
expected_lifespan_years: number
move_difficulty: low|medium|high
```

---

## 10. Planting Timing Logic

### May 14 Planting Date

May 14 is a reasonable start date for many summer crops, but the app should account for coastal coolness.

Recommended May actions:

| Crop group | Best method |
|---|---|
| Tomatoes | Transplants, not seed |
| Peppers | Transplants, not seed |
| Basil | Transplants or direct sow in warm microspot |
| Beans | Direct sow acceptable |
| Beets | Direct sow acceptable |
| Carrots | Direct sow |
| Scallions | Starts or seed |
| Chard/kale | Starts for faster production; seed also possible |
| Strawberries | Nursery starts; long-term reset better in late summer/fall |
| Cucamelon/cucumber | Transplant or direct sow once soil is warm enough |

### Succession Planting

The app should support crop succession, not just static planting.

Good succession candidates:

- Arugula
- Lettuce
- Radish
- Cilantro
- Beets
- Carrots
- Scallions
- Bush beans

Suggested interval defaults:

```yaml
succession_intervals:
  arugula: 14-21 days
  lettuce: 14-21 days
  radish: 10-14 days
  cilantro: 14-21 days
  carrots: 21-30 days
  beets: 21-30 days
  bush_beans: 21-30 days
```

---

## 11. Irrigation Logic

The app should avoid daily shallow watering as the default. For loam-based raised beds in a dry-summer climate, use deeper watering with adjustment for crop stage and weather.

Baseline rule:

```yaml
irrigation_default:
  method: deep_soak
  interval: every_3_to_5_days
  adjust_for:
    - heat
    - wind
    - seedling_stage
    - container_vs_bed
    - mulch
    - observed_soil_moisture
```

### Crop-Specific Moisture Notes

| Crop | Moisture preference |
|---|---|
| Carrots | Even moisture during germination |
| Beets | Even moisture for tender roots |
| Strawberries | Consistent moisture; avoid wet foliage |
| Tomatoes | Deep, consistent watering; avoid swings |
| Peppers | Moderate, consistent moisture |
| Chard/kale | Consistent moisture improves leaf quality |
| Mediterranean herbs | Prefer drier conditions; better outside main bed |

---

## 12. Catalog Metadata Recommendations

Each crop in the app catalog should include structured metadata. This will let the app generate recommendations instead of hardcoding layouts.

### Suggested Crop Schema

```yaml
crop:
  name: string
  category: vegetable|fruit|herb|flower|perennial|root|leafy_green|legume
  annual_or_perennial: annual|biennial|perennial
  recommended_for_site: true|false|conditional
  square_foot_density: number|string
  planting_method_may: seed|transplant|either|not_recommended
  trellis_required: true|false
  preferred_location: north_edge|south_edge|interior|container|edge|any
  nutrient_density: low|medium|high|very_high
  practicality: low|medium|high
  personal_garden_value: low|medium|high
  freshness_advantage: low|medium|high
  maintenance_burden: low|medium|high
  disease_risk_fog: low|medium|high
  heat_requirement: low|medium|high
  shade_casting: low|medium|high
  harvest_window_months: [May, Jun, Jul]
  succession_candidate: true|false
  rotation_family: string
  companion_notes: string
  warnings: [string]
```

### Example Crop Metadata

```yaml
- name: Swiss chard
  category: leafy_green
  annual_or_perennial: biennial_grown_as_annual
  recommended_for_site: true
  square_foot_density: 2-4
  planting_method_may: either
  trellis_required: false
  preferred_location: any
  nutrient_density: very_high
  practicality: high
  personal_garden_value: medium
  freshness_advantage: high
  maintenance_burden: low
  disease_risk_fog: low
  heat_requirement: low
  shade_casting: low
  succession_candidate: false
  rotation_family: amaranthaceae
  warnings: []

- name: Cherry tomato
  category: fruiting_vegetable
  annual_or_perennial: annual
  recommended_for_site: true
  square_foot_density: 1
  planting_method_may: transplant
  trellis_required: true
  preferred_location: north_edge
  nutrient_density: medium
  practicality: high
  personal_garden_value: high
  freshness_advantage: high
  maintenance_burden: medium
  disease_risk_fog: high
  heat_requirement: medium
  shade_casting: high
  succession_candidate: false
  rotation_family: solanaceae
  warnings:
    - "Use small-fruited or early varieties in fog-prone coastal areas."
    - "Prioritize airflow and avoid overhead watering."

- name: Asparagus
  category: perennial_vegetable
  annual_or_perennial: perennial
  recommended_for_site: conditional
  square_foot_density: 1
  planting_method_may: crown_or_transplant
  trellis_required: false
  preferred_location: dedicated_perennial_bed
  nutrient_density: medium
  practicality: medium
  personal_garden_value: medium
  freshness_advantage: high
  maintenance_burden: medium
  disease_risk_fog: low
  heat_requirement: medium
  shade_casting: medium
  succession_candidate: false
  rotation_family: asparagaceae
  warnings:
    - "Long-term perennial space lock."
    - "Not ideal for annual rotation squares unless intentionally permanent."
```

---

## 13. Recommended UI / Product Features

### A. Planning Modes

The app should support multiple planning modes:

| Mode | Purpose |
|---|---|
| Practical Mode | Prioritizes high-use, reliable, nutrient-dense crops |
| Personal Garden Mode | Allows novelty, flowers, strawberries, and experiments |
| Maximum Yield Mode | Optimizes output per square |
| Low Maintenance Mode | Reduces watering, pruning, and disease-sensitive crops |
| Coastal Fog Mode | Adjusts for low heat units and fungal disease risk |

For this garden, the default should be:

```yaml
default_mode:
  practical_mode: true
  personal_garden_mode: true
  coastal_fog_mode: true
  maximum_yield_mode: false
```

### B. Warnings and Recommendations

The app should generate warnings such as:

- “This crop may need more heat than this site reliably provides.”
- “This crop is a long-term perennial and will lock this square for multiple years.”
- “This crop is better suited to a container because of soil pH requirements.”
- “Too many humidity-sensitive crops are clustered; consider spacing for airflow.”
- “This is a bulk staple crop; consider whether it is worth prime square-foot space.”
- “This crop has high personal-garden value despite moderate efficiency.”

### C. Harvest Timeline Improvements

The existing harvest timeline is useful. It should eventually distinguish between:

- First harvest
- Peak harvest
- Final harvest
- Cut-and-come-again harvest
- Perennial establishment period
- No-harvest establishment year

This matters for asparagus, strawberries, herbs, and perennial greens.

---

## 14. Baseline Recommendation Summary

### Keep / Prioritize

- Chard
- Kale or collards
- Beets, especially for greens
- Parsley
- Scallions / bunching onions
- Carrots
- Basil
- Cherry tomatoes
- Pole or bush beans
- Shishito or small peppers
- Strawberries
- Sorrel
- Edible flowers
- Upland cress / arugula / lettuce succession

### Use Sparingly

- Potatoes
- Bell peppers
- Cucumbers
- Ground cherries
- Cucamelons
- Cilantro
- Radishes

### Move to Containers or Separate Areas

- Blueberries
- Thyme
- Oregano
- Rosemary
- Lavender
- Large perennial herbs
- Bulk potatoes

### Flag Before Planting

- Asparagus
- Melons
- Corn
- Large slicing tomatoes
- Standard zucchini
- Eggplant
- Blueberries in main bed

---

## 15. Developer Implementation Priorities

For the next planning iteration, the most useful developer work would be:

1. **Add crop metadata fields** for climate fit, nutrient density, perennial lock, trellis need, and personal-garden value.
2. **Add recommendation modes**, especially Personal Garden Mode and Coastal Fog Mode.
3. **Add warnings** for space-inefficient crops, perennial crops, fungal-risk clustering, and container-better crops.
4. **Support baseline vs actual layout comparison.**
5. **Support succession planting** instead of treating each square as a one-time placement.
6. **Improve harvest timeline semantics** for cut-and-come-again crops, perennial establishment, and crop replacement windows.
7. **Add open/flexible squares** deliberately so the garden can adapt over time.

---

## 16. Initial Source List for Further Verification

These are useful references for future validation and app data refinement:

- CDC Preventing Chronic Disease: “Defining Powerhouse Fruits and Vegetables: A Nutrient Density Approach”  
  https://www.cdc.gov/pcd/issues/2014/13_0390.htm

- UC Master Gardener Program: Vegetable planting timing and seasonal crop guidance  
  https://ucanr.edu/program/uc-master-gardener-program/time-planting

- UC IPM: Powdery mildew on vegetables  
  https://ipm.ucanr.edu/home-and-landscape/powdery-mildew-on-vegetables/

- UC IPM: Strawberry home garden guidance  
  https://ipm.ucanr.edu/home-and-landscape/strawberry

- UC Master Gardeners of San Luis Obispo County: Blueberries  
  https://ucanr.edu/site/uc-master-gardeners-san-luis-obispo-county/blueberries

- NRCS Official Soil Series Descriptions, Elder Series  
  https://soilseries.sc.egov.usda.gov/OSD_Docs/E/ELDER.html

- NRCS Official Soil Series Descriptions, Oceano Series  
  https://soilseries.sc.egov.usda.gov/OSD_Docs/O/OCEANO.html

---

## 17. Working Principle

The best version of this garden is not the one that produces the most pounds of food. It is the one that produces useful, nutrient-rich, enjoyable harvests often enough that the gardener keeps using it.

For GardenGrid, that means the app should recommend practical choices first, but preserve space for delight, experimentation, sensory value, and personal preference.

