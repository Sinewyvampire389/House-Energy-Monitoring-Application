import { useState, useEffect } from "react";
import { Appliance, RateStructure, EnergyLog, AuditReport, RegionCode, RegionConfig } from "../types";
import { Sparkles, Cpu, Clock, RefreshCw, Zap, TrendingDown, Flame, Lightbulb, AlertCircle, Info, Landmark, Lock, Crown } from "lucide-react";
import { motion } from "motion/react";
import { calculateMonthlyCost } from "../utils/presets";

interface EnergyAdvisorProps {
  id: string;
  appliances: Appliance[];
  rates: RateStructure;
  logs: EnergyLog[];
  budget: number;
  region: RegionCode;
  regionConfig: RegionConfig;
  isPremium?: boolean;
  onRequestUpgrade?: () => void;
}

export default function EnergyAdvisor({
  id,
  appliances,
  rates,
  logs,
  budget,
  region,
  regionConfig,
  isPremium = false,
  onRequestUpgrade,
}: EnergyAdvisorProps) {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<AuditReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);

  const loadingMessages = [
    "Compiling appliance inventory...",
    "Analyzing thermodynamic cooling/heating loads...",
    "Reviewing pricing spikes during Peak Hours...",
    "Calculating potential ROI for Energy Star upgrades...",
    "Synthesizing customized daily lifestyle guidelines...",
    "Finalizing energy audit report..."
  ];

  // Cycle loading messages
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % loadingMessages.length);
      }, 2500);
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(interval);
  }, [loading]);

  // Generate deterministic fallback report if Gemini fails or is not configured
  const generateFallbackReport = (): AuditReport => {
    const totalSpend = appliances.reduce((acc, app) => acc + calculateMonthlyCost(app, rates), 0);
    
    // 1. Culprits
    const sortedByCost = [...appliances].sort(
      (a, b) => calculateMonthlyCost(b, rates) - calculateMonthlyCost(a, rates)
    );
    const culprits = sortedByCost.slice(0, 3).map((app) => {
      const cost = calculateMonthlyCost(app, rates);
      let win = "Reduce usage time by 20% by using timers or eco eco-modes.";
      if (app.category === "Heating/Cooling") {
        win = "Adjust the thermostat by 2 degrees up/down. Clean or replace filters.";
      } else if (app.category === "Lighting") {
        win = "Configure automatic motion sensors or dimming switches.";
      } else if (app.category === "Laundry") {
        win = "Only wash full loads and shift schedules to off-peak periods.";
      }
      return {
        applianceName: app.name,
        currentMonthlyCost: Number(cost.toFixed(1)),
        reason: `${app.name} consumes ${app.watts} Watts. Running for ${app.hoursPerDay} hours/day accounts for a large fraction of your electrical footprint.`,
        actionableQuickWin: win,
      };
    });

    // 2. TOU Shifts
    const touTips = appliances
      .filter((app) => (app.peakUsagePercent ?? 0) > 30 && ["Laundry", "EV Charging", "Kitchen"].includes(app.category))
      .map((app) => {
        const currentCost = calculateMonthlyCost(app, rates);
        // Calculate shifted cost at off-peak rates if rate is flat, assume nominal 30% savings
        const savings = rates.type === "tou" 
          ? currentCost * 0.35 
          : currentCost * 0.2;
        return {
          applianceName: app.name,
          currentSchedule: "Standard evening hours peak running",
          recommendedSchedule: "Schedule after 10:00 PM or before 2:00 PM",
          estimatedMonthlySavings: Number(savings.toFixed(1)),
          rationale: `By shifting high-watt cyclical loads completely off-peak, you minimize reliance on the expensive peak tier.`,
        };
      });

    // 3. Upgrades
    const upgradeRecommendations = appliances
      .filter((app) => !app.energyStar || app.category === "Heating/Cooling")
      .map((app) => {
        const currentWatts = app.watts;
        const efficientWatts = Math.round(app.watts * 0.7); // 30% savings
        const savings = calculateMonthlyCost(app, rates) * 0.3;
        const paybackMonths = Math.round(180 / (savings || 1)); // assume $180 average initial cost premium
        return {
          applianceName: app.name,
          standardPowerWatts: currentWatts,
          efficientPowerWatts: efficientWatts,
          estimatedPaybackMonths: paybackMonths > 0 ? paybackMonths : 12,
          longTermBenefit: `Upgrading to an Energy Star compliant unit will immediately lower idle and load draw by 30%.`,
        };
      });

    // 4. Efficiency Score
    const hasHighPeak = appliances.some((app) => (app.peakUsagePercent ?? 0) > 50);
    const hasUncertified = appliances.some((app) => !app.energyStar);
    let score = 95;
    if (hasHighPeak) score -= 15;
    if (hasUncertified) score -= 20;
    if (totalSpend > budget) score -= 15;
    score = Math.max(score, 45);

    return {
      estimatedMonthlyBill: Number(totalSpend.toFixed(1)),
      potentialSavings: Number((totalSpend * 0.25).toFixed(1)),
      efficiencyScore: score,
      criticalCulprits: culprits,
      touOptimizationTips: touTips.slice(0, 3),
      upgradeRecommendations: upgradeRecommendations.slice(0, 3),
      generalHabitsPlan: [
        "Unplug phantom power consumers (game consoles, chargers, TVs) when traveling.",
        "Wash clothes in cold water to save up to 90% of your washing machine's thermal energy.",
        "Ensure refrigeration coils have at least 3 inches of ventilation clearance behind them.",
        "Utilize natural draft ventilation during temperate evening hours instead of cooling compressors.",
      ],
    };
  };

  const handleAudit = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/gemini/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appliances, rates, logs, budget, region, regionConfig }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Internal Server Error");
      }

      const data = await response.json();
      setReport(data);
    } catch (err: any) {
      console.warn("Gemini call failed or key is missing. Deploying deterministic rule-based auditor backup.");
      // Fallback seamlessly and inform user gracefully
      const fallback = generateFallbackReport();
      setReport(fallback);
      setError("Note: Running audit in local calculation mode. Configure your GEMINI_API_KEY in the Secrets panel in AI Studio to unlock dynamic generative AI audits!");
    } finally {
      setLoading(false);
    }
  };

  if (!isPremium) {
    return (
      <div id={id} className="bg-[#16161a] rounded-2xl border border-white/5 p-6 flex flex-col gap-6 relative overflow-hidden min-h-[500px]">
        {/* Glowing visual backdrop */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />

        {/* Header section */}
        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-white/5 pb-5 z-10">
          <div>
            <span className="text-amber-400 bg-amber-950/40 text-2xs font-semibold border border-amber-500/20 py-1 px-3 rounded-full inline-flex items-center gap-1.5 font-serif italic">
              <Crown size={11} /> Lumina Pro Premium Feature
            </span>
            <h2 className="text-lg font-serif italic text-white tracking-tight mt-1">Smart Optimization Audit</h2>
            <p className="text-xs text-gray-500">
              Unlock the AI Energy Auditor to discover hidden savings and generate tailored cost-reduction plans.
            </p>
          </div>
        </div>

        {/* Paywall Screen Overlay with Blurred Background elements */}
        <div className="flex-1 flex flex-col items-center justify-center py-12 px-4 relative z-10">
          {/* Blurred preview cards */}
          <div className="absolute inset-0 opacity-10 blur-[3px] pointer-events-none flex flex-col gap-4 select-none">
            <div className="bg-[#1c1c21] p-4 rounded-xl border border-white/5 flex gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/20" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-white/10 rounded w-1/4" />
                <div className="h-3 bg-white/5 rounded w-3/4" />
              </div>
            </div>
            <div className="bg-[#1c1c21] p-4 rounded-xl border border-white/5 flex gap-3">
              <div className="w-10 h-10 rounded-lg bg-indigo-500/20" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-white/10 rounded w-1/3" />
                <div className="h-3 bg-white/5 rounded w-1/2" />
              </div>
            </div>
          </div>

          {/* Interactive Core Box */}
          <div className="max-w-md w-full bg-[#1c1c21]/95 border border-white/10 rounded-2xl p-6 text-center space-y-5 shadow-2xl backdrop-blur-md relative">
            <div className="relative inline-block">
              <div className="w-12 h-12 bg-amber-500/10 rounded-full border border-amber-500/20 flex items-center justify-center mx-auto text-amber-400">
                <Lock size={20} />
              </div>
              <div className="absolute -top-1 -right-1 text-emerald-400 animate-pulse">
                <Sparkles size={12} />
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-white">Unlock Automated Generative AI Energy Auditing</h3>
              <p className="text-4xs text-gray-400 leading-normal">
                Leverage our advanced Gemini AI models to automatically discover high-consumption electrical culprits, calculate precise payback horizons for appliance upgrades, and shift time-of-use schedules to save up to 25% on your monthly bill!
              </p>
            </div>

            <div className="space-y-3.5 pt-1.5 text-left border-t border-white/5">
              <div className="flex items-start gap-2 text-2xs text-gray-300">
                <span className="text-emerald-400 font-bold">✓</span>
                <span>Personalized saving recommendations based on actual regional rates</span>
              </div>
              <div className="flex items-start gap-2 text-2xs text-gray-300">
                <span className="text-emerald-400 font-bold">✓</span>
                <span>Actionable schedules to optimize peak vs off-peak power draw</span>
              </div>
              <div className="flex items-start gap-2 text-2xs text-gray-300">
                <span className="text-emerald-400 font-bold">✓</span>
                <span>Real-time ROI timelines for smart appliance replacements</span>
              </div>
            </div>

            <button
              onClick={onRequestUpgrade}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 px-4 rounded-full text-xs shadow-[0_0_15px_rgba(16,185,129,0.25)] transition-colors flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              <Crown size={14} /> Upgrade to Lumina Pro
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id={id} className="bg-[#16161a] rounded-2xl border border-white/5 p-6 flex flex-col gap-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-white/5 pb-5">
        <div>
          <span className="text-emerald-400 bg-emerald-950/40 text-2xs font-semibold border border-emerald-500/20 py-1 px-3 rounded-full inline-flex items-center gap-1.5 font-serif italic">
            <Sparkles size={11} /> AI Energy Advisor Enabled
          </span>
          <h2 className="text-lg font-serif italic text-white tracking-tight mt-1">Smart Optimization Audit</h2>
          <p className="text-xs text-gray-500">
            Combine your appliance footprint with Gemini recommendations to craft a tailored cost-reduction plan.
          </p>
        </div>

        <button
          onClick={handleAudit}
          disabled={loading || appliances.length === 0}
          className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:pointer-events-none text-white font-semibold text-xs py-2.5 px-5 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.2)] transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {loading ? (
            <>
              <RefreshCw size={14} className="animate-spin" /> Performing Audit...
            </>
          ) : (
            <>
              <Cpu size={14} /> Audit Energy Footprint
            </>
          )}
        </button>
      </div>

      {appliances.length === 0 && (
        <div className="text-center py-12 border border-dashed border-white/5 rounded-2xl bg-[#1c1c21]">
          <Zap size={24} className="mx-auto text-gray-600 mb-2" />
          <p className="text-xs font-serif italic text-gray-400">Inventory Empty</p>
          <p className="text-4xs text-gray-500 max-w-xs mx-auto mt-1">
            Add your primary household appliances in the Appliance Audit tab above first to let the AI build your customized energy profile.
          </p>
        </div>
      )}

      {loading && (
        <div className="flex flex-col items-center justify-center py-16 gap-4">
          <div className="relative">
            <div className="w-14 h-14 border-4 border-emerald-950/40 border-t-emerald-500 rounded-full animate-spin" />
            <Cpu size={20} className="text-emerald-500 absolute top-4.5 left-4.5 animate-pulse" />
          </div>
          <div className="text-center space-y-1">
            <p className="text-xs font-serif italic text-white">Generating Personalized Savings Strategy</p>
            <p className="text-xs font-mono text-emerald-400 animate-pulse">{loadingMessages[loadingStep]}</p>
          </div>
        </div>
      )}

      {/* Audit Report Result Dashboard */}
      {!loading && report && (
        <div className="space-y-6 animate-fade-in">
          {/* Notification banner if running in fallback mode */}
          {error && (
            <div className="bg-[#1c1c21] border border-amber-500/20 rounded-2xl p-3.5 text-xs text-amber-400 flex items-start gap-2.5">
              <AlertCircle size={16} className="text-amber-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-serif italic font-bold">Local Eco-Audit Active:</span> {error}
              </div>
            </div>
          )}

          {/* High-Level Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Efficiency Score Gauge */}
            <div className="bg-[#1c1c21] border border-white/5 rounded-2xl p-5 flex flex-col items-center justify-between text-center">
              <span className="text-2xs font-serif italic text-white/60 block mb-2">Efficiency Score</span>
              <div className="relative flex items-center justify-center w-28 h-28">
                {/* SVG Radial Gauge */}
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" stroke="rgba(255,255,255,0.03)" strokeWidth="8" fill="transparent" />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke={report.efficiencyScore > 80 ? "#10b981" : report.efficiencyScore > 60 ? "#f59e0b" : "#f43f5e"}
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray="251.2"
                    strokeDashoffset={251.2 - (251.2 * report.efficiencyScore) / 100}
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-2xl font-mono font-extrabold text-white leading-none">{report.efficiencyScore}</span>
                  <span className="text-4xs text-gray-500 uppercase font-bold tracking-wider">of 100</span>
                </div>
              </div>
              <p className="text-3xs text-gray-400 mt-3 leading-tight">
                {report.efficiencyScore > 80
                  ? "Outstanding! Your home energy footprint is highly efficient and optimized."
                  : report.efficiencyScore > 60
                  ? "Moderate efficiency. High potential savings exist through scheduling shifts."
                  : "Poor efficiency. Upgrades and habit changes can significantly reduce bills."}
              </p>
            </div>

            {/* Bill Overview */}
            <div className="bg-[#1c1c21] border border-white/5 rounded-2xl p-5 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="text-2xs font-serif italic text-white/60">Projected Energy Bill</span>
                <span className="text-xs font-mono font-bold text-gray-500">{regionConfig.currencySymbol}</span>
              </div>
              <div>
                <span className="text-3xl font-mono font-extrabold text-white">{regionConfig.currencySymbol}{report.estimatedMonthlyBill.toFixed(0)}</span>
                <span className="text-3xs text-gray-500 block uppercase font-bold tracking-wider mt-1">Estimated / Month</span>
              </div>
              <div className="mt-4 border-t border-white/5 pt-3">
                <div className="flex justify-between text-3xs text-gray-400">
                  <span>Monthly Budget Cap:</span>
                  <span className="font-mono font-bold text-white">{regionConfig.currencySymbol}{budget}</span>
                </div>
                <div className="w-full bg-white/5 h-1 rounded-full mt-1.5 overflow-hidden">
                  <div
                    style={{ width: `${Math.min((report.estimatedMonthlyBill / budget) * 100, 100)}%` }}
                    className={`h-full rounded-full ${
                      report.estimatedMonthlyBill > budget ? "bg-rose-500" : "bg-emerald-500"
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Potential Savings */}
            <div className="bg-[#1c1c21] border border-emerald-500/20 rounded-2xl p-5 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="text-2xs font-serif italic text-emerald-400">Potential Savings</span>
                <TrendingDown size={16} className="text-emerald-500" />
              </div>
              <div>
                <span className="text-3xl font-mono font-extrabold text-emerald-400">{regionConfig.currencySymbol}{report.potentialSavings.toFixed(0)}</span>
                <span className="text-3xs text-emerald-400/80 block uppercase font-bold tracking-wider mt-1">Monthly Cost Reduction</span>
              </div>
              <div className="mt-4 bg-[#16161a] border border-emerald-500/10 p-2.5 rounded-lg text-4xs text-emerald-300 leading-tight">
                Implementing the target shifts below can immediately recover up to{" "}
                <span className="font-bold">{((report.potentialSavings / (report.estimatedMonthlyBill || 1)) * 100).toFixed(0)}%</span> of your current bill spend!
              </div>
            </div>
          </div>

          {/* Critical Culprits Section */}
          <div>
            <h3 className="text-xs font-serif italic text-white block mb-3 flex items-center gap-1.5">
              <Flame size={14} className="text-rose-400" /> Primary Consumption Culprits
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {report.criticalCulprits.map((c, idx) => (
                <div key={idx} className="border border-white/5 p-4 rounded-xl bg-[#1c1c21] space-y-2 flex flex-col justify-between hover:border-white/10 transition-all">
                  <div>
                    <span className="text-xs font-serif italic text-white block border-b border-white/5 pb-1.5">{c.applianceName}</span>
                    <p className="text-3xs text-gray-400 mt-2 leading-relaxed">{c.reason}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/5 space-y-2">
                    <div className="flex justify-between text-3xs">
                      <span className="text-gray-500">Run Cost:</span>
                      <span className="font-mono font-bold text-white">{regionConfig.currencySymbol}{c.currentMonthlyCost.toFixed(1)}/mo</span>
                    </div>
                    <div className="bg-[#16161a] border border-rose-500/20 p-2.5 rounded-lg text-4xs text-rose-400 leading-tight">
                      <span className="font-bold font-serif italic">⚡ Quick Win:</span> {c.actionableQuickWin}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Scheduling Shift Section */}
          {report.touOptimizationTips.length > 0 && (
            <div>
              <h3 className="text-xs font-serif italic text-white block mb-3 flex items-center gap-1.5">
                <Clock size={14} className="text-emerald-400" /> Time-of-Use Scheduling shifts
              </h3>
              <div className="space-y-3">
                {report.touOptimizationTips.map((tip, idx) => (
                  <div key={idx} className="border border-white/5 rounded-xl p-4 bg-[#1c1c21] flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="space-y-1.5 flex-1">
                      <span className="font-serif italic text-white text-xs block">{tip.applianceName}</span>
                      <p className="text-3xs text-gray-400 leading-relaxed">{tip.rationale}</p>
                      <div className="flex flex-wrap gap-2 text-4xs font-semibold uppercase mt-1">
                        <span className="bg-white/5 px-2.5 py-1 rounded text-gray-400">Current: {tip.currentSchedule}</span>
                        <span className="bg-emerald-950/40 border border-emerald-500/20 px-2.5 py-1 rounded text-emerald-400 font-mono">Target: {tip.recommendedSchedule}</span>
                      </div>
                    </div>
                    <div className="text-left md:text-right shrink-0 bg-[#16161a] border border-white/5 p-3 rounded-xl min-w-[140px] text-center">
                      <p className="text-sm font-mono font-extrabold text-emerald-400">{regionConfig.currencySymbol}{tip.estimatedMonthlySavings.toFixed(1)}</p>
                      <p className="text-4xs text-gray-500 uppercase font-bold block tracking-wider">Save / Mo</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upgrades section */}
          {report.upgradeRecommendations.length > 0 && (
            <div>
              <h3 className="text-xs font-serif italic text-white block mb-3 flex items-center gap-1.5">
                <Lightbulb size={14} className="text-amber-400" /> Energy Star Upgrade ROI Planner
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {report.upgradeRecommendations.map((upg, idx) => (
                  <div key={idx} className="border border-white/5 rounded-xl p-4 bg-[#1c1c21] flex flex-col justify-between gap-3">
                    <div>
                      <span className="font-serif italic text-white text-xs block">{upg.applianceName} Upgrade</span>
                      <p className="text-3xs text-gray-400 mt-1 leading-relaxed">{upg.longTermBenefit}</p>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2 bg-[#16161a] border border-white/5 p-2.5 rounded-lg text-center">
                      <div>
                        <span className="text-4xs text-gray-500 block uppercase font-medium">Standard</span>
                        <span className="text-2xs font-mono font-extrabold text-gray-400">{upg.standardPowerWatts}W</span>
                      </div>
                      <div>
                        <span className="text-4xs text-gray-500 block uppercase font-medium">Efficient</span>
                        <span className="text-2xs font-mono font-extrabold text-emerald-400">{upg.efficientPowerWatts}W</span>
                      </div>
                      <div>
                        <span className="text-4xs text-gray-500 block uppercase font-medium">Payback</span>
                        <span className="text-2xs font-mono font-extrabold text-amber-400">~{upg.estimatedPaybackMonths} Mos</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Habits Plan List */}
          <div>
            <h3 className="text-xs font-serif italic text-white block mb-3 flex items-center gap-1.5">
              <Zap size={14} className="text-emerald-400" /> Broader Household Habits Strategy
            </h3>
            <div className="border border-white/5 bg-[#1c1c21] rounded-xl p-4 space-y-2">
              {report.generalHabitsPlan.map((habit, idx) => (
                <div key={idx} className="flex gap-2.5 items-start p-1.5 hover:bg-white/5 rounded-lg">
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-950/40 w-5 h-5 flex items-center justify-center rounded-full shrink-0 border border-emerald-500/20">
                    {idx + 1}
                  </span>
                  <p className="text-3xs text-gray-300 font-medium leading-relaxed mt-0.5">{habit}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
