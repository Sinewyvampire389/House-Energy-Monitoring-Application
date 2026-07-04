import React, { useState } from "react";
import { Appliance, RateStructure, RegionCode, RegionConfig } from "../types";
import { APPLIANCE_PRESETS, calculateDailyKWh, calculateMonthlyCost } from "../utils/presets";
import { Search, Plus, Trash2, ShieldAlert, Sparkles, Sliders, BatteryCharging, Info, Crown } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ApplianceListProps {
  id: string;
  appliances: Appliance[];
  rates: RateStructure;
  onAddAppliance: (appliance: Appliance) => void;
  onUpdateAppliance: (updatedApp: Appliance) => void;
  onDeleteAppliance: (id: string) => void;
  region: RegionCode;
  regionConfig: RegionConfig;
  isPremium?: boolean;
  onRequestUpgrade?: () => void;
}

export default function ApplianceList({
  id,
  appliances,
  rates,
  onAddAppliance,
  onUpdateAppliance,
  onDeleteAppliance,
  region,
  regionConfig,
  isPremium = false,
  onRequestUpgrade,
}: ApplianceListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  
  // New Appliance form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newWatts, setNewWatts] = useState(1000);
  const [newQuantity, setNewQuantity] = useState(1);
  const [newHours, setNewHours] = useState(2);
  const [newCategory, setNewCategory] = useState<Appliance["category"]>("Kitchen");
  const [newEnergyStar, setNewEnergyStar] = useState(false);
  const [newPeakPercent, setNewPeakPercent] = useState(40);

  const categories = ["All", "Heating/Cooling", "Kitchen", "Laundry", "Entertainment", "EV Charging", "Lighting", "Other"];

  // Filter appliances
  const filteredAppliances = appliances.filter((app) => {
    const matchesSearch = app.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || app.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Calculate total monthly bill
  const totalMonthlySpend = appliances.reduce((acc, app) => acc + calculateMonthlyCost(app, rates), 0);

  // Apply preset to add form
  const handleApplyPreset = (presetName: string) => {
    const preset = APPLIANCE_PRESETS.find((p) => p.name === presetName);
    if (preset) {
      setNewName(preset.name);
      setNewWatts(preset.watts);
      setNewCategory(preset.category);
      
      // Auto estimate default peak percents based on category
      if (preset.category === "Heating/Cooling") setNewPeakPercent(60);
      else if (preset.category === "Kitchen") setNewPeakPercent(45);
      else if (preset.category === "Laundry") setNewPeakPercent(50);
      else if (preset.category === "EV Charging") setNewPeakPercent(20); // EV charging off-peak is common
      else if (preset.category === "Lighting") setNewPeakPercent(70);
      else setNewPeakPercent(40);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    if (!isPremium && appliances.length >= 5) {
      if (onRequestUpgrade) onRequestUpgrade();
      return;
    }

    onAddAppliance({
      id: `app-${Date.now()}`,
      name: newName,
      watts: newWatts,
      quantity: newQuantity,
      hoursPerDay: newHours,
      category: newCategory,
      energyStar: newEnergyStar,
      peakUsagePercent: newPeakPercent,
    });

    // Reset Form
    setNewName("");
    setNewWatts(1000);
    setNewQuantity(1);
    setNewHours(2);
    setNewEnergyStar(false);
    setNewPeakPercent(40);
    setShowAddForm(false);
  };

  return (
    <div id={id} className="bg-[#16161a] rounded-2xl border border-white/5 p-6 flex flex-col gap-6">
      {/* Premium Appliance Cap Warning Banner */}
      {!isPremium && (
        <div className="bg-[#1a1412] border border-amber-500/10 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex gap-2.5 items-start">
            <Crown className="text-amber-400 mt-0.5 shrink-0 animate-pulse" size={16} />
            <div>
              <p className="text-xs font-semibold text-white">Free Plan Appliance Cap ({appliances.length}/5 tracking)</p>
              <p className="text-4xs text-gray-400 mt-0.5 leading-relaxed">
                You are currently tracking {appliances.length}/5 appliances. Upgrade to <span className="text-amber-400 font-bold">Lumina Pro</span> to track unlimited appliances, custom property profiles, and run advanced AI Audits.
              </p>
            </div>
          </div>
          <button
            onClick={onRequestUpgrade}
            className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 font-semibold text-4xs py-1.5 px-3.5 rounded-full border border-amber-500/20 whitespace-nowrap transition-colors cursor-pointer"
          >
            👑 Go Pro
          </button>
        </div>
      )}

      <div className="flex justify-between items-center border-b border-white/5 pb-4">
        <div>
          <h2 className="text-lg font-serif italic text-white tracking-tight">Appliance Audit & Inventory</h2>
          <p className="text-xs text-gray-500">Track power ratings, usage duration, and simulated scheduling.</p>
        </div>
        <button
          onClick={() => {
            if (!isPremium && appliances.length >= 5) {
              if (onRequestUpgrade) onRequestUpgrade();
            } else {
              setShowAddForm(!showAddForm);
            }
          }}
          className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs py-2 px-3.5 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.2)] transition-all active:scale-95 shrink-0 cursor-pointer"
        >
          {showAddForm ? "Cancel" : <><Plus size={14} /> Add Appliance</>}
        </button>
      </div>

      {/* Slide Out/In Form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.form
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            onSubmit={handleAddSubmit}
            className="border border-white/5 bg-[#1c1c21] rounded-2xl p-5 space-y-4 overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-2">
              <span className="text-xs font-serif italic text-white/80">New Appliance Setup</span>
              <span className="text-3xs text-gray-500">Use presets below to fill quickly</span>
            </div>

            {/* Presets Grid */}
            <div className="space-y-1.5">
              <label className="text-2xs font-serif italic text-white/60 block">Choose Rating Preset</label>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto border border-white/5 p-2 rounded-lg bg-[#16161a]">
                {APPLIANCE_PRESETS.filter((p: any) => !p.regions || p.regions.includes(region)).map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => handleApplyPreset(p.name)}
                    className="text-2xs font-medium text-gray-300 hover:text-white bg-[#1c1c21] hover:bg-white/5 border border-white/5 py-1 px-2 rounded-md transition-all active:scale-95 cursor-pointer"
                  >
                    {p.name} ({p.watts}W)
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-2xs font-serif italic text-white/60 block">Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-[#16161a] border border-white/10 rounded-lg py-1.5 px-3 text-white text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                  placeholder="e.g. Electric Dryer"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-2xs font-serif italic text-white/60 block">Power (Watts)</label>
                  <input
                    type="number"
                    min="1"
                    max="15000"
                    required
                    value={newWatts}
                    onChange={(e) => setNewWatts(Number(e.target.value) || 100)}
                    className="w-full bg-[#16161a] border border-white/10 rounded-lg py-1.5 px-3 text-white text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-2xs font-serif italic text-white/60 block">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    required
                    value={newQuantity}
                    onChange={(e) => setNewQuantity(Number(e.target.value) || 1)}
                    className="w-full bg-[#16161a] border border-white/10 rounded-lg py-1.5 px-3 text-white text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-2xs font-serif italic text-white/60 block">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as Appliance["category"])}
                  className="w-full bg-[#16161a] border border-white/10 rounded-lg py-1.5 px-2 text-white text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                >
                  {categories.filter(c => c !== "All").map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-2xs font-serif italic text-white/60 block">Daily Run (hrs/day)</label>
                <input
                  type="number"
                  min="0.1"
                  max="24"
                  step="0.5"
                  required
                  value={newHours}
                  onChange={(e) => setNewHours(Number(e.target.value) || 1)}
                  className="w-full bg-[#16161a] border border-white/10 rounded-lg py-1.5 px-3 text-white text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                />
              </div>

              <div className="space-y-1 flex flex-col justify-end">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-300 cursor-pointer py-2">
                  <input
                    type="checkbox"
                    checked={newEnergyStar}
                    onChange={(e) => setNewEnergyStar(e.target.checked)}
                    className="rounded-md border-white/10 text-emerald-500 focus:ring-emerald-500 bg-[#16161a] h-4 w-4"
                  />
                  <span className="font-serif italic">Energy Star 🌱</span>
                </label>
              </div>
            </div>

            {rates.type === "tou" && (
              <div className="bg-[#16161a] border border-white/5 rounded-lg p-3 space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-serif italic text-white flex items-center gap-1.5">
                    <Sliders size={12} className="text-rose-400" /> Peak Hour Allocation
                  </span>
                  <span className="text-xs font-mono font-bold text-white">{newPeakPercent}% Peak</span>
                </div>
                <p className="text-4xs text-gray-500 leading-tight">
                  What percentage of this appliance's usage happens during expensive peak hours ({rates.peakStart} - {rates.peakEnd})?
                </p>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={newPeakPercent}
                  onChange={(e) => setNewPeakPercent(Number(e.target.value))}
                  className="w-full accent-rose-500 cursor-pointer bg-white/5 h-1.5 rounded-full"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-4 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.2)] transition-colors text-sm"
            >
              Confirm & Add to Inventory
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Filter and Search Box */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-2.5 text-gray-500" />
          <input
            type="text"
            placeholder="Search appliance..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-[#1c1c21] border border-white/5 rounded-lg text-white text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
          />
        </div>

        <div className="flex gap-1 overflow-x-auto pb-1 max-w-full no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`text-2xs font-semibold px-3 py-1.5 rounded-full transition-all shrink-0 border ${
                selectedCategory === cat
                  ? "bg-white/10 text-white border-white/10"
                  : "bg-white/5 text-gray-400 border-white/5 hover:bg-white/10"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Appliances List Table/Cards */}
      <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1 no-scrollbar">
        {filteredAppliances.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-white/5 rounded-2xl bg-[#1c1c21]">
            <BatteryCharging size={24} className="mx-auto text-gray-600 mb-2" />
            <p className="text-xs font-serif italic text-gray-400">No appliances found matching filters</p>
            <p className="text-4xs text-gray-500">Click "Add Appliance" to expand your energy footprint inventory.</p>
          </div>
        ) : (
          filteredAppliances.map((app) => {
            const dailyKwh = calculateDailyKWh(app);
            const monthlyCost = calculateMonthlyCost(app, rates);
            const percentage = totalMonthlySpend > 0 ? (monthlyCost / totalMonthlySpend) * 100 : 0;
            const hoursWarning = app.category === "Laundry" && app.hoursPerDay > 3;

            return (
              <div
                key={app.id}
                className="group border border-white/5 rounded-2xl p-5 bg-[#1c1c21] hover:border-white/10 hover:shadow-[0_4px_20px_rgba(0,0,0,0.2)] transition-all relative flex flex-col gap-3"
              >
                {/* Header Information */}
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-serif italic text-white text-base">{app.name}</span>
                      {app.energyStar && (
                        <span className="text-3xs font-semibold text-emerald-400 bg-emerald-950/40 border border-emerald-500/20 py-0.5 px-1.5 rounded-md flex items-center gap-0.5">
                          <Sparkles size={8} /> Energy Star
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2 text-2xs text-gray-400">
                      <span className="bg-white/5 px-2 py-0.5 rounded-sm text-gray-300 font-medium">{app.category}</span>
                      <span>•</span>
                      <span>{app.watts} Watts</span>
                      <span>•</span>
                      <span>Qty: {app.quantity}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <p className="text-base font-mono font-bold text-white">{regionConfig.currencySymbol}{monthlyCost.toFixed(2)}</p>
                      <p className="text-4xs text-gray-500 block uppercase font-semibold tracking-wider">Projected / Mo</p>
                    </div>
                    <button
                      onClick={() => onDeleteAppliance(app.id)}
                      className="text-gray-400 hover:text-rose-400 hover:bg-rose-500/10 p-1.5 rounded-lg border border-transparent hover:border-rose-500/10 transition-all opacity-100 sm:opacity-0 group-hover:opacity-100"
                      title="Delete Appliance"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* SLIDERS SECTION */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-white/5 pt-3">
                  {/* Hours Per Day Slider */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-2xs">
                      <span className="font-serif italic text-gray-300">Daily Run Time:</span>
                      <span className="font-mono font-bold text-white">{app.hoursPerDay} hrs/day</span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="24"
                      step="0.5"
                      value={app.hoursPerDay}
                      onChange={(e) => onUpdateAppliance({ ...app, hoursPerDay: Number(e.target.value) })}
                      className="w-full accent-emerald-500 cursor-pointer h-1 bg-white/5 rounded-full appearance-none"
                    />
                    <div className="flex justify-between text-4xs text-gray-500 font-mono">
                      <span>0.1h</span>
                      <span>12h</span>
                      <span>24h</span>
                    </div>
                  </div>

                  {/* TOU Slider (Only when TOU rate structure is active) */}
                  {rates.type === "tou" ? (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-2xs">
                        <span className="font-serif italic text-gray-300 flex items-center gap-0.5">
                          <Sliders size={10} className="text-rose-400" /> Peak Hour Share:
                        </span>
                        <span className="font-mono font-bold text-rose-400 bg-rose-950/40 border border-rose-500/20 py-0.5 px-1.5 rounded-md">
                          {app.peakUsagePercent ?? 40}% Peak
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={app.peakUsagePercent ?? 40}
                        onChange={(e) => onUpdateAppliance({ ...app, peakUsagePercent: Number(e.target.value) })}
                        className="w-full accent-rose-500 cursor-pointer h-1 bg-white/5 rounded-full appearance-none"
                      />
                      <div className="flex justify-between text-4xs text-gray-500 font-mono">
                        <span>0% Off-Peak</span>
                        <span>50% Split</span>
                        <span>100% Peak</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 bg-[#16161a] border border-white/5 p-2.5 rounded-lg text-3xs text-gray-400">
                      <Info size={14} className="text-gray-500 shrink-0" />
                      <span>
                        Switching your Rate Structure to <strong>Time-of-Use Plan</strong> in Rate Settings unlocks peak-shifting planning calculations for this appliance.
                      </span>
                    </div>
                  )}
                </div>

                {/* warnings and footprint share */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-4xs text-gray-500 font-mono">
                    <span>Consumption: {(dailyKwh * 30.4).toFixed(1)} kWh/mo</span>
                    <span>Inventory share: {percentage.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${percentage}%` }}
                      className={`h-full rounded-full ${
                        percentage > 30 ? "bg-rose-500" : percentage > 12 ? "bg-amber-500" : "bg-emerald-500"
                      }`}
                    />
                  </div>
                </div>

                {hoursWarning && (
                  <div className="flex items-center gap-1.5 bg-[#16161a] border border-amber-500/20 text-3xs text-amber-400 p-2.5 rounded-lg">
                    <ShieldAlert size={12} className="text-amber-500 shrink-0" />
                    <span>Run time exceeds optimal usage standards for high-drain thermal cycles. Shorter dryer cycles save substantial energy!</span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
