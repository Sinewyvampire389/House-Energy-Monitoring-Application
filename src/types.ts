export type RegionCode = "us" | "uk" | "eu" | "au" | "za" | "ke" | "zw" | "ca" | "jp" | "in" | "br" | "ng" | "custom";

export interface RegionConfig {
  code: RegionCode;
  name: string;
  currencySymbol: string;
  currencyCode: string;
  subUnitSymbol: string;
  flag: string;
  defaultFlatRate: number;
  defaultBudget: number;
}

export const REGION_CONFIGS: Record<RegionCode, RegionConfig> = {
  us: {
    code: "us",
    name: "North America",
    currencySymbol: "$",
    currencyCode: "USD",
    subUnitSymbol: "¢",
    flag: "🇺🇸",
    defaultFlatRate: 16,
    defaultBudget: 150,
  },
  uk: {
    code: "uk",
    name: "United Kingdom",
    currencySymbol: "£",
    currencyCode: "GBP",
    subUnitSymbol: "p",
    flag: "🇬🇧",
    defaultFlatRate: 24.5,
    defaultBudget: 120,
  },
  eu: {
    code: "eu",
    name: "Europe",
    currencySymbol: "€",
    currencyCode: "EUR",
    subUnitSymbol: "c",
    flag: "🇪🇺",
    defaultFlatRate: 28.2,
    defaultBudget: 130,
  },
  au: {
    code: "au",
    name: "Australia",
    currencySymbol: "A$",
    currencyCode: "AUD",
    subUnitSymbol: "c",
    flag: "🇦🇺",
    defaultFlatRate: 29.4,
    defaultBudget: 180,
  },
  ca: {
    code: "ca",
    name: "Canada",
    currencySymbol: "$",
    currencyCode: "CAD",
    subUnitSymbol: "¢",
    flag: "🇨🇦",
    defaultFlatRate: 14,
    defaultBudget: 160,
  },
  jp: {
    code: "jp",
    name: "Japan",
    currencySymbol: "¥",
    currencyCode: "JPY",
    subUnitSymbol: "¥",
    flag: "🇯🇵",
    defaultFlatRate: 31,
    defaultBudget: 15000,
  },
  in: {
    code: "in",
    name: "India",
    currencySymbol: "₹",
    currencyCode: "INR",
    subUnitSymbol: "p",
    flag: "🇮🇳",
    defaultFlatRate: 750, // 750 paise (₹7.5) per kWh
    defaultBudget: 3500,
  },
  br: {
    code: "br",
    name: "Brazil",
    currencySymbol: "R$",
    currencyCode: "BRL",
    subUnitSymbol: "c",
    flag: "🇧🇷",
    defaultFlatRate: 85, // 85 centavos per kWh
    defaultBudget: 280,
  },
  ng: {
    code: "ng",
    name: "Nigeria",
    currencySymbol: "₦",
    currencyCode: "NGN",
    subUnitSymbol: "k",
    flag: "🇳🇬",
    defaultFlatRate: 12000, // 12000 kobo (₦120) per kWh (Band A tariff is approx N225, Band B is lower, N120/kWh is a good domestic benchmark)
    defaultBudget: 35000,
  },
  za: {
    code: "za",
    name: "South Africa",
    currencySymbol: "R",
    currencyCode: "ZAR",
    subUnitSymbol: "c",
    flag: "🇿🇦",
    defaultFlatRate: 315, // cents/kWh (R3.15 is roughly the domestic municipal/Eskom rate)
    defaultBudget: 1800,
  },
  ke: {
    code: "ke",
    name: "Kenya",
    currencySymbol: "KSh",
    currencyCode: "KES",
    subUnitSymbol: "sh",
    flag: "🇰🇪",
    // In Kenya, the rate is ~30 KSh/kWh. If we put 3000 cents/kWh, then 3000/100 = 30 KSh/kWh. This is mathematically perfect!
    defaultFlatRate: 3000, // 3000 cents (KSh 30) per kWh
    defaultBudget: 10000,
  },
  zw: {
    code: "zw",
    name: "Zimbabwe",
    currencySymbol: "ZiG",
    currencyCode: "ZWG",
    subUnitSymbol: "c",
    flag: "🇿🇼",
    // In Zimbabwe, domestic rate is roughly equivalent to 15 US cents/kWh. ZiG is valued around 1 US Dollar = ~15 to 20 ZiG, making it ~2.50 to 3.00 ZiG/kWh (250-300 cents)
    defaultFlatRate: 250, // 250 ZiG cents (ZiG 2.50) per kWh
    defaultBudget: 1500,
  },
  custom: {
    code: "custom",
    name: "Custom / Other",
    currencySymbol: "¤",
    currencyCode: "CUR",
    subUnitSymbol: "c",
    flag: "🌐",
    defaultFlatRate: 15,
    defaultBudget: 150,
  },
};

export interface Appliance {
  id: string;
  name: string;
  watts: number;
  quantity: number;
  hoursPerDay: number;
  category: "Heating/Cooling" | "Kitchen" | "Laundry" | "Entertainment" | "EV Charging" | "Lighting" | "Other";
  energyStar: boolean;
  peakUsagePercent?: number; // percentage of usage during Peak TOU hours (0-100)
}

export interface RateStructure {
  type: "flat" | "tou";
  flatRate: number; // in cents/kWh (e.g. 15)
  peakRate: number; // in cents/kWh (e.g. 35)
  offPeakRate: number; // in cents/kWh (e.g. 12)
  peakStart: string; // "14:00"
  peakEnd: string; // "20:00"
}

export interface EnergyLog {
  id: string;
  date: string; // YYYY-MM-DD
  kwh: number;
  notes?: string;
}

export interface AuditReport {
  estimatedMonthlyBill: number;
  potentialSavings: number;
  efficiencyScore: number;
  criticalCulprits: Array<{
    applianceName: string;
    currentMonthlyCost: number;
    reason: string;
    actionableQuickWin: string;
  }>;
  touOptimizationTips: Array<{
    applianceName: string;
    currentSchedule: string;
    recommendedSchedule: string;
    estimatedMonthlySavings: number;
    rationale: string;
  }>;
  upgradeRecommendations: Array<{
    applianceName: string;
    standardPowerWatts: number;
    efficientPowerWatts: number;
    estimatedPaybackMonths: number;
    longTermBenefit: string;
  }>;
  generalHabitsPlan: string[];
}
