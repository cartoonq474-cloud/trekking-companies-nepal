# TCN True All-In Price Normalization Specification (`2027-v1`)

## 1. Purpose

Trekking package sticker prices in Nepal vary drastically ($950 to $5,800+ for Everest Base Camp alone) because operators exclude different mandatory costs. The **TCN Price Normalization Engine** (`src/lib/normalization/calculateAllIn.ts`) transforms incomparable advertised package prices into an apples-to-apples **Normalized All-In Estimate (USD)**.

- **Canonical Currency:** USD (international trekker baseline).
- **Regional Nuance:** SAARC/Indian permit rates are lower than general international rates; calculators and cost guides explicitly surface `intlPermitUsd` vs. `saarcPermitUsd` separately rather than mixing them into international benchmarks.

## 2. The 14-Point `BenchmarkPackage` Inclusion Matrix

Every audited `BenchmarkPackage` records each item using a strict 4-state enum: `included` | `excluded` | `optional_addon` | `not_documented`.

| # | Key | Line Item | Normalization Rule (when `excluded` / `not_documented` / `optional_addon`) |
|---|---|---|---|
| 1 | `domestic_flights` | Round-trip domestic flights (e.g., KTM/Manthali ↔ Lukla or Pokhara) | Add route baseline (`domesticFlightUsd`) |
| 2 | `ramechhap_transfer` | Peak-season Ramechhap (Manthali) road transfer *(Stage 05 Signal #1)* | Add route baseline (`ramechhapTransferUsd`) |
| 3 | `weather_delay_coverage` | Extra hotel/meals on flight weather delays *(Stage 05 Signal #1)* | Disclosed separately as risk/policy flag (not added to base total — unpredictable duration) |
| 4 | `permits` | National Park, Conservation Area, Municipality & RAP permits | Add route baseline (`intlPermitUsd`) |
| 5 | `trail_meals` | All 3 daily meals (B/L/D) on the trail | Add `durationDaysOnTrail * dailyTrailMealsUsd` |
| 6 | `kathmandu_hotel` | Pre- & post-trek Kathmandu/Pokhara hotel nights | Add route baseline (`cityHotelAllowanceUsd`) |
| 7 | `airport_transfers` | Arrival & departure airport transfers | Add `airportTransfersUsd` |
| 8 | `licensed_guide` | Licensed trekking guide (wages, meals, lodging, insurance) | Add `guidePerPersonAllowanceUsd` *(adjusted for pricing basis)* |
| 9 | `porter_support` | Porter support & explicit ratio (`1:2`, `1:1`, `none`) | Add `porterPerPersonAllowanceUsd` if excluded |
| 10 | `staff_insurance` | Guide/porter medical & evacuation insurance explicitly stated | Disclosed as compliance flag (not added as trekker fee) |
| 11 | `gear_loan` | Down jacket / sleeping bag / duffel bag loan | Disclosed as convenience flag ($0 mandatory add-on; noted separately) |
| 12 | `drinking_water` | Safe/boiled drinking water included on trail | Disclosed inside trail extras band |
| 13 | `trail_extras` | Hot showers, Wi-Fi, device charging *(Stage 05 Signal #2)* | Add `trailExtrasEstimateUsd` when not included |
| 14 | `customary_tips` | Customary guide & porter tips (~10–15% / daily norm) *(Stage 05 Signal #2)* | Add `customaryTipsEstimateUsd` when not included |

## 3. Core Formula

```text
Normalized All-In Estimate (USD)
  = advertised_price_usd
  + sum(mandatory_excluded_item_allowances)   // items #1, #2, #4, #5, #6, #7, #8, #9
  + trail_extras_estimate_usd                  // item #13 (if not included)
  + customary_tips_estimate_usd                // item #14 (if not included)
```

Every price displayed in the UI links directly to the itemized breakdown returned by `calculateNormalizedAllIn()`, showing the exact dollar amount added for each excluded or undocumented line item alongside the `formulaVersion` (`2027-v1`).

## 4. WMS / HRA Acclimatization Alignment Check

For high-altitude benchmark routes, packages are checked against conservative Wilderness Medical Society (WMS) / Himalayan Rescue Association (HRA) norms:
- **Everest Base Camp (`5,364m`):** Minimum `12` total itinerary days AND `≥2` dedicated acclimatization rest days (e.g., Namche Bazaar & Dingboche).
- **Manaslu Circuit (`5,106m`):** Minimum `13` total itinerary days AND `≥1` acclimatization rest day (e.g., Samagaun).
- **Annapurna Circuit (`5,416m`):** Minimum `12` total itinerary days AND `≥1` acclimatization rest day (e.g., Manang).
- **Annapurna Base Camp (`4,130m`):** Minimum `7` total itinerary days (progressive climb).
- **Langtang Valley (`4,984m` Kyanjin Ri day hike):** Minimum `7` total itinerary days.

*Important guardrail:* Missing rest days flag `"Aggressive Pacing — Below WMS Benchmark"` neutrally; never claim an itinerary is guaranteed safe or guaranteed unsafe.
