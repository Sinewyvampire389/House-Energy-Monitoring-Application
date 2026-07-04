import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Zap,
  Sliders,
  Activity,
  Cpu,
  TrendingDown,
  DollarSign,
  AlertTriangle,
  Flame,
  Info,
  Calendar,
  Sparkles,
  CheckCircle2,
  Crown,
  Lock,
  Building2,
  Download,
  Check,
} from "lucide-react";

import { Appliance, RateStructure, EnergyLog, RegionCode, REGION_CONFIGS, RegionConfig } from "./types";
import {
  DEFAULT_RATES,
  DEFAULT_APPLIANCES,
  DEFAULT_LOGS,
  calculateDailyKWh,
  calculateMonthlyCost,
  detectUserRegion,
} from "./utils/presets";

// Custom Sub-components
import MetricCard from "./components/MetricCard";
import RateSettings from "./components/RateSettings";
import ApplianceList from "./components/ApplianceList";
import EnergyLogger from "./components/EnergyLogger";
import EnergyAdvisor from "./components/EnergyAdvisor";
import UpgradeModal from "./components/UpgradeModal";
import BillingModal from "./components/BillingModal";

// Recharts for Dashboard Charts
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  Legend as RechartsLegend,
  CartesianGrid,
} from "recharts";

export default function App() {
  // --- Persistent States ---
  const [region, setRegion] = useState<RegionCode>(() => {
    const saved = localStorage.getItem("energy_region");
    return (saved as RegionCode) || detectUserRegion();
  });

  const [customRegionConfig, setCustomRegionConfig] = useState(() => {
    const saved = localStorage.getItem("energy_custom_region");
    return saved ? JSON.parse(saved) : REGION_CONFIGS.custom;
  });

  const allRegionConfigs: Record<RegionCode, RegionConfig> = useMemo(() => {
    return {
      ...REGION_CONFIGS,
      custom: { ...customRegionConfig, code: "custom" as const },
    };
  }, [customRegionConfig]);

  const regionConfig = allRegionConfigs[region];

  const [rates, setRates] = useState<RateStructure>(() => {
    const saved = localStorage.getItem("energy_rates");
    const initialRegion = (localStorage.getItem("energy_region") as RegionCode) || detectUserRegion();
    const config = initialRegion === "custom" ? (saved ? JSON.parse(saved) : REGION_CONFIGS.custom) : REGION_CONFIGS[initialRegion];
    return saved ? JSON.parse(saved) : {
      type: "flat",
      flatRate: config ? config.defaultFlatRate : 15,
      peakRate: Math.round((config ? config.defaultFlatRate : 15) * 2),
      offPeakRate: Math.round((config ? config.defaultFlatRate : 15) * 0.7),
      peakStart: "14:00",
      peakEnd: "20:00",
    };
  });

  // --- Premium & Billing States ---
  const [isPremium, setIsPremium] = useState<boolean>(() => {
    return localStorage.getItem("energy_premium") === "true";
  });
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [isBillingModalOpen, setIsBillingModalOpen] = useState(false);
  const [property, setProperty] = useState<"primary" | "office" | "cabin">(() => {
    return (localStorage.getItem("energy_property") as "primary" | "office" | "cabin") || "primary";
  });

  const getInitialAppliances = (prop: "primary" | "office" | "cabin") => {
    const saved = localStorage.getItem(`energy_appliances_${prop}`);
    if (saved) return JSON.parse(saved);
    if (prop === "primary") {
      const legacy = localStorage.getItem("energy_appliances");
      return legacy ? JSON.parse(legacy) : DEFAULT_APPLIANCES;
    }
    if (prop === "office") {
      return [
        { id: "off-1", name: "Server Rack UPS", watts: 800, quantity: 1, hoursPerDay: 24, category: "Other", energyStar: true, peakUsagePercent: 100 },
        { id: "off-2", name: "Office AC System", watts: 3500, quantity: 1, hoursPerDay: 10, category: "Heating/Cooling", energyStar: false, peakUsagePercent: 80 },
        { id: "off-3", name: "Desktop Workstations", watts: 300, quantity: 8, hoursPerDay: 8, category: "Entertainment", energyStar: true, peakUsagePercent: 90 },
        { id: "off-4", name: "LED Office Troffers", watts: 40, quantity: 24, hoursPerDay: 12, category: "Lighting", energyStar: true, peakUsagePercent: 60 }
      ];
    }
    if (prop === "cabin") {
      return [
        { id: "cab-1", name: "Electric Fireplace", watts: 1500, quantity: 1, hoursPerDay: 4, category: "Heating/Cooling", energyStar: false, peakUsagePercent: 40 },
        { id: "cab-2", name: "Water Pump", watts: 1100, quantity: 1, hoursPerDay: 1, category: "Other", energyStar: true, peakUsagePercent: 10 },
        { id: "cab-3", name: "Rustic Lighting", watts: 60, quantity: 10, hoursPerDay: 5, category: "Lighting", energyStar: false, peakUsagePercent: 50 }
      ];
    }
    return [];
  };

  const getInitialLogs = (prop: "primary" | "office" | "cabin") => {
    const saved = localStorage.getItem(`energy_logs_${prop}`);
    if (saved) return JSON.parse(saved);
    if (prop === "primary") {
      const legacy = localStorage.getItem("energy_logs");
      return legacy ? JSON.parse(legacy) : DEFAULT_LOGS;
    }
    return [];
  };

  const [appliances, setAppliances] = useState<Appliance[]>(() => getInitialAppliances(property));
  const [logs, setLogs] = useState<EnergyLog[]>(() => getInitialLogs(property));

  // Synchronize when property profile changes
  useEffect(() => {
    setAppliances(getInitialAppliances(property));
    setLogs(getInitialLogs(property));
  }, [property]);

  const [budget, setBudget] = useState<number>(() => {
    const saved = localStorage.getItem("energy_budget");
    const initialRegion = (localStorage.getItem("energy_region") as RegionCode) || detectUserRegion();
    const config = initialRegion === "custom" ? REGION_CONFIGS.custom : REGION_CONFIGS[initialRegion];
    return saved ? Number(saved) : (config ? config.defaultBudget : 150);
  });

  const [activeTab, setActiveTab] = useState<"dashboard" | "appliances" | "trends" | "advisor">("dashboard");

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem("energy_premium", String(isPremium));
  }, [isPremium]);

  useEffect(() => {
    localStorage.setItem("energy_property", property);
  }, [property]);

  useEffect(() => {
    localStorage.setItem("energy_region", region);
  }, [region]);

  useEffect(() => {
    localStorage.setItem("energy_custom_region", JSON.stringify(customRegionConfig));
  }, [customRegionConfig]);

  useEffect(() => {
    localStorage.setItem("energy_rates", JSON.stringify(rates));
  }, [rates]);

  useEffect(() => {
    localStorage.setItem(`energy_appliances_${property}`, JSON.stringify(appliances));
    if (property === "primary") {
      localStorage.setItem("energy_appliances", JSON.stringify(appliances));
    }
  }, [appliances, property]);

  useEffect(() => {
    localStorage.setItem(`energy_logs_${property}`, JSON.stringify(logs));
    if (property === "primary") {
      localStorage.setItem("energy_logs", JSON.stringify(logs));
    }
  }, [logs, property]);

  useEffect(() => {
    localStorage.setItem("energy_budget", String(budget));
  }, [budget]);

  // --- Real-time Computations ---
  const totalMonthlySpend = useMemo(() => {
    return appliances.reduce((acc, app) => acc + calculateMonthlyCost(app, rates), 0);
  }, [appliances, rates]);

  const totalMonthlyKWh = useMemo(() => {
    return appliances.reduce((acc, app) => acc + calculateDailyKWh(app) * 30.4, 0);
  }, [appliances]);

  const categoryBreakdown = useMemo(() => {
    const categories: Record<string, { cost: number; kwh: number }> = {
      "Heating/Cooling": { cost: 0, kwh: 0 },
      "Kitchen": { cost: 0, kwh: 0 },
      "Laundry": { cost: 0, kwh: 0 },
      "Entertainment": { cost: 0, kwh: 0 },
      "EV Charging": { cost: 0, kwh: 0 },
      "Lighting": { cost: 0, kwh: 0 },
      "Other": { cost: 0, kwh: 0 },
    };

    appliances.forEach((app) => {
      const cost = calculateMonthlyCost(app, rates);
      const kwh = calculateDailyKWh(app) * 30.4;
      if (categories[app.category]) {
        categories[app.category].cost += cost;
        categories[app.category].kwh += kwh;
      } else {
        categories["Other"].cost += cost;
        categories["Other"].kwh += kwh;
      }
    });

    return Object.entries(categories)
      .map(([name, data]) => ({
        name,
        Cost: Number(data.cost.toFixed(1)),
        Consumption: Number(data.kwh.toFixed(1)),
      }))
      .filter((item) => item.Cost > 0 || item.Consumption > 0);
  }, [appliances, rates]);

  // Average actual consumption from logs
  const averageLoggedKWh = useMemo(() => {
    if (logs.length === 0) return 0;
    return logs.reduce((acc, log) => acc + log.kwh, 0) / logs.length;
  }, [logs]);

  // Projected actual bill from logs
  const actualProjectedBill = useMemo(() => {
    const rate = rates.type === "flat" ? rates.flatRate / 100 : (rates.peakRate * 0.35 + rates.offPeakRate * 0.65) / 100;
    return averageLoggedKWh * 30.4 * rate;
  }, [averageLoggedKWh, rates]);

  // PIE CHART Category Colors
  const COLORS = {
    "Heating/Cooling": "#10b981", // Emerald
    "Kitchen": "#34d399",         // Emerald light
    "Laundry": "#818cf8",         // Indigo light
    "Entertainment": "#fb7185",   // Rose light
    "EV Charging": "#64748b",     // Slate
    "Lighting": "#fbbf24",        // Amber
    "Other": "#475569",           // Slate dark
  };

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-[#e0e0e0] font-sans leading-relaxed flex flex-col antialiased">
      {/* Top Banner / Header */}
      <header className="bg-[#0f0f12] border-b border-white/5 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#10b981] rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.2)]">
              <Zap size={22} className="text-black" />
            </div>
            <div>
              <h1 className="text-xl font-serif italic text-white tracking-tight flex items-center gap-1.5">
                Lumina Energy
              </h1>
              <p className="text-4xs text-emerald-400/80 font-bold uppercase tracking-widest">
                Cost Auditor & Carbon Reduction Suite
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto shrink-0">
            {/* Property Profile Selector */}
            <div className="flex items-center gap-2 bg-[#16161a] border border-white/5 rounded-xl py-1 px-3 text-xs text-white h-[38px] w-full sm:w-auto justify-between sm:justify-start">
              <span className="text-3xs text-gray-500 uppercase font-bold tracking-wider flex items-center gap-1 whitespace-nowrap">
                <Building2 size={12} className="text-gray-400" /> Property:
              </span>
              <select
                value={property}
                onChange={(e) => {
                  const nextProp = e.target.value as "primary" | "office" | "cabin";
                  if (nextProp !== "primary" && !isPremium) {
                    setIsUpgradeModalOpen(true);
                  } else {
                    setProperty(nextProp);
                  }
                }}
                className="bg-transparent border-none text-xs text-white focus:outline-none cursor-pointer font-serif italic pr-1"
              >
                <option value="primary" className="bg-[#16161a] text-white">🏡 Home</option>
                <option value="office" className="bg-[#16161a] text-white">🏢 Office{!isPremium ? " 🔒" : ""}</option>
                <option value="cabin" className="bg-[#16161a] text-white">🌲 Cabin{!isPremium ? " 🔒" : ""}</option>
              </select>
            </div>

            {/* Region Selector */}
            <div className="flex items-center gap-2 bg-[#16161a] border border-white/5 rounded-xl py-1 px-3 text-xs text-white h-[38px] w-full sm:w-auto justify-between sm:justify-start">
              <span className="text-3xs text-gray-500 uppercase font-bold tracking-wider flex items-center gap-1 whitespace-nowrap">
                🌎 Region:
              </span>
              <select
                value={region}
                onChange={(e) => {
                  const nextRegion = e.target.value as RegionCode;
                  setRegion(nextRegion);
                  const conf = allRegionConfigs[nextRegion];
                  setRates({
                    type: "flat",
                    flatRate: conf.defaultFlatRate,
                    peakRate: Math.round(conf.defaultFlatRate * 1.8 * 10) / 10,
                    offPeakRate: Math.round(conf.defaultFlatRate * 0.6 * 10) / 10,
                    peakStart: "14:00",
                    peakEnd: "20:00",
                  });
                  setBudget(conf.defaultBudget);
                }}
                className="bg-transparent border-none text-xs text-white focus:outline-none cursor-pointer font-serif italic pr-1"
              >
                {Object.values(allRegionConfigs).map((conf) => (
                  <option key={conf.code} value={conf.code} className="bg-[#16161a] text-white">
                    {conf.flag} {conf.name} ({conf.currencySymbol})
                  </option>
                ))}
              </select>
            </div>

            {/* Pro Status Action Button */}
            {!isPremium ? (
              <button
                onClick={() => setIsUpgradeModalOpen(true)}
                className="flex items-center justify-center gap-1.5 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-black font-semibold text-xs py-2 px-4 rounded-xl shadow-[0_0_15px_rgba(245,158,11,0.2)] transition-all animate-pulse cursor-pointer shrink-0 h-[38px] w-full sm:w-auto"
              >
                <Crown size={13} /> Go Pro
              </button>
            ) : (
              <button
                onClick={() => setIsBillingModalOpen(true)}
                className="flex items-center justify-center gap-1.5 bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 font-semibold text-xs py-2 px-4 rounded-xl transition-all hover:bg-emerald-900/30 cursor-pointer shrink-0 h-[38px] w-full sm:w-auto"
              >
                <Crown size={13} className="text-amber-400" /> Pro Plan
              </button>
            )}

            {/* Navigation tabs */}
            <nav className="flex bg-[#16161a] p-1 rounded-xl border border-white/5 w-full sm:w-auto overflow-x-auto no-scrollbar shrink-0">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-all shrink-0 ${
                activeTab === "dashboard"
                  ? "bg-white/10 text-white border border-white/5"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <Activity size={14} /> Overview
            </button>
            <button
              onClick={() => setActiveTab("appliances")}
              className={`flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-all shrink-0 ${
                activeTab === "appliances"
                  ? "bg-white/10 text-white border border-white/5"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <Sliders size={14} /> Inventory
            </button>
            <button
              onClick={() => setActiveTab("trends")}
              className={`flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-all shrink-0 ${
                activeTab === "trends"
                  ? "bg-white/10 text-white border border-white/5"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <Calendar size={14} /> Daily Logger
            </button>
            <button
              onClick={() => setActiveTab("advisor")}
              className={`flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-all shrink-0 ${
                activeTab === "advisor"
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.1)]"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <Cpu size={14} /> AI Advisor <Sparkles size={11} className="shrink-0" />
            </button>
          </nav>
        </div>
      </div>
    </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <AnimatePresence mode="wait">
          {activeTab === "dashboard" && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Dashboard Header Bar with Profile info and Exporter */}
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-[#16161a] border border-white/5 p-4 rounded-2xl">
                <div>
                  <h2 className="text-base font-serif italic text-white tracking-tight flex items-center gap-2">
                    {property === "primary" ? "🏡 Primary Home" : property === "office" ? "🏢 Tech Office" : "🌲 Summer Cabin"} Audit Overview
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Real-time energy projections and billing analysis for your active property profile.
                  </p>
                </div>
                
                <button
                  onClick={() => {
                    if (!isPremium) {
                      setIsUpgradeModalOpen(true);
                    } else {
                      // Perform an actual file download of CSV data!
                      const headers = "Appliance Name,Watts,Quantity,Daily Hours,Monthly Cost,Category,Energy Star\n";
                      const rows = appliances.map(app => 
                        `"${app.name}",${app.watts},${app.quantity},${app.hoursPerDay},${calculateMonthlyCost(app, rates).toFixed(2)},"${app.category}",${app.energyStar}`
                      ).join("\n");
                      const blob = new Blob([headers + rows], { type: "text/csv" });
                      const url = window.URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.setAttribute("href", url);
                      a.setAttribute("download", `Lumina_Energy_Audit_${property}_${new Date().toISOString().slice(0,10)}.csv`);
                      a.click();
                    }
                  }}
                  className="bg-white/5 hover:bg-white/10 text-white font-semibold text-xs py-2 px-4 rounded-full border border-white/5 flex items-center justify-center gap-2 transition-colors cursor-pointer self-start sm:self-auto shrink-0"
                >
                  <Download size={14} className={!isPremium ? "text-gray-500" : "text-emerald-400"} />
                  <span>Export CSV Report</span>
                  {!isPremium && <Lock size={11} className="text-amber-500 ml-1" />}
                </button>
              </div>

              {/* High Level KPI Metrics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard
                  id="metric-projected-bill"
                  title="Projected Appliance Bill"
                  value={`${regionConfig.currencySymbol}${totalMonthlySpend.toFixed(0)}`}
                  subValue="/month"
                  icon={<span className="text-xs font-mono font-semibold">{regionConfig.currencySymbol}</span>}
                  trend={{
                    type: totalMonthlySpend > budget ? "increase" : "decrease",
                    text: totalMonthlySpend > budget ? "Over Budget" : "Under Target",
                  }}
                  progress={{
                    value: (totalMonthlySpend / budget) * 100,
                    colorClass: totalMonthlySpend > budget ? "bg-rose-500" : "bg-emerald-500",
                  }}
                />

                <MetricCard
                  id="metric-energy-draw"
                  title="Total Energy Footprint"
                  value={`${totalMonthlyKWh.toFixed(0)}`}
                  subValue="kWh/mo"
                  icon={<Zap size={16} />}
                  trend={{
                    type: "neutral",
                    text: `Daily Cap: ${(totalMonthlyKWh / 30.4).toFixed(1)} kWh`,
                  }}
                />

                <MetricCard
                  id="metric-logged-usage"
                  title="Logged Daily Avg"
                  value={averageLoggedKWh > 0 ? `${averageLoggedKWh.toFixed(1)}` : "—"}
                  subValue={averageLoggedKWh > 0 ? "kWh/day" : "No logs"}
                  icon={<Activity size={16} />}
                  trend={
                    averageLoggedKWh > 0
                      ? {
                          type: actualProjectedBill > budget ? "increase" : "decrease",
                          text: actualProjectedBill > budget ? "Projecting Over" : "Projecting Under",
                        }
                      : undefined
                  }
                />

                <MetricCard
                  id="metric-efficiency-score"
                  title="Active Inventory"
                  value={appliances.length}
                  subValue="appliances"
                  icon={<Sliders size={16} />}
                  alertMessage={
                    appliances.some((a) => !a.energyStar)
                      ? "Contains older, non-efficient legacy appliances."
                      : undefined
                  }
                />
              </div>

              {/* Dashboard Bento Grid of Charts & Control Sidepanel */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Visual Analytics columns */}
                <div className="lg:col-span-2 space-y-6">
                  {/* Category Breakdown bar chart */}
                  <div className="bg-[#16161a] border border-white/5 rounded-2xl p-6">
                    <span className="text-xs font-serif italic text-white/60 block mb-4">
                      Monthly Cost Contribution by Category
                    </span>
                    {categoryBreakdown.length === 0 ? (
                      <div className="h-60 flex flex-col items-center justify-center text-gray-500">
                        <Zap size={36} className="text-gray-600 mb-2" />
                        <span className="text-xs font-semibold">Inventory is empty. Add appliances.</span>
                      </div>
                    ) : (
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={categoryBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                            <XAxis dataKey="name" stroke="#6b7280" fontSize={9} tickLine={false} />
                            <YAxis stroke="#6b7280" fontSize={10} tickLine={false} unit={regionConfig.currencySymbol} />
                            <RechartsTooltip 
                              contentStyle={{ backgroundColor: "#16161a", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px", color: "#fff", fontSize: "11px" }} 
                              formatter={(value) => `${regionConfig.currencySymbol}${Number(value).toFixed(1)}`}
                            />
                            <Bar dataKey="Cost" fill="#10b981" radius={[4, 4, 0, 0]}>
                              {categoryBreakdown.map((entry, index) => (
                                <Cell
                                  key={`cell-${index}`}
                                  fill={COLORS[entry.name as keyof typeof COLORS] || "#64748b"}
                                />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </div>

                  {/* Appliance Share Pie Chart */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-[#16161a] border border-white/5 rounded-2xl p-6">
                    <div className="space-y-4">
                      <span className="text-xs font-serif italic text-white/60 block">
                        Category Energy Share
                      </span>
                      <p className="text-xs text-gray-400 leading-relaxed">
                        Understanding which sectors drain the most power can help you prioritize thermal improvements
                        (such as thermostat insulation) over simple habits.
                      </p>
                      
                      {/* Interactive presets legend indicator */}
                      <div className="space-y-2 pt-2">
                        {categoryBreakdown.map((item) => (
                          <div key={item.name} className="flex items-center justify-between text-2xs">
                            <span className="flex items-center gap-2 text-gray-400 font-medium">
                              <span
                                className="w-2.5 h-2.5 rounded-sm"
                                style={{ backgroundColor: COLORS[item.name as keyof typeof COLORS] || "#64748b" }}
                              />
                              {item.name}
                            </span>
                            <span className="font-mono text-white font-semibold">{regionConfig.currencySymbol}{item.Cost.toFixed(1)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="h-60 w-full flex items-center justify-center">
                      {categoryBreakdown.length === 0 ? (
                        <span className="text-xs text-gray-500">No data available</span>
                      ) : (
                        <div className="w-full h-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={categoryBreakdown}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={3}
                                dataKey="Cost"
                              >
                                {categoryBreakdown.map((entry, index) => (
                                  <Cell
                                    key={`cell-${index}`}
                                    fill={COLORS[entry.name as keyof typeof COLORS] || "#64748b"}
                                  />
                                ))}
                              </Pie>
                              <RechartsTooltip formatter={(value) => `${regionConfig.currencySymbol}${Number(value).toFixed(1)}`} />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Control Panel Column */}
                <div className="space-y-6">
                  {/* Rate Pricing Panel */}
                  <RateSettings
                    id="panel-rate-pricing"
                    rates={rates}
                    onChangeRates={setRates}
                    budget={budget}
                    onChangeBudget={setBudget}
                    region={region}
                    regionConfig={regionConfig}
                    onChangeCustomConfig={setCustomRegionConfig}
                  />

                  {/* AI Quick Audit Banner */}
                  <div className="bg-[#1c1c21] border border-white/5 rounded-2xl p-6 space-y-4 shadow-sm flex flex-col justify-between">
                    <div className="space-y-2">
                      <span className="text-emerald-400 bg-emerald-950/40 text-3xs font-extrabold border border-emerald-500/20 py-0.5 px-2.5 rounded-full inline-flex items-center gap-1 uppercase tracking-wider">
                        <Sparkles size={10} /> Active Footprint Found
                      </span>
                      <h3 className="text-base font-serif italic text-white tracking-tight">
                        Optimize Household Spend
                      </h3>
                      <p className="text-xs text-gray-400 leading-relaxed">
                        Submit your appliance list and daily logging patterns to the Gemini AI Energy Auditor. Receive a
                        tailored scheduling strategy and appliance upgrade ROI plan.
                      </p>
                    </div>

                    <button
                      onClick={() => setActiveTab("advisor")}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 px-4 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.2)] text-xs transition-colors flex items-center justify-center gap-2"
                    >
                      <Cpu size={14} /> Audit Energy Footprint Now
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "appliances" && (
            <motion.div
              key="appliances"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <ApplianceList
                id="panel-appliance-list"
                appliances={appliances}
                rates={rates}
                onAddAppliance={(newApp) => setAppliances([...appliances, newApp])}
                onUpdateAppliance={(updatedApp) =>
                  setAppliances(appliances.map((a) => (a.id === updatedApp.id ? updatedApp : a)))
                }
                onDeleteAppliance={(id) => setAppliances(appliances.filter((a) => a.id !== id))}
                region={region}
                regionConfig={regionConfig}
                isPremium={isPremium}
                onRequestUpgrade={() => setIsUpgradeModalOpen(true)}
              />
            </motion.div>
          )}

          {activeTab === "trends" && (
            <motion.div
              key="trends"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <EnergyLogger
                id="panel-energy-logger"
                logs={logs}
                rates={rates}
                budget={budget}
                onAddLog={(newLog) => setLogs([...logs, newLog])}
                onDeleteLog={(id) => setLogs(logs.filter((l) => l.id !== id))}
                region={region}
                regionConfig={regionConfig}
              />
            </motion.div>
          )}

          {activeTab === "advisor" && (
            <motion.div
              key="advisor"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <EnergyAdvisor
                id="panel-energy-advisor"
                appliances={appliances}
                rates={rates}
                logs={logs}
                budget={budget}
                region={region}
                regionConfig={regionConfig}
                isPremium={isPremium}
                onRequestUpgrade={() => setIsUpgradeModalOpen(true)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Sticky footer */}
      <footer className="bg-[#0f0f12] border-t border-white/5 py-5 text-center text-4xs text-gray-500 font-semibold uppercase tracking-widest mt-auto">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>Gateway Status: <span className="text-emerald-500 font-bold">Online</span> • Last Sync: 2 mins ago</span>
          <span>Lumina Energy © 2026 • Version 4.2.0-Sable</span>
        </div>
      </footer>

      {/* Subscription and Billing Modals */}
      <AnimatePresence>
        {isUpgradeModalOpen && (
          <UpgradeModal
            isOpen={isUpgradeModalOpen}
            onClose={() => setIsUpgradeModalOpen(false)}
            onUpgradeSuccess={() => {
              setIsPremium(true);
              setIsUpgradeModalOpen(false);
            }}
          />
        )}
        {isBillingModalOpen && (
          <BillingModal
            isOpen={isBillingModalOpen}
            onClose={() => setIsBillingModalOpen(false)}
            onCancelSubscription={() => {
              setIsPremium(false);
              setIsBillingModalOpen(false);
              setProperty("primary"); // Reset back to home profile
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
