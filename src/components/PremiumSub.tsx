import React, { useState, useEffect } from "react";
import { User, Payment } from "../types";
import { Sparkles, Check, Smartphone, Landmark, Loader2, Star, ShieldCheck, Zap, History, FileText } from "lucide-react";

interface PremiumSubProps {
  user: User;
  onPaymentSuccess: (updatedUser: User) => void;
}

export default function PremiumSub({ user, onPaymentSuccess }: PremiumSubProps) {
  const [carrier, setCarrier] = useState<"MTN MoMo" | "Telecel Cash" | "AirtelTigo Money">("MTN MoMo");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [paymentRecords, setPaymentRecords] = useState<Payment[]>([]);

  // Sub levels
  const [selectedTier, setSelectedTier] = useState<"premium" | "business">(user.role === "business" ? "business" : "premium");
  
  // Simulation states
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [ussdPrompt, setUssdPrompt] = useState(false);
  const [successOverlay, setSuccessOverlay] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const fetchPaymentRecords = async () => {
    try {
      const res = await fetch(`/api/payments/records?email=${encodeURIComponent(user.email)}`);
      const data = await res.json();
      if (res.ok) setPaymentRecords(data.payments);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchPaymentRecords();
  }, [user.email]);

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber || phoneNumber.replace(/[^0-9]/g, "").length < 9) {
      setErrorMessage("Please enter a valid 9 or 10-digit Ghanaian mobile money number.");
      return;
    }
    setErrorMessage("");
    setCheckoutLoading(true);

    // Simulate merchant payment gateway handshakes
    setTimeout(() => {
      setCheckoutLoading(false);
      setUssdPrompt(true); // Show USSD verification prompt overlay
    }, 2000);
  };

  const handleUSSDApprove = async () => {
    setUssdPrompt(false);
    setCheckoutLoading(true);

    const price = selectedTier === "premium" ? 50 : 400;

    try {
      const res = await fetch("/api/payments/momo-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email,
          amount: price,
          paymentMethod: carrier,
          subscriptionType: selectedTier,
          phoneNumber: phoneNumber
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setCheckoutLoading(false);
      setSuccessOverlay(true);
      fetchPaymentRecords();
      onPaymentSuccess(data.user);
    } catch (err: any) {
      setCheckoutLoading(false);
      setErrorMessage(err.message || "Mobile money transaction failed.");
    }
  };

  return (
    <div className="flex-1 bg-slate-50 min-h-screen p-6">
      <header className="mb-8">
        <h1 className="text-xl font-bold tracking-tight text-slate-900">Secure Billing & Subscription</h1>
        <p className="text-xs text-slate-500">Upgrade with Ghanaian Mobile Money Gateways (MTN MoMo, Telecel, AirtelTigo)</p>
      </header>

      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-5 gap-8">
        
        {/* LEFT CARD: Billing Packages & selection */}
        <div className="md:col-span-3 space-y-6">
          <div className="bg-white rounded-xl border border-slate-150 p-6 shadow-sm space-y-4">
            <h2 className="font-bold text-sm text-slate-800">Select Campus Subscription Tier</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Premium Student */}
              <button
                type="button"
                onClick={() => setSelectedTier("premium")}
                className={`p-5 rounded-xl border-2 text-left transition duration-200 ${
                  selectedTier === "premium" 
                    ? "border-indigo-600 bg-indigo-50/20" 
                    : "border-slate-100 bg-white hover:bg-slate-50"
                }`}
              >
                <div className="flex justify-between items-center mb-3">
                  <span className="p-2 rounded-lg bg-amber-100 text-amber-700">
                    <Sparkles className="w-4 h-4 fill-amber-700" />
                  </span>
                  <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">ONE-TIME FEE</span>
                </div>
                <h3 className="font-bold text-sm text-slate-900">Premium Student</h3>
                <p className="text-[11px] text-slate-500 mt-1">Unlock priority anonymous status & safety benefits.</p>
                <div className="mt-4">
                  <span className="text-xl font-extrabold text-slate-900">GHC 50</span>
                  <span className="text-xs text-slate-400 font-medium"> / forever</span>
                </div>
              </button>

              {/* Business Merchant */}
              <button
                type="button"
                onClick={() => setSelectedTier("business")}
                className={`p-5 rounded-xl border-2 text-left transition duration-200 ${
                  selectedTier === "business" 
                    ? "border-indigo-600 bg-indigo-50/20" 
                    : "border-slate-100 bg-white hover:bg-slate-50"
                }`}
              >
                <div className="flex justify-between items-center mb-3">
                  <span className="p-2 rounded-lg bg-emerald-100 text-emerald-700">
                    <Zap className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">6 MONTHS</span>
                </div>
                <h3 className="font-bold text-sm text-slate-900">Business Owner</h3>
                <p className="text-[11px] text-slate-500 mt-1">Setup live catalog shop & receive customer messages.</p>
                <div className="mt-4">
                  <span className="text-xl font-extrabold text-slate-900">GHC 400</span>
                  <span className="text-xs text-slate-400 font-medium"> / 6 months</span>
                </div>
              </button>
            </div>

            {/* List of benefits */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Included Perks with {selectedTier.toUpperCase()}</h4>
              <ul className="space-y-2 text-xs text-slate-600">
                {selectedTier === "premium" ? (
                  <>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Unlimited anonymous chats & pseudonyms selection</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Contact Exchange Requests (Mutual agreement approvals)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Priority feed listings & Premium profile status badge</span>
                    </li>
                  </>
                ) : (
                  <>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Full shop profile with descriptions and custom titles</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Add unlimited products under student provisions, gadgets, and accessories</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Receive direct customer queries with quick WhatsApp card triggers</span>
                    </li>
                  </>
                )}
              </ul>
            </div>
          </div>

          {/* MoMo Transactions History */}
          <div className="bg-white rounded-xl border border-slate-150 p-6 shadow-sm space-y-4">
            <h2 className="font-bold text-sm text-slate-800 flex items-center gap-2">
              <History className="w-4.5 h-4.5 text-slate-400" />
              <span>MoMo Transaction History</span>
            </h2>

            {paymentRecords.length === 0 ? (
              <p className="text-xs text-slate-400 bg-slate-50/50 p-4 rounded-lg text-center">
                No subscription records found for this account.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {paymentRecords.map((rec) => (
                  <div key={rec.id} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-slate-800 uppercase tracking-wide">
                        {rec.subscriptionType === "premium" ? "Premium Upgrade" : "Merchant 6-Mo fee"}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5 font-mono">{rec.reference} via {rec.paymentMethod}</p>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-slate-950 block">GHC {rec.amount}</span>
                      <span className="inline-flex text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded mt-1 uppercase">
                        {rec.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT CARD: Gateway Checkout Mobile Money Form */}
        <div className="md:col-span-2">
          <div className="bg-white rounded-xl border border-slate-150 p-6 shadow-sm space-y-5 sticky top-24">
            <div className="text-center pb-3 border-b border-slate-100">
              <Landmark className="w-10 h-10 text-indigo-600 mx-auto mb-2" />
              <h3 className="font-bold text-sm text-slate-800">Secure MoMo Gateway</h3>
              <p className="text-[11px] text-slate-400">Ghanaian Student Billing Center</p>
            </div>

            {errorMessage && (
              <p className="text-xs text-rose-500 font-bold bg-rose-50 p-2.5 rounded border border-rose-100">
                {errorMessage}
              </p>
            )}

            <form onSubmit={handleCheckoutSubmit} className="space-y-4">
              {/* Carrier Selector */}
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Carrier Partner</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "MTN MoMo", label: "MTN MoMo" },
                    { id: "Telecel Cash", label: "Telecel" },
                    { id: "AirtelTigo Money", label: "AirtelTigo" }
                  ].map((carrierOpt) => (
                    <button
                      key={carrierOpt.id}
                      type="button"
                      onClick={() => setCarrier(carrierOpt.id as any)}
                      className={`py-2 px-1 rounded-lg border text-[11px] font-bold transition duration-150 ${
                        carrier === carrierOpt.id 
                          ? "border-amber-500 bg-amber-50 text-amber-800" 
                          : "border-slate-150 bg-slate-50 text-slate-600"
                      }`}
                    >
                      {carrierOpt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* MoMo Number */}
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">MoMo Wallet Number</label>
                <div className="relative">
                  <Smartphone className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/[^0-9]/g, ""))}
                    placeholder="e.g. 0244123456"
                    maxLength={10}
                    required
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono focus:outline-none"
                  />
                </div>
              </div>

              {/* Total Payable */}
              <div className="bg-slate-50 p-4 rounded-lg flex items-center justify-between text-xs border border-slate-100">
                <span className="font-semibold text-slate-500 uppercase tracking-wide">Total Payable:</span>
                <span className="font-mono text-base font-extrabold text-indigo-600">GHC {selectedTier === "premium" ? 50 : 400}</span>
              </div>

              <button
                type="submit"
                disabled={checkoutLoading}
                className="w-full bg-slate-900 hover:bg-indigo-950 text-white font-medium py-3 rounded-lg text-xs tracking-wider uppercase font-bold shadow-md flex items-center justify-center gap-2"
              >
                {checkoutLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Initiate Checkout"}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* USSD OVERLAY PROMPT MODAL SIMULATION */}
      {ussdPrompt && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#1e293b] text-white rounded-xl w-full max-w-xs overflow-hidden border border-slate-700 shadow-2xl p-6 font-mono text-sm space-y-4">
            <div className="text-center pb-2 border-b border-slate-700 text-[11px] text-amber-400 font-bold uppercase tracking-widest flex items-center justify-center gap-1.5">
              <Smartphone className="w-4 h-4" />
              <span>Simulated USSD Push</span>
            </div>
            
            <p className="text-slate-200 text-xs text-center leading-relaxed">
              Confirm payment of <span className="text-amber-300 font-bold">GHC {selectedTier === "premium" ? 50 : 400}</span> to <span className="font-semibold text-white">Student Hub Ghana</span> using your {carrier} wallet?
            </p>

            <div className="space-y-2 pt-2">
              <button
                onClick={handleUSSDApprove}
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded transition duration-150"
              >
                Enter PIN & Confirm
              </button>
              <button
                onClick={() => setUssdPrompt(false)}
                className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-400 font-bold text-xs rounded transition"
              >
                Cancel / Decline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUCCESS OVERLAY */}
      {successOverlay && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl border border-slate-100 p-8 text-center space-y-4 animate-in zoom-in-95">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-100">
              <Check className="w-8 h-8 font-extrabold" />
            </div>

            <div className="space-y-1">
              <h3 className="font-extrabold text-lg text-slate-900">Payment Completed!</h3>
              <p className="text-xs text-slate-500">
                Your transaction has been verified securely. {selectedTier === "premium" ? "Student Premium Activated!" : "Merchant Shop Fee Approved!"}
              </p>
            </div>

            <button
              onClick={() => setSuccessOverlay(false)}
              className="w-full py-2.5 bg-slate-900 hover:bg-indigo-600 text-white font-semibold text-xs tracking-wide rounded-lg uppercase"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
