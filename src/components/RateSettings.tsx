import { useState } from "react";
import { RateStructure, RegionCode, RegionConfig } from "../types";
import { Clock, HelpCircle, Landmark } from "lucide-react";

interface RateSettingsProps {
  id: string;
  rates: RateStructure;
  onChangeRates: (newRates: RateStructure) => void;
  budget: number;
  onChangeBudget: (newBudget: number) => void;
  region: RegionCode;
  regionConfig: RegionConfig;
  onChangeCustomConfig?: (newConfig: RegionConfig) => void;
}

export default function RateSettings({
  id,
  rates,
  onChangeRates,
  budget,
  onChangeBudget,
  region,
  regionConfig,
  onChangeCustomConfig,
}: RateSettingsProps) {
  const [showExplanation, setShowExplanation] = useState(false);

  // Set preset rate templates based on region
  const applyPreset = (preset: "region-flat" | "region-tou" | "green-eco") => {
    if (preset === "region-flat") {
      onChangeRates({
        type: "flat",
        flatRate: regionConfig.defaultFlatRate,
        peakRate: Math.round(regionConfig.defaultFlatRate * 1.8 * 10) / 10,
        offPeakRate: Math.round(regionConfig.defaultFlatRate * 0.6 * 10) / 10,
        peakStart: "14:00",
        peakEnd: "20:00",
      });
    } else if (preset === "region-tou") {
      onChangeRates({
        type: "tou",
        flatRate: Math.round(regionConfig.defaultFlatRate * 1.2 * 10) / 10,
        peakRate: Math.round(regionConfig.defaultFlatRate * 2.2 * 10) / 10,
        offPeakRate: Math.round(regionConfig.defaultFlatRate * 0.7 * 10) / 10,
        peakStart: "16:00",
        peakEnd: "21:00",
      });
    } else if (preset === "green-eco") {
      onChangeRates({
        type: "tou",
        flatRate: Math.round(regionConfig.defaultFlatRate * 1.1 * 10) / 10,
        peakRate: Math.round(regionConfig.defaultFlatRate * 1.6 * 10) / 10,
        offPeakRate: Math.round(regionConfig.defaultFlatRate * 0.5 * 10) / 10,
        peakStart: "12:00",
        peakEnd: "18:00",
      });
    }
  };

  return (
    <div id={id} className="bg-[#16161a] rounded-2xl border border-white/5 p-6 flex flex-col gap-6">
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div>
          <h2 className="text-lg font-serif italic text-white tracking-tight">Utility Tariffs & Budget</h2>
          <p className="text-xs text-gray-500">Define your local billing model and savings target.</p>
        </div>
        <button
          onClick={() => setShowExplanation(!showExplanation)}
          className="text-white/40 hover:text-white transition-colors p-1.5 rounded-full hover:bg-white/5 cursor-pointer"
          title="What is Time of Use?"
        >
          <HelpCircle size={18} />
        </button>
      </div>

      {showExplanation && (
        <div className="bg-[#1c1c21] border border-white/5 rounded-xl p-4 text-xs text-gray-300 space-y-2 leading-relaxed animate-fade-in">
          <p className="font-semibold text-white">💡 Understanding Electricity Rates</p>
          <p>
            <strong>Flat Rate:</strong> You pay the exact same price ({regionConfig.subUnitSymbol} per kWh) no matter what time of day or night you use power. It makes budgeting simple but offers less incentive to shift high-load tasks.
          </p>
          <p>
            <strong>Time-of-Use (TOU):</strong> Electricity cost varies by hour. Prices spike during high-demand "Peak Hours" (usually hot afternoon/evenings) and plummet during "Off-Peak" hours. By shifting heavy appliances to off-peak slots, you can substantially reduce bills.
          </p>
        </div>
      )}

      {/* Pricing Presets Quick Select */}
      <div className="space-y-2">
        <label className="text-xs font-serif italic text-white/70">Quick Regional Presets</label>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => applyPreset("region-flat")}
            className="text-[10px] border border-white/5 hover:border-white/10 hover:bg-white/10 py-2 px-1 rounded-lg bg-white/5 font-medium text-white/80 transition-colors cursor-pointer text-center"
          >
            {regionConfig.flag} Flat ({regionConfig.defaultFlatRate}{regionConfig.subUnitSymbol})
          </button>
          <button
            onClick={() => applyPreset("region-tou")}
            className="text-[10px] border border-white/5 hover:border-white/10 hover:bg-white/10 py-2 px-1 rounded-lg bg-white/5 font-medium text-white/80 transition-colors cursor-pointer text-center"
          >
            ⚡ TOU Peak ({Math.round(regionConfig.defaultFlatRate * 2.2)}{regionConfig.subUnitSymbol})
          </button>
          <button
            onClick={() => applyPreset("green-eco")}
            className="text-[10px] border border-white/5 hover:border-white/10 hover:bg-white/10 py-2 px-1 rounded-lg bg-white/5 font-medium text-white/80 transition-colors cursor-pointer text-center"
          >
            🌱 Green Eco
          </button>
        </div>
      </div>

      {/* Plan Type Selector */}
      <div className="space-y-2">
        <label className="text-xs font-serif italic text-white/70">Rate Plan Type</label>
        <div className="flex gap-2 bg-white/5 p-1 rounded-lg border border-white/5">
          <button
            type="button"
            onClick={() => onChangeRates({ ...rates, type: "flat" })}
            className={`flex-1 text-center py-2 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              rates.type === "flat"
                ? "bg-white/10 text-white shadow-sm"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Flat Rate Plan
          </button>
          <button
            type="button"
            onClick={() => onChangeRates({ ...rates, type: "tou" })}
            className={`flex-1 text-center py-2 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              rates.type === "tou"
                ? "bg-white/10 text-white shadow-sm"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Time-Of-Use Plan
          </button>
        </div>
      </div>

      {/* Inputs based on type */}
      {rates.type === "flat" ? (
        <div className="space-y-2">
          <label className="text-xs font-serif italic text-white/70">Flat Rate Cost ({regionConfig.subUnitSymbol} per kWh)</label>
          <div className="relative rounded-lg shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-500 text-xs font-semibold">{regionConfig.subUnitSymbol}</span>
            </div>
            <input
              type="number"
              min="0.1"
              max="200000"
              step="0.1"
              value={rates.flatRate}
              onChange={(e) => onChangeRates({ ...rates, flatRate: Number(e.target.value) || 1 })}
              className="block w-full pl-8 pr-3 py-2 bg-[#1c1c21] border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/50"
              placeholder="15"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-serif italic text-white/70">Peak Rate ({regionConfig.subUnitSymbol}/kWh)</label>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-rose-400 text-xs font-semibold">{regionConfig.subUnitSymbol}</span>
                </div>
                <input
                  type="number"
                  min="0.1"
                  max="200000"
                  step="0.1"
                  value={rates.peakRate}
                  onChange={(e) => onChangeRates({ ...rates, peakRate: Number(e.target.value) || 1 })}
                  className="block w-full pl-8 pr-3 py-2 bg-[#1c1c21] border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-rose-500/50 focus:border-rose-500/50"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-serif italic text-white/70">Off-Peak ({regionConfig.subUnitSymbol}/kWh)</label>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-emerald-400 text-xs font-semibold">{regionConfig.subUnitSymbol}</span>
                </div>
                <input
                  type="number"
                  min="0.1"
                  max="200000"
                  step="0.1"
                  value={rates.offPeakRate}
                  onChange={(e) => onChangeRates({ ...rates, offPeakRate: Number(e.target.value) || 1 })}
                  className="block w-full pl-8 pr-3 py-2 bg-[#1c1c21] border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/50"
                />
              </div>
            </div>
          </div>

          <div className="bg-[#1c1c21] border border-white/5 rounded-xl p-4 space-y-3">
            <span className="text-xs font-serif italic text-white flex items-center gap-1.5">
              <Clock size={14} className="text-gray-400" /> Peak Hour Window
            </span>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-4xs text-gray-500 block uppercase font-medium">Starts At</label>
                <input
                  type="time"
                  value={rates.peakStart}
                  onChange={(e) => onChangeRates({ ...rates, peakStart: e.target.value })}
                  className="bg-[#16161a] border border-white/10 rounded-md py-1 px-2 text-xs text-white w-full focus:outline-none focus:ring-1 focus:ring-rose-400"
                />
              </div>
              <div>
                <label className="text-4xs text-gray-500 block uppercase font-medium">Ends At</label>
                <input
                  type="time"
                  value={rates.peakEnd}
                  onChange={(e) => onChangeRates({ ...rates, peakEnd: e.target.value })}
                  className="bg-[#16161a] border border-white/10 rounded-md py-1 px-2 text-xs text-white w-full focus:outline-none focus:ring-1 focus:ring-rose-400"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Custom Region Settings */}
      {region === "custom" && onChangeCustomConfig && (
        <div className="bg-[#1c1c21] border border-white/5 rounded-xl p-4 space-y-3">
          <span className="text-xs font-serif italic text-white flex items-center gap-1.5">
            🌎 Custom Country Setup
          </span>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-4xs text-gray-500 block uppercase font-medium">Country / Region Name</label>
              <input
                type="text"
                value={regionConfig.name}
                onChange={(e) => onChangeCustomConfig({ ...regionConfig, name: e.target.value })}
                className="bg-[#16161a] border border-white/10 rounded-md py-1 px-2.5 text-xs text-white w-full focus:outline-none focus:ring-1 focus:ring-emerald-500"
                placeholder="e.g. Singapore"
              />
            </div>
            <div>
              <label className="text-4xs text-gray-500 block uppercase font-medium">Flag Emoji</label>
              <input
                type="text"
                value={regionConfig.flag}
                onChange={(e) => onChangeCustomConfig({ ...regionConfig, flag: e.target.value })}
                className="bg-[#16161a] border border-white/10 rounded-md py-1 px-2.5 text-xs text-white w-full focus:outline-none focus:ring-1 focus:ring-emerald-500"
                placeholder="e.g. 🇸🇬"
              />
            </div>
            <div>
              <label className="text-4xs text-gray-500 block uppercase font-medium">Currency Symbol</label>
              <input
                type="text"
                value={regionConfig.currencySymbol}
                onChange={(e) => onChangeCustomConfig({ ...regionConfig, currencySymbol: e.target.value })}
                className="bg-[#16161a] border border-white/10 rounded-md py-1 px-2.5 text-xs text-white w-full focus:outline-none focus:ring-1 focus:ring-emerald-500"
                placeholder="e.g. S$"
              />
            </div>
            <div>
              <label className="text-4xs text-gray-500 block uppercase font-medium">Currency Code</label>
              <input
                type="text"
                value={regionConfig.currencyCode}
                onChange={(e) => onChangeCustomConfig({ ...regionConfig, currencyCode: e.target.value })}
                className="bg-[#16161a] border border-white/10 rounded-md py-1 px-2.5 text-xs text-white w-full focus:outline-none focus:ring-1 focus:ring-emerald-500"
                placeholder="e.g. SGD"
              />
            </div>
            <div className="col-span-2">
              <label className="text-4xs text-gray-500 block uppercase font-medium">Sub-Unit Symbol (e.g. ¢, p, c, sh)</label>
              <input
                type="text"
                value={regionConfig.subUnitSymbol}
                onChange={(e) => onChangeCustomConfig({ ...regionConfig, subUnitSymbol: e.target.value })}
                className="bg-[#16161a] border border-white/10 rounded-md py-1 px-2.5 text-xs text-white w-full focus:outline-none focus:ring-1 focus:ring-emerald-500"
                placeholder="e.g. ¢"
              />
            </div>
          </div>
        </div>
      )}

      {/* Target Monthly Budget Section */}
      <div className="space-y-2 border-t border-white/5 pt-4">
        <div className="flex justify-between items-center">
          <label className="text-xs font-serif italic text-white/70 flex items-center gap-1.5">
            <Landmark size={14} className="text-emerald-400" /> Target Monthly Budget
          </label>
          <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/40 py-0.5 px-2.5 rounded-full border border-emerald-500/20">
            {regionConfig.currencySymbol}{budget}/mo
          </span>
        </div>
        <p className="text-4xs text-gray-500 leading-normal">
          Establish an electricity bill limit in {regionConfig.currencyCode} ({regionConfig.currencySymbol}). The app will warn you when actual/projected usage surpasses this threshold.
        </p>
        <div className="flex gap-4 items-center mt-1">
          <input
            type="range"
            min={Math.max(5, Math.round(regionConfig.defaultBudget * 0.1))}
            max={Math.round(regionConfig.defaultBudget * 4)}
            step={Math.max(1, Math.round(regionConfig.defaultBudget * 0.05))}
            value={budget}
            onChange={(e) => onChangeBudget(Number(e.target.value) || 10)}
            className="flex-1 accent-emerald-500 cursor-pointer bg-white/5 h-1.5 rounded-full"
          />
          <input
            type="number"
            min="1"
            value={budget}
            onChange={(e) => onChangeBudget(Number(e.target.value) || 10)}
            className="w-24 bg-[#1c1c21] border border-white/10 rounded-lg px-2.5 py-1.5 text-right text-xs text-white font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>
      </div>
    </div>
  );
}
