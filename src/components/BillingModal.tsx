import { useState } from "react";
import { motion } from "motion/react";
import { 
  X, 
  CreditCard, 
  Calendar, 
  Receipt, 
  Trash2, 
  AlertTriangle, 
  CheckCircle, 
  Sparkles,
  Crown
} from "lucide-react";

interface BillingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCancelSubscription: () => void;
}

export default function BillingModal({ isOpen, onClose, onCancelSubscription }: BillingModalProps) {
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [isCancelled, setIsCancelled] = useState(false);

  if (!isOpen) return null;

  const handleCancel = () => {
    onCancelSubscription();
    setIsCancelled(true);
    setShowCancelConfirm(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dark Overlay */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-[#070709]/80 backdrop-blur-sm"
      />

      {/* Modal Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="relative bg-[#111115] border border-white/5 rounded-2xl w-full max-w-md p-6 overflow-hidden shadow-2xl flex flex-col space-y-6"
      >
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* Title */}
        <div className="flex items-center gap-2">
          <span className="bg-amber-500/10 text-amber-400 p-1.5 rounded-lg border border-amber-500/10">
            <Crown size={16} />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-white">Subscription & Billing</h3>
            <p className="text-4xs text-gray-500 uppercase font-mono mt-0.5">Manage your Lumina Pro account</p>
          </div>
        </div>

        {/* Info Card */}
        {isCancelled ? (
          <div className="bg-[#1a1315] border border-rose-500/20 rounded-xl p-4 text-center space-y-2">
            <AlertTriangle className="mx-auto text-rose-400" size={24} />
            <h4 className="text-xs font-semibold text-rose-400">Subscription Cancelled</h4>
            <p className="text-4xs text-gray-400 leading-normal">
              You will continue to have Lumina Pro access until the end of your current billing period. Afterwards, your account will revert to the Free tier.
            </p>
          </div>
        ) : (
          <div className="bg-[#16161a] border border-white/5 rounded-xl p-4 space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-4xs text-gray-500 uppercase font-bold tracking-wider">Active Plan</p>
                <p className="text-sm font-bold text-white mt-0.5 flex items-center gap-1.5">
                  Lumina Pro Annual <span className="bg-emerald-500/20 text-emerald-400 text-5xs px-1.5 py-0.5 rounded font-mono uppercase font-bold tracking-wider">Active</span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-4xs text-gray-500 uppercase font-bold tracking-wider">Price</p>
                <p className="text-sm font-bold text-white mt-0.5 font-mono">$39.99/year</p>
              </div>
            </div>

            <div className="border-t border-white/5 pt-3 space-y-2.5">
              <div className="flex items-center gap-2.5 text-xs">
                <CreditCard size={14} className="text-gray-400" />
                <span className="text-gray-300">Mastercard ending in 4242</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs">
                <Calendar size={14} className="text-gray-400" />
                <span className="text-gray-300">Next renewal: July 4, 2027</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs">
                <Receipt size={14} className="text-gray-400" />
                <span className="text-gray-300">Standard annual invoicing enabled</span>
              </div>
            </div>
          </div>
        )}

        {/* Invoicing Logs */}
        <div className="space-y-2">
          <p className="text-4xs text-gray-500 uppercase font-bold tracking-wider block">Invoicing History</p>
          <div className="bg-[#16161a] border border-white/5 rounded-xl divide-y divide-white/5">
            <div className="p-3 flex justify-between items-center text-xs">
              <span className="text-gray-400">July 4, 2026 (Today)</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-white">$39.99</span>
                <span className="text-5xs bg-emerald-500/10 text-emerald-400 px-1 py-0.5 rounded border border-emerald-500/10 uppercase">Paid</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer / Cancellation Trigger */}
        {!isCancelled && (
          <div className="pt-2">
            {showCancelConfirm ? (
              <div className="bg-rose-950/20 border border-rose-500/20 rounded-xl p-4 space-y-3">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle size={16} className="text-rose-400 mt-0.5 shrink-0" />
                  <div>
                    <h5 className="text-xs font-semibold text-rose-400">Are you sure?</h5>
                    <p className="text-4xs text-gray-400 leading-normal mt-0.5">
                      You'll lose access to unlimited appliances (reverting to 5 appliances limit), property profiles, and automated smart AI energy audits at the end of the billing cycle.
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <button
                    onClick={() => setShowCancelConfirm(false)}
                    className="py-1 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-2xs text-white cursor-pointer"
                  >
                    Keep Subscription
                  </button>
                  <button
                    onClick={handleCancel}
                    className="py-1 px-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-2xs text-white font-semibold cursor-pointer"
                  >
                    Confirm Cancellation
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowCancelConfirm(true)}
                className="w-full py-2 px-4 rounded-xl border border-rose-500/20 text-rose-400 hover:bg-rose-500/5 hover:border-rose-500/30 text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Trash2 size={13} /> Cancel Subscription
              </button>
            )}
          </div>
        )}

        <button
          onClick={onClose}
          className="w-full py-2.5 px-4 rounded-full bg-white/5 hover:bg-white/10 text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          Close Panel
        </button>
      </motion.div>
    </div>
  );
}
