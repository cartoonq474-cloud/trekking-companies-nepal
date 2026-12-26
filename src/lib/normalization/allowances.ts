export const ALLOWANCE_FORMULA_VERSION = "2027-v1";

export interface RouteAllowanceTable {
  routeSlug: string;
  domesticFlightUsd: number;
  ramechhapTransferUsd: number;
  intlPermitUsd: number;
  saarcPermitUsd: number;
  dailyTrailMealsUsd: number;
  trailDaysOffset: number; // subtract non-trail Kathmandu/transit nights
  cityHotelAllowanceUsd: number;
  airportTransfersUsd: number;
  guidePerPersonAllowanceUsd: number;
  porterPerPersonAllowanceUsd: number;
  trailExtrasEstimateUsd: number;
  customaryTipsEstimateUsd: number;
  wmsMinDays: number;
  wmsMinRestDays: number;
}

export const ROUTE_ALLOWANCES_2027: Record<string, RouteAllowanceTable> = {
  "everest-base-camp": {
    routeSlug: "everest-base-camp",
    domesticFlightUsd: 430,
    ramechhapTransferUsd: 70,
    intlPermitUsd: 45, // Sagarmatha NP + Khumbu Municipality
    saarcPermitUsd: 35,
    dailyTrailMealsUsd: 32,
    trailDaysOffset: 2,
    cityHotelAllowanceUsd: 110,
    airportTransfersUsd: 30,
    guidePerPersonAllowanceUsd: 240,
    porterPerPersonAllowanceUsd: 180,
    trailExtrasEstimateUsd: 220, // hot showers, charging, Wi-Fi, boiled water
    customaryTipsEstimateUsd: 160,
    wmsMinDays: 12,
    wmsMinRestDays: 2,
  },
  "annapurna-base-camp": {
    routeSlug: "annapurna-base-camp",
    domesticFlightUsd: 210, // optional KTM-PKR round trip
    ramechhapTransferUsd: 0,
    intlPermitUsd: 38, // ACAP + TIMS equivalent
    saarcPermitUsd: 18,
    dailyTrailMealsUsd: 26,
    trailDaysOffset: 2,
    cityHotelAllowanceUsd: 90,
    airportTransfersUsd: 25,
    guidePerPersonAllowanceUsd: 170,
    porterPerPersonAllowanceUsd: 120,
    trailExtrasEstimateUsd: 130,
    customaryTipsEstimateUsd: 110,
    wmsMinDays: 7,
    wmsMinRestDays: 0,
  },
  "annapurna-circuit": {
    routeSlug: "annapurna-circuit",
    domesticFlightUsd: 110, // Pokhara return flight baseline
    ramechhapTransferUsd: 0,
    intlPermitUsd: 38,
    saarcPermitUsd: 18,
    dailyTrailMealsUsd: 27,
    trailDaysOffset: 2,
    cityHotelAllowanceUsd: 95,
    airportTransfersUsd: 25,
    guidePerPersonAllowanceUsd: 220,
    porterPerPersonAllowanceUsd: 155,
    trailExtrasEstimateUsd: 170,
    customaryTipsEstimateUsd: 140,
    wmsMinDays: 12,
    wmsMinRestDays: 1,
  },
  "manaslu-circuit": {
    routeSlug: "manaslu-circuit",
    domesticFlightUsd: 0, // overland jeep/bus
    ramechhapTransferUsd: 0,
    intlPermitUsd: 140, // MRAP peak baseline + MCAP + ACAP
    saarcPermitUsd: 110,
    dailyTrailMealsUsd: 28,
    trailDaysOffset: 2,
    cityHotelAllowanceUsd: 100,
    airportTransfersUsd: 25,
    guidePerPersonAllowanceUsd: 250,
    porterPerPersonAllowanceUsd: 185,
    trailExtrasEstimateUsd: 185,
    customaryTipsEstimateUsd: 155,
    wmsMinDays: 13,
    wmsMinRestDays: 1,
  },
  "langtang-valley": {
    routeSlug: "langtang-valley",
    domesticFlightUsd: 0, // overland drive
    ramechhapTransferUsd: 0,
    intlPermitUsd: 38, // Langtang NP + TIMS
    saarcPermitUsd: 20,
    dailyTrailMealsUsd: 25,
    trailDaysOffset: 1,
    cityHotelAllowanceUsd: 80,
    airportTransfersUsd: 25,
    guidePerPersonAllowanceUsd: 150,
    porterPerPersonAllowanceUsd: 110,
    trailExtrasEstimateUsd: 115,
    customaryTipsEstimateUsd: 95,
    wmsMinDays: 7,
    wmsMinRestDays: 0,
  },
  "upper-mustang": {
    routeSlug: "upper-mustang",
    domesticFlightUsd: 380, // KTM-PKR-Jomsom round-trip baseline
    ramechhapTransferUsd: 0,
    intlPermitUsd: 525, // $50/day x 10 restricted days + ACAP
    saarcPermitUsd: 510,
    dailyTrailMealsUsd: 32,
    trailDaysOffset: 2,
    cityHotelAllowanceUsd: 110,
    airportTransfersUsd: 30,
    guidePerPersonAllowanceUsd: 260,
    porterPerPersonAllowanceUsd: 190,
    trailExtrasEstimateUsd: 195,
    customaryTipsEstimateUsd: 165,
    wmsMinDays: 11,
    wmsMinRestDays: 1,
  },
  "kanchenjunga": {
    routeSlug: "kanchenjunga",
    domesticFlightUsd: 260, // KTM-Bhadrapur round-trip baseline
    ramechhapTransferUsd: 0,
    intlPermitUsd: 80, // $20/week x 3 weeks + KCAP
    saarcPermitUsd: 65,
    dailyTrailMealsUsd: 30,
    trailDaysOffset: 3,
    cityHotelAllowanceUsd: 120,
    airportTransfersUsd: 30,
    guidePerPersonAllowanceUsd: 340,
    porterPerPersonAllowanceUsd: 250,
    trailExtrasEstimateUsd: 230,
    customaryTipsEstimateUsd: 210,
    wmsMinDays: 18,
    wmsMinRestDays: 2,
  },
};

export const INCLUSION_LABELS: Record<string, string> = {
  domestic_flights: "Domestic flights (round-trip)",
  ramechhap_transfer: "Ramechhap / Manthali peak-season transfer",
  weather_delay_coverage: "Extra hotel/meals on flight weather delays",
  permits: "National Park / Conservation / RAP permits",
  trail_meals: "All trail meals (B/L/D)",
  kathmandu_hotel: "Kathmandu / Pokhara hotel nights",
  airport_transfers: "Airport pickup & drop-off transfers",
  licensed_guide: "Government-licensed trekking guide",
  porter_support: "Porter support included",
  staff_insurance: "Guide & porter medical/evacuation insurance",
  gear_loan: "Down jacket / sleeping bag / duffel loan",
  drinking_water: "Safe / boiled drinking water on trail",
  trail_extras: "Trail extras (showers, Wi-Fi, device charging)",
  customary_tips: "Customary guide & porter tips",
};
