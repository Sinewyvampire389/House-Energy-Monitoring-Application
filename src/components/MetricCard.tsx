import React from "react";
import { motion } from "motion/react";

interface MetricCardProps {
  id: string;
  title: string;
  value: string | number;
  subValue?: string;
  icon: React.ReactNode;
  trend?: {
    type: "increase" | "decrease" | "neutral";
    text: string;
  };
  progress?: {
    value: number; // 0 - 100
    colorClass: string;
  };
  alertMessage?: string;
}

export default function MetricCard({
  id,
  title,
  value,
  subValue,
  icon,
  trend,
  progress,
  alertMessage,
}: MetricCardProps) {
  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-[#16161a] rounded-2xl border border-white/5 p-6 hover:border-white/10 transition-all duration-200 flex flex-col justify-between"
    >
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-serif italic text-white/60 tracking-wider">{title}</span>
          <div className="p-2 rounded-lg bg-white/5 text-gray-300 border border-white/5">
            {icon}
          </div>
        </div>
        
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-mono font-bold text-white tracking-tight">{value}</span>
          {subValue && <span className="text-xs text-gray-500 font-medium">{subValue}</span>}
        </div>

        {trend && (
          <div className="flex items-center gap-1.5 mt-2">
            <span
              className={`text-xs font-mono font-semibold px-2 py-0.5 rounded-md ${
                trend.type === "decrease"
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/10"
                  : trend.type === "increase"
                  ? "bg-rose-500/10 text-rose-400 border border-rose-500/10"
                  : "bg-white/5 text-gray-400 border border-white/5"
              }`}
            >
              {trend.type === "decrease" ? "↓" : trend.type === "increase" ? "↑" : "•"} {trend.text}
            </span>
          </div>
        )}
      </div>

      {(progress || alertMessage) && (
        <div className="mt-4 pt-3 border-t border-white/5">
          {progress && (
            <div>
              <div className="flex justify-between text-2xs text-gray-400 mb-1">
                <span className="font-serif italic">Monthly Budget Cap</span>
                <span className="font-mono font-semibold">{Math.round(progress.value)}%</span>
              </div>
              <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(progress.value, 100)}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className={`h-full rounded-full ${
                    progress.colorClass.includes("rose") ? "bg-rose-500" : "bg-emerald-500"
                  }`}
                />
              </div>
            </div>
          )}
          
          {alertMessage && (
            <p className="text-2xs font-medium text-rose-400 bg-rose-500/5 border border-rose-500/10 p-2 rounded-lg">
              ⚠️ {alertMessage}
            </p>
          )}
        </div>
      )}
    </motion.div>
  );
}
