import { Appliance, RateStructure, EnergyLog, RegionCode } from "../types";

export const DEFAULT_RATES: RateStructure = {
  type: "flat",
  flatRate: 16, // 16 cents per kWh
  peakRate: 34, // 34 cents per kWh
  offPeakRate: 11, // 11 cents per kWh
  peakStart: "14:00",
  peakEnd: "20:00",
};

export const DEFAULT_APPLIANCES: Appliance[] = [
  {
    id: "app-1",
    name: "Central Air Conditioner",
    watts: 3500,
    quantity: 1,
    hoursPerDay: 5,
    category: "Heating/Cooling",
    energyStar: false,
    peakUsagePercent: 60, // AC is mostly run during hot afternoon/evening peak hours
  },
  {
    id: "app-2",
    name: "Standard Refrigerator",
    watts: 180,
    quantity: 1,
    hoursPerDay: 24,
    category: "Kitchen",
    energyStar: true,
    peakUsagePercent: 25, // Uniform 24-hr operation averages standard peak distribution
  },
  {
    id: "app-3",
    name: "Electric Water Heater",
    watts: 4500,
    quantity: 1,
    hoursPerDay: 3,
    category: "Heating/Cooling",
    energyStar: false,
    peakUsagePercent: 40,
  },
  {
    id: "app-4",
    name: "Clothes Dryer",
    watts: 4000,
    quantity: 1,
    hoursPerDay: 1,
    category: "Laundry",
    energyStar: false,
    peakUsagePercent: 50,
  },
  {
    id: "app-5",
    name: "Dishwasher",
    watts: 1200,
    quantity: 1,
    hoursPerDay: 1,
    category: "Kitchen",
    energyStar: true,
    peakUsagePercent: 80, // Wash runs during evening peak hours typically
  },
  {
    id: "app-6",
    name: "Living Room LED Lighting",
    watts: 80,
    quantity: 1,
    hoursPerDay: 6,
    category: "Lighting",
    energyStar: true,
    peakUsagePercent: 70, // Run primarily during evening hours
  },
  {
    id: "app-7",
    name: "Home Office Computer & Monitor",
    watts: 200,
    quantity: 1,
    hoursPerDay: 8,
    category: "Entertainment",
    energyStar: true,
    peakUsagePercent: 30,
  }
];

export const DEFAULT_LOGS: EnergyLog[] = [
  { id: "log-1", date: "2026-06-25", kwh: 32, notes: "AC run all day - very hot" },
  { id: "log-2", date: "2026-06-26", kwh: 28, notes: "Laundry day" },
  { id: "log-3", date: "2026-06-27", kwh: 22, notes: "Mild weather, AC off" },
  { id: "log-4", date: "2026-06-28", kwh: 21, notes: "Away for most of the day" },
  { id: "log-5", date: "2026-06-29", kwh: 24, notes: "Standard usage" },
  { id: "log-6", date: "2026-06-30", kwh: 29, notes: "Dinner party, stove & oven run" },
  { id: "log-7", date: "2026-07-01", kwh: 26, notes: "Standard usage" },
  { id: "log-8", date: "2026-07-02", kwh: 25, notes: "Eco-mode trials" },
];

export const APPLIANCE_PRESETS = [
  { name: "Central Air Conditioner", watts: 3500, category: "Heating/Cooling" as const, regions: ["us", "au", "za", "ke", "zw"] },
  { name: "Air Source Heat Pump", watts: 3200, category: "Heating/Cooling" as const, regions: ["eu", "uk"] },
  { name: "Space Heater", watts: 1500, category: "Heating/Cooling" as const },
  { name: "Electric Water Heater", watts: 4500, category: "Heating/Cooling" as const },
  { name: "Refrigerator / Freezer", watts: 180, category: "Kitchen" as const },
  { name: "Electric Oven / Range", watts: 2500, category: "Kitchen" as const },
  { name: "Rapid-Boil Electric Kettle", watts: 3000, category: "Kitchen" as const, regions: ["uk", "eu", "za", "ke", "zw"] },
  { name: "Induction Hob Cooktop", watts: 3200, category: "Kitchen" as const, regions: ["eu", "uk", "za", "zw"] },
  { name: "Dishwasher", watts: 1200, category: "Kitchen" as const },
  { name: "Microwave Oven", watts: 1000, category: "Kitchen" as const },
  { name: "Clothes Dryer (Electric)", watts: 4000, category: "Laundry" as const, regions: ["us", "au", "za", "zw"] },
  { name: "Washing Machine", watts: 500, category: "Laundry" as const },
  { name: "Electric Vehicle Charger (L2)", watts: 7200, category: "EV Charging" as const },
  { name: "Electric Power Shower", watts: 9500, category: "Other" as const, regions: ["uk"] },
  { name: "Desktop Computer", watts: 250, category: "Entertainment" as const },
  { name: "Game Console (PS5/Xbox)", watts: 200, category: "Entertainment" as const },
  { name: "LED lightbulb pack (x10)", watts: 90, category: "Lighting" as const },
  { name: "Incandescent bulb pack (x10)", watts: 600, category: "Lighting" as const },
  { name: "Flat-screen TV (55\")", watts: 120, category: "Entertainment" as const },
];

/**
 * Computes kWh daily for an appliance
 */
export function calculateDailyKWh(appliance: Appliance): number {
  return (appliance.watts / 1000) * appliance.quantity * appliance.hoursPerDay;
}

/**
 * Computes monthly cost (dollars) for an appliance based on rate structure
 */
export function calculateMonthlyCost(appliance: Appliance, rates: RateStructure): number {
  const dailyKWh = calculateDailyKWh(appliance);
  const monthlyKWh = dailyKWh * 30.4; // Average days in month

  if (rates.type === "flat") {
    return monthlyKWh * (rates.flatRate / 100);
  } else {
    // TOU Calculation
    const peakPct = (appliance.peakUsagePercent ?? 40) / 100;
    const peakKWh = monthlyKWh * peakPct;
    const offPeakKWh = monthlyKWh * (1 - peakPct);
    
    return (peakKWh * (rates.peakRate / 100)) + (offPeakKWh * (rates.offPeakRate / 100));
  }
}

/**
 * Automatically detects the user's region based on system settings
 */
export function detectUserRegion(): RegionCode {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz) {
      const tzLower = tz.toLowerCase();
      if (
        tzLower.includes("london") || 
        tzLower.includes("belfast") || 
        tzLower.includes("dublin") || 
        tzLower.includes("gb") || 
        tzLower.includes("europe/london") ||
        tzLower.includes("europe/belfast")
      ) {
        return "uk";
      }
      if (
        tzLower.includes("johannesburg") ||
        tzLower.includes("windhoek") ||
        tzLower.includes("gaborone") ||
        tzLower.includes("maseru") ||
        tzLower.includes("pretoria") ||
        tzLower.includes("cape_town") ||
        tzLower.includes("south_africa")
      ) {
        return "za";
      }
      if (
        tzLower.includes("harare") ||
        tzLower.includes("zimbabwe")
      ) {
        return "zw";
      }
      if (
        tzLower.includes("nairobi") ||
        tzLower.includes("kampala") ||
        tzLower.includes("dar_es_salaam") ||
        tzLower.includes("addis_ababa") ||
        tzLower.includes("mombasa")
      ) {
        return "ke";
      }
      if (
        tzLower.includes("africa")
      ) {
        return "za"; // Default African fallback
      }
      if (
        tzLower.includes("australia") || 
        tzLower.includes("sydney") || 
        tzLower.includes("melbourne") || 
        tzLower.includes("brisbane") || 
        tzLower.includes("perth") || 
        tzLower.includes("adelaide")
      ) {
        return "au";
      }
      if (
        tzLower.includes("europe") || 
        tzLower.includes("paris") || 
        tzLower.includes("berlin") || 
        tzLower.includes("rome") || 
        tzLower.includes("madrid") || 
        tzLower.includes("amsterdam") || 
        tzLower.includes("brussels") ||
        tzLower.includes("vienna") ||
        tzLower.includes("warsaw")
      ) {
        return "eu";
      }
      if (
        tzLower.includes("america") || 
        tzLower.includes("new_york") || 
        tzLower.includes("chicago") || 
        tzLower.includes("los_angeles") || 
        tzLower.includes("denver") || 
        tzLower.includes("toronto") || 
        tzLower.includes("vancouver") ||
        tzLower.includes("phoenix")
      ) {
        return "us";
      }
    }
  } catch (e) {
    // Ignore and fallback
  }

  try {
    const lang = navigator.language || (navigator.languages && navigator.languages[0]) || "";
    const langLower = lang.toLowerCase();
    if (langLower.includes("en-gb") || langLower.includes("en-ie")) return "uk";
    if (langLower.includes("en-au")) return "au";
    if (langLower.includes("en-za") || langLower.includes("zu-za") || langLower.includes("xh-za") || langLower.includes("af-za")) return "za";
    if (langLower.includes("en-ke") || langLower.includes("sw-ke")) return "ke";
    if (langLower.includes("en-zw") || langLower.includes("sn-zw") || langLower.includes("nd-zw")) return "zw";
    if (
      langLower.includes("de") || 
      langLower.includes("fr") || 
      langLower.includes("es") || 
      langLower.includes("it") || 
      langLower.includes("nl") ||
      langLower.includes("pl")
    ) {
      return "eu";
    }
  } catch (e) {
    // Ignore
  }

  return "us"; // Default fallback
}
