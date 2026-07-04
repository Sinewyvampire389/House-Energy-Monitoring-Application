import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, 
  Check, 
  Sparkles, 
  Lock, 
  Zap, 
  Building2, 
  Download, 
  CreditCard, 
  Crown, 
  ShieldCheck, 
  Loader2 
} from "lucide-react";

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgradeSuccess: () => void;
}

export default function UpgradeModal({ isOpen, onClose, onUpgradeSuccess }: UpgradeModalProps) {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("annual");
  const [step, setStep] = useState<"pricing" | "checkout" | "success">("pricing");
  
  // Checkout Form States
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [name, setName] = useState("");
  const [zip, setZip] = useState("");
  
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");

  const pricing = {
    monthly: { price: 4.99, text: "/month", period: "month" },
    annual: { price: 3.33, text: "/month, billed $39.99 annually", period: "year" }
  };

  // Reset states when modal is opened/closed
  useEffect(() => {
    if (isOpen) {
      setStep("pricing");
      setCardNumber("");
      setExpiry("");
      setCvc("");
      setName("");
      setZip("");
      setFormErrors({});
      setLoading(false);
    }
  }, [isOpen]);

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    const matches = value.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || "";
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length > 0) {
      setCardNumber(parts.join(" "));
    } else {
      setCardNumber(value);
    }
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/[^0-9]/g, "");
    if (value.length > 2) {
      value = `${value.substring(0, 2)}/${value.substring(2, 4)}`;
    }
    setExpiry(value);
  };

  const handleCvcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, "");
    setCvc(value.substring(0, 4));
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (cardNumber.replace(/\s/g, "").length < 16) {
      errors.cardNumber = "Invalid card number (must be 16 digits).";
    }
    const expiryParts = expiry.split("/");
    if (expiryParts.length !== 2 || expiryParts[0].length < 2 || expiryParts[1].length < 2) {
      errors.expiry = "Invalid expiration date (MM/YY).";
    } else {
      const month = Number(expiryParts[0]);
      if (month < 1 || month > 12) {
        errors.expiry = "Invalid month.";
      }
    }
    if (cvc.length < 3) {
      errors.cvc = "Invalid CVC (3-4 digits).";
    }
    if (!name.trim()) {
      errors.name = "Cardholder name is required.";
    }
    if (zip.length < 5) {
      errors.zip = "Invalid ZIP/Postal code.";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const startCheckoutSimulation = async () => {
    if (!validateForm()) return;
    setLoading(true);
    
    const loadingSteps = [
      "Securing communication gateway...",
      "Encrypting billing credentials...",
      "Authorizing with credit card network...",
      "Provisioning Lumina Energy Pro license...",
      "Finalizing dynamic subscription details..."
    ];

    for (let i = 0; i < loadingSteps.length; i++) {
      setLoadingMessage(loadingSteps[i]);
      await new Promise((resolve) => setTimeout(resolve, 800));
    }

    setLoading(false);
    setStep("success");
    onUpgradeSuccess();
  };

  if (!isOpen) return null;

  const features = [
    {
      icon: <Zap className="text-emerald-400" size={16} />,
      title: "Unlimited Appliance Inventory",
      desc: "Add unlimited appliances to monitor. Track the exact cost impact of heating, cooling, EVs, and entertainment setups simultaneously without free limits."
    },
    {
      icon: <Sparkles className="text-amber-400" size={16} />,
      title: "Advanced Gemini AI Energy Auditor",
      desc: "Receive unlimited cost-saving advice, peak-usage shifting strategies, and custom home ROI action plans via generative AI models."
    },
    {
      icon: <Building2 className="text-indigo-400" size={16} />,
      title: "Multi-Property Profiles",
      desc: "Configure different profiles for your Primary Residence, Summer Cabin, Rental units, or Business Workspace with independent rates."
    },
    {
      icon: <Download className="text-sky-400" size={16} />,
      title: "Formatted CSV & PDF Export",
      desc: "Instantly download beautifully formatted billing spreadsheets and summaries to back up and cross-verify actual utility provider bills."
    },
    {
      icon: <Lock className="text-pink-400" size={16} />,
      title: "Granular Time-of-Use Rate Customization",
      desc: "Build highly custom Peak and Off-Peak times to perfectly mirror your regional power provider's complex tariff plans."
    }
  ];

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
        className="relative bg-[#111115] border border-white/5 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col md:flex-row"
      >
        {/* Left Side: Value Proposition */}
        <div className="md:w-1/2 bg-[#0c0c10] border-r border-white/5 p-6 md:p-8 flex flex-col justify-between overflow-y-auto no-scrollbar">
          <div className="space-y-6">
            <div className="flex items-center gap-2.5">
              <span className="bg-emerald-500/10 text-emerald-400 p-1.5 rounded-lg border border-emerald-500/10">
                <Crown size={18} />
              </span>
              <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest">
                Lumina Energy Pro
              </span>
            </div>

            <div>
              <h3 className="text-xl md:text-2xl font-serif italic text-white tracking-tight leading-tight">
                Empower your savings with comprehensive insight
              </h3>
              <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                Unlock the complete cost-reduction toolkit. From full multi-property tracking to Gemini-driven optimization plans, Pro gives you complete control over your bills.
              </p>
            </div>

            <div className="space-y-4 pt-2">
              {features.map((feat, idx) => (
                <div key={idx} className="flex gap-3">
                  <div className="mt-0.5 shrink-0 bg-white/5 p-1 rounded-md border border-white/5 h-6 w-6 flex items-center justify-center">
                    {feat.icon}
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-white">{feat.title}</h4>
                    <p className="text-4xs text-gray-500 leading-normal mt-0.5">{feat.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-2xs text-gray-400">
              <ShieldCheck size={14} className="text-emerald-500" />
              <span>30-Day Money-Back Guarantee</span>
            </div>
            <span className="text-4xs text-gray-600 uppercase font-mono">Secure checkout</span>
          </div>
        </div>

        {/* Right Side: Pricing / Checkout Step Form */}
        <div className="md:w-1/2 p-6 md:p-8 flex flex-col justify-between overflow-y-auto no-scrollbar relative min-h-[400px]">
          {/* Close button */}
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>

          <AnimatePresence mode="wait">
            {/* Step 1: Pricing Selector */}
            {step === "pricing" && (
              <motion.div
                key="pricing"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col justify-between h-full space-y-6"
              >
                <div>
                  <h4 className="text-sm font-semibold text-white">Select a subscription plan</h4>
                  <p className="text-xs text-gray-500 mt-1">Upgrade now to lift limits immediately.</p>

                  {/* Toggle Billing Cycle */}
                  <div className="flex bg-[#16161a] p-1 rounded-xl border border-white/5 mt-5">
                    <button
                      onClick={() => setBillingCycle("monthly")}
                      className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition-all ${
                        billingCycle === "monthly"
                          ? "bg-white/10 text-white border border-white/5"
                          : "text-gray-400 hover:text-white"
                      }`}
                    >
                      Monthly
                    </button>
                    <button
                      onClick={() => setBillingCycle("annual")}
                      className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                        billingCycle === "annual"
                          ? "bg-white/10 text-white border border-white/5"
                          : "text-gray-400 hover:text-white"
                      }`}
                    >
                      Annual <span className="bg-emerald-500/20 text-emerald-400 text-5xs px-1.5 py-0.5 rounded font-mono uppercase font-bold tracking-wider">Save 33%</span>
                    </button>
                  </div>

                  {/* Pricing Cards */}
                  <div className="space-y-3 mt-4">
                    <div 
                      onClick={() => setBillingCycle("monthly")}
                      className={`p-4 rounded-xl border transition-all cursor-pointer flex justify-between items-center ${
                        billingCycle === "monthly" 
                          ? "bg-emerald-500/5 border-emerald-500/30" 
                          : "bg-white/20 border-white/5 hover:border-white/10"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          billingCycle === "monthly" ? "border-emerald-500" : "border-gray-600"
                        }`}>
                          {billingCycle === "monthly" && <div className="w-2 h-2 bg-emerald-500 rounded-full" />}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-white">Monthly Subscription</p>
                          <p className="text-4xs text-gray-500 mt-0.5">Pay as you go, cancel anytime.</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-mono font-bold text-white">$4.99</p>
                        <p className="text-5xs text-gray-500 uppercase">/ month</p>
                      </div>
                    </div>

                    <div 
                      onClick={() => setBillingCycle("annual")}
                      className={`p-4 rounded-xl border transition-all cursor-pointer flex justify-between items-center ${
                        billingCycle === "annual" 
                          ? "bg-emerald-500/5 border-emerald-500/30" 
                          : "bg-white/20 border-white/5 hover:border-white/10"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          billingCycle === "annual" ? "border-emerald-500" : "border-gray-600"
                        }`}>
                          {billingCycle === "annual" && <div className="w-2 h-2 bg-emerald-500 rounded-full" />}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-white flex items-center gap-1.5">
                            Annual Plan <span className="text-4xs text-emerald-400 bg-emerald-950/40 px-1.5 py-0.5 rounded">Best Deal</span>
                          </p>
                          <p className="text-4xs text-gray-500 mt-0.5">Billed as $39.99/year. Equivalent to $3.33/mo.</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-mono font-bold text-white">$3.33</p>
                        <p className="text-5xs text-gray-400 uppercase">/ month equivalent</p>
                      </div>
                    </div>
                  </div>

                  {/* Trust factors */}
                  <div className="bg-[#16161a] border border-white/5 rounded-xl p-3 space-y-1.5 mt-5 text-4xs text-gray-500 leading-relaxed">
                    <p className="text-white/80 font-medium">Auto-Renewal & Support:</p>
                    <p>Your subscription will automatically renew at the same price. You can toggle auto-renewal or cancel completely at any time directly through the Billing button.</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5 flex gap-3">
                  <button
                    onClick={onClose}
                    className="flex-1 py-2.5 px-4 rounded-full border border-white/10 text-xs text-white hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    Maybe Later
                  </button>
                  <button
                    onClick={() => setStep("checkout")}
                    className="flex-1 py-2.5 px-4 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    Proceed to Payment <Check size={14} />
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 2: Checkout Form */}
            {step === "checkout" && (
              <motion.div
                key="checkout"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col justify-between h-full space-y-6"
              >
                <div>
                  <h4 className="text-sm font-semibold text-white">Payment Details</h4>
                  <p className="text-xs text-gray-500 mt-1">
                    Paying <span className="font-semibold text-white font-mono">${billingCycle === "annual" ? "39.99" : "4.99"}</span> for {billingCycle === "annual" ? "Lumina Pro Annual" : "Lumina Pro Monthly"}.
                  </p>

                  {/* Form fields */}
                  <div className="space-y-3.5 mt-5">
                    <div>
                      <label className="text-4xs text-gray-400 uppercase font-bold tracking-wider block mb-1">
                        Cardholder Name
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe"
                        disabled={loading}
                        className="w-full bg-[#16161a] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 disabled:opacity-50"
                      />
                      {formErrors.name && (
                        <p className="text-4xs text-rose-500 mt-1">{formErrors.name}</p>
                      )}
                    </div>

                    <div>
                      <label className="text-4xs text-gray-400 uppercase font-bold tracking-wider block mb-1">
                        Card Number
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={handleCardNumberChange}
                          placeholder="4242 4242 4242 4242"
                          maxLength={19}
                          disabled={loading}
                          className="w-full bg-[#16161a] border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 disabled:opacity-50"
                        />
                        <CreditCard size={14} className="text-gray-500 absolute left-3 top-3" />
                      </div>
                      {formErrors.cardNumber && (
                        <p className="text-4xs text-rose-500 mt-1">{formErrors.cardNumber}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div className="col-span-1">
                        <label className="text-4xs text-gray-400 uppercase font-bold tracking-wider block mb-1">
                          Expiry
                        </label>
                        <input
                          type="text"
                          value={expiry}
                          onChange={handleExpiryChange}
                          placeholder="MM/YY"
                          maxLength={5}
                          disabled={loading}
                          className="w-full bg-[#16161a] border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 disabled:opacity-50 text-center"
                        />
                        {formErrors.expiry && (
                          <p className="text-4xs text-rose-500 mt-1">{formErrors.expiry}</p>
                        )}
                      </div>

                      <div className="col-span-1">
                        <label className="text-4xs text-gray-400 uppercase font-bold tracking-wider block mb-1">
                          CVC
                        </label>
                        <input
                          type="password"
                          value={cvc}
                          onChange={handleCvcChange}
                          placeholder="•••"
                          maxLength={4}
                          disabled={loading}
                          className="w-full bg-[#16161a] border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 disabled:opacity-50 text-center"
                        />
                        {formErrors.cvc && (
                          <p className="text-4xs text-rose-500 mt-1">{formErrors.cvc}</p>
                        )}
                      </div>

                      <div className="col-span-1">
                        <label className="text-4xs text-gray-400 uppercase font-bold tracking-wider block mb-1">
                          Postal Code
                        </label>
                        <input
                          type="text"
                          value={zip}
                          onChange={(e) => setZip(e.target.value.replace(/[^0-9]/g, ""))}
                          placeholder="90210"
                          maxLength={6}
                          disabled={loading}
                          className="w-full bg-[#16161a] border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 disabled:opacity-50 text-center"
                        />
                        {formErrors.zip && (
                          <p className="text-4xs text-rose-500 mt-1">{formErrors.zip}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Loading / Status state */}
                  {loading && (
                    <div className="mt-4 bg-[#16161a] rounded-xl p-3 border border-emerald-500/10 flex items-center gap-3">
                      <Loader2 size={16} className="text-emerald-400 animate-spin shrink-0" />
                      <span className="text-4xs text-gray-400 animate-pulse font-mono">{loadingMessage}</span>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-white/5 flex gap-3">
                  <button
                    onClick={() => setStep("pricing")}
                    disabled={loading}
                    className="flex-1 py-2.5 px-4 rounded-full border border-white/10 text-xs text-white hover:bg-white/5 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    Back
                  </button>
                  <button
                    onClick={startCheckoutSimulation}
                    disabled={loading}
                    className="flex-1 py-2.5 px-4 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-lg transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none"
                  >
                    {loading ? (
                      <>Processing...</>
                    ) : (
                      <>Pay ${billingCycle === "annual" ? "39.99" : "4.99"} & Upgrade</>
                    )}
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Success Burst */}
            {step === "success" && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex flex-col items-center justify-center text-center h-full space-y-6 py-8"
              >
                {/* CSS/Tailwind-based Particles / Confetti Ring */}
                <div className="relative">
                  <div className="w-16 h-16 bg-emerald-500/10 rounded-full border-2 border-emerald-500/30 flex items-center justify-center">
                    <Crown size={28} className="text-emerald-400 animate-bounce" />
                  </div>
                  {/* Subtle radiating shockwaves */}
                  <div className="absolute inset-0 rounded-full border border-emerald-500/40 animate-ping opacity-25" />
                  <div className="absolute -top-1 -right-1 text-yellow-400 animate-pulse">
                    <Sparkles size={14} />
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-serif italic text-white">Welcome to Lumina Pro!</h3>
                  <p className="text-xs text-gray-400 max-w-sm mx-auto leading-relaxed">
                    Your account has been upgraded successfully. You have unlocked unlimited appliance logging, multi-property configurations, advanced generative AI energy audits, and data exports!
                  </p>
                </div>

                {/* Subscribed Plan Indicator */}
                <div className="bg-[#16161a] border border-white/5 p-3 rounded-xl w-full max-w-xs text-center space-y-1">
                  <span className="text-5xs text-gray-500 uppercase tracking-wider block">Status: Active Subscription</span>
                  <span className="text-xs font-semibold text-white">Lumina Pro {billingCycle === "annual" ? "Annual" : "Monthly"}</span>
                  <span className="text-5xs text-emerald-400 block mt-0.5">Renews automatically in {billingCycle === "annual" ? "1 Year" : "1 Month"}</span>
                </div>

                <button
                  onClick={onClose}
                  className="w-full max-w-xs py-2.5 px-4 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-lg transition-colors cursor-pointer"
                >
                  Start Tracking as Pro
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
