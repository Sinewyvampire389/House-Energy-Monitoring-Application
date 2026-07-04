import React, { useState } from "react";
import { EnergyLog, RateStructure, RegionCode, RegionConfig } from "../types";
import { Calendar, Plus, Trash2, TrendingUp, AlertTriangle } from "lucide-react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid, ReferenceLine } from "recharts";

interface EnergyLoggerProps {
  id: string;
  logs: EnergyLog[];
  rates: RateStructure;
  budget: number;
  onAddLog: (log: EnergyLog) => void;
  onDeleteLog: (id: string) => void;
  region: RegionCode;
  regionConfig: RegionConfig;
}

export default function EnergyLogger({
  id,
  logs,
  rates,
  budget,
  onAddLog,
  onDeleteLog,
  region,
  regionConfig,
}: EnergyLoggerProps) {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [kwh, setKwh] = useState(25);
  const [notes, setNotes] = useState("");

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (kwh <= 0) return;

    onAddLog({
      id: `log-${Date.now()}`,
      date,
      kwh,
      notes: notes.trim() || undefined,
    });

    setNotes("");
    setKwh(25);
  };

  // Compute daily target limit in kWh
  // Target daily budget in dollars = budget / 30.4
  // Target daily budget in kWh = Target daily budget in dollars / (effective rate in dollars)
  const getEffectiveKWhRateDollars = () => {
    if (rates.type === "flat") {
      return rates.flatRate / 100;
    } else {
      // Approximate off-peak/peak blend for default daily budget
      const blendedRate = (rates.peakRate * 0.3 + rates.offPeakRate * 0.7) / 100;
      return blendedRate;
    }
  };

  const dailyBudgetKWhLimit = (budget / 30.4) / getEffectiveKWhRateDollars();

  // Format logs for Recharts sorted chronologically
  const chartData = [...logs]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map((log) => ({
      date: log.date.slice(5), // Short date (MM-DD)
      Consumption: log.kwh,
      Limit: Number(dailyBudgetKWhLimit.toFixed(1)),
    }));

  const averageConsumption = logs.length > 0 
    ? logs.reduce((acc, log) => acc + log.kwh, 0) / logs.length 
    : 0;

  const totalMonthlyProjectedSpendFromLogs = averageConsumption * 30.4 * getEffectiveKWhRateDollars();
  const overBudgetPercent = budget > 0 ? (totalMonthlyProjectedSpendFromLogs / budget) * 100 : 0;

  return (
    <div id={id} className="bg-[#16161a] rounded-2xl border border-white/5 p-6 flex flex-col gap-6">
      <div className="flex justify-between items-center border-b border-white/5 pb-4">
        <div>
          <h2 className="text-lg font-serif italic text-white tracking-tight">Meter Logging & Consumption Trends</h2>
          <p className="text-xs text-gray-500">Log actual meter readings or smart meter files to view budget trends.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Log Input Form */}
        <form onSubmit={handleAddSubmit} className="lg:col-span-1 border border-white/5 p-4 rounded-xl bg-[#1c1c21] space-y-4">
          <div className="flex items-center gap-1.5 border-b border-white/5 pb-2 mb-2">
            <Calendar size={14} className="text-emerald-400" />
            <span className="text-xs font-serif italic text-white">Log Meter Reading</span>
          </div>

          <div className="space-y-1">
            <label className="text-2xs font-serif italic text-white/60 block">Date</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-[#16161a] border border-white/10 rounded-lg py-1.5 px-3 text-white text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
            />
          </div>

          <div className="space-y-1">
            <label className="text-2xs font-serif italic text-white/60 block">Power Used (kWh)</label>
            <input
              type="number"
              min="0.1"
              max="500"
              step="0.1"
              required
              value={kwh}
              onChange={(e) => setKwh(Number(e.target.value) || 10)}
              className="w-full bg-[#16161a] border border-white/10 rounded-lg py-1.5 px-3 text-white text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
              placeholder="e.g. 24.5"
            />
          </div>

          <div className="space-y-1">
            <label className="text-2xs font-serif italic text-white/60 block">Activity / Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-[#16161a] border border-white/10 rounded-lg py-1.5 px-3 text-white text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/50 min-h-16"
              placeholder="e.g. laundry washed off-peak, AC off"
            />
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-4 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.2)] transition-colors text-xs"
          >
            <Plus size={14} /> Submit Meter Log
          </button>
        </form>

        {/* Charts & Visualization */}
        <div className="lg:col-span-2 space-y-4">
          {/* Top Alerts */}
          {logs.length > 0 && averageConsumption > dailyBudgetKWhLimit && (
            <div className="flex items-center gap-2.5 bg-[#1c1c21] border border-rose-500/20 p-3.5 rounded-xl text-xs text-rose-400">
              <AlertTriangle size={16} className="text-rose-400 shrink-0" />
              <div>
                <span className="font-serif italic font-bold">Usage Over Target:</span> Your average daily consumption ({averageConsumption.toFixed(1)} kWh) is currently exceeding your budget limit of {dailyBudgetKWhLimit.toFixed(1)} kWh/day. This will drive a projected {regionConfig.currencySymbol}{totalMonthlyProjectedSpendFromLogs.toFixed(0)} bill ({overBudgetPercent.toFixed(0)}% of target).
              </div>
            </div>
          )}

          {logs.length > 0 && averageConsumption <= dailyBudgetKWhLimit && (
            <div className="flex items-center gap-2.5 bg-[#1c1c21] border border-emerald-500/20 p-3.5 rounded-xl text-xs text-emerald-400">
              <TrendingUp size={16} className="text-emerald-400 shrink-0" />
              <div>
                <span className="font-serif italic font-bold">Eco-Budget Secured:</span> Great job! Your average daily consumption ({averageConsumption.toFixed(1)} kWh) is under the target limit of {dailyBudgetKWhLimit.toFixed(1)} kWh/day. You are on track to save!
              </div>
            </div>
          )}

          {/* Recharts Chart */}
          <div className="border border-white/5 rounded-2xl p-4 bg-[#16161a] shadow-3xs">
            <span className="text-2xs font-serif italic text-white/60 block mb-4">Daily Consumption vs Target Limit (kWh)</span>
            {chartData.length === 0 ? (
              <div className="h-60 flex flex-col items-center justify-center text-gray-500">
                <TrendingUp size={36} className="text-gray-600 mb-2" />
                <span className="text-xs font-semibold text-gray-400">Add meter logs to render trend graph</span>
              </div>
            ) : (
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="date" stroke="#6b7280" fontSize={10} tickLine={false} />
                    <YAxis stroke="#6b7280" fontSize={10} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: "#16161a", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px", color: "#fff", fontSize: "11px" }} />
                    <Legend wrapperStyle={{ fontSize: "11px" }} />
                    <Line
                      type="monotone"
                      dataKey="Consumption"
                      stroke="#10b981"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                    <ReferenceLine
                      y={dailyBudgetKWhLimit}
                      stroke="#f43f5e"
                      strokeDasharray="4 4"
                      label={{ value: "Budget Cap", fill: "#f43f5e", fontSize: 9, position: "insideTopRight" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Log History */}
      <div className="border-t border-white/5 pt-4">
        <span className="text-xs font-serif italic text-white block mb-3">Recent Reading Entries</span>
        <div className="overflow-x-auto rounded-xl border border-white/5 bg-[#1c1c21]">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#16161a] text-gray-400 font-serif italic border-b border-white/5">
                <th className="p-3">Reading Date</th>
                <th className="p-3">Power Consumed (kWh)</th>
                <th className="p-3">Daily Cost Estimate</th>
                <th className="p-3">Activity Notes / Context</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-gray-500 font-medium">No meter readings logged yet.</td>
                </tr>
              ) : (
                [...logs]
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .map((log) => (
                    <tr key={log.id} className="hover:bg-white/5">
                      <td className="p-3 font-mono font-semibold text-white">{log.date}</td>
                      <td className="p-3">
                        <span className="bg-emerald-950/40 text-emerald-400 font-mono font-extrabold px-2.5 py-1 rounded-md text-xs border border-emerald-500/20">
                          {log.kwh} kWh
                        </span>
                      </td>
                      <td className="p-3 text-gray-300 font-mono font-medium">
                        {regionConfig.currencySymbol}{(log.kwh * getEffectiveKWhRateDollars()).toFixed(2)}
                      </td>
                      <td className="p-3 text-gray-400 font-normal">{log.notes || "—"}</td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => onDeleteLog(log.id)}
                          className="text-gray-500 hover:text-rose-400 hover:bg-rose-500/10 p-1 rounded-md border border-transparent hover:border-rose-500/10 transition-colors"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
