import React, { useState } from "react";
import { User, UserRole } from "../types";
import { Shield, Sparkles, MessageSquare, ShoppingBag, Landmark, Key, Mail, Lock, User as UserIcon, Globe, School, Check, ArrowRight, Loader2 } from "lucide-react";
import { GHANA_UNIVERSITIES } from "../universities";

interface LandingPageProps {
  onLoginSuccess: (user: User) => void;
}

export default function LandingPage({ onLoginSuccess }: LandingPageProps) {
  const [authMode, setAuthMode] = useState<"login" | "register" | "otp" | "forgot" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [school, setSchool] = useState("University of Ghana");
  const [country, setCountry] = useState("Ghana");
  const [role, setRole] = useState<UserRole>("student");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  
  // Simulated OTP storage for easy copy-pasting during review
  const [lastSimulatedOTP, setLastSimulatedOTP] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");

      onLoginSuccess(data.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !school || !country) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, school, country, role })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");

      setLastSimulatedOTP(data.simulatedOTP || "");
      setOtpCode(data.simulatedOTP || ""); // Auto-fill the OTP field for a perfect UX
      setMessage("Verification code sent! Please verify your account.");
      setAuthMode("otp");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode) {
      setError("Please enter the verification code.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: otpCode })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verification failed");

      setMessage("Account verified! You can now login.");
      setAuthMode("login");
      setPassword("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to process forgot password");

      setLastSimulatedOTP(data.simulatedOTP || "");
      setMessage("Password reset code sent. Please enter it below.");
      setAuthMode("reset");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode || !newPassword) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: otpCode, newPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Password reset failed");

      setMessage("Password successfully updated. Please login with your new password.");
      setAuthMode("login");
      setPassword("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col md:flex-row">
      {/* Visual / Marketing Side */}
      <div className="flex-1 bg-gradient-to-tr from-slate-900 via-slate-800 to-indigo-950 text-white p-8 md:p-16 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center font-bold text-lg text-white shadow-lg shadow-indigo-500/20">
              S
            </div>
            <span className="text-xl font-bold tracking-tight">Student Hub & Marketplace</span>
          </div>
          
          <div className="mt-16 md:mt-24 max-w-lg">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
              The Safe Space for <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-sky-300 to-emerald-400">Ghanaian & Intl</span> Students.
            </h1>
            <p className="mt-6 text-slate-300 text-lg leading-relaxed">
              Connect anonymously with students from UG, KNUST, UPSA, UCC, Nursing Colleges, and more. Discuss campus life, buy/sell student essentials, and upgrade securely with Mobile Money.
            </p>
          </div>
        </div>

        {/* Feature grid */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-lg bg-white/10 text-indigo-300">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Anonymous Chats</h3>
              <p className="text-sm text-slate-300">Safe, animal-pseudonym chats. Share contacts only when mutually agreed.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-lg bg-white/10 text-emerald-300">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Marketplace Portal</h3>
              <p className="text-sm text-slate-300">Browse gadgets, school accessories, and provisions. No illegal listings.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-lg bg-white/10 text-sky-300">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Admin Moderation</h3>
              <p className="text-sm text-slate-300">Verified student listings, instant report resolution, and AI content filtering.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-lg bg-white/10 text-amber-300">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Ghanaian Gateways</h3>
              <p className="text-sm text-slate-300">Upgrade with MTN MoMo, Telecel Cash, and AirtelTigo. Secure and instant.</p>
            </div>
          </div>
        </div>

        <div className="mt-12 text-xs text-slate-400 border-t border-white/10 pt-6">
          &copy; 2026 Student Hub Ghana. Empowering safer student networks, anonymous confessions, & secure trading.
        </div>
      </div>

      {/* Auth Panel Side */}
      <div className="w-full md:w-[480px] bg-white p-8 md:p-12 flex flex-col justify-center border-l border-slate-100">
        <div className="w-full max-w-sm mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {authMode === "login" && "Welcome Back"}
              {authMode === "register" && "Create Student Account"}
              {authMode === "otp" && "Account Verification"}
              {authMode === "forgot" && "Forgot Password"}
              {authMode === "reset" && "Reset Password"}
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              {authMode === "login" && "Login to join discussions, browse items, and chat."}
              {authMode === "register" && "Register today using your academic or standard email."}
              {authMode === "otp" && "Enter the 6-digit OTP code sent to verify your identity."}
              {authMode === "forgot" && "Receive an OTP password-reset code."}
              {authMode === "reset" && "Set your secure new account password."}
            </p>
          </div>

          {/* Messages */}
          {error && (
            <div className="mb-6 p-4 bg-rose-50 border-l-4 border-rose-500 rounded-r-lg text-rose-800 text-sm font-medium">
              {error}
            </div>
          )}
          {message && (
            <div className="mb-6 p-4 bg-emerald-50 border-l-4 border-emerald-500 rounded-r-lg text-emerald-800 text-sm font-medium">
              {message}
            </div>
          )}

          {/* Sandbox OTP Helper */}
          {lastSimulatedOTP && (authMode === "otp" || authMode === "reset") && (
            <div className="mb-6 p-4 bg-indigo-50 border border-indigo-200 rounded-xl">
              <span className="text-xs font-semibold text-indigo-800 uppercase tracking-wider block">Ghana sandbox OTP helper</span>
              <div className="mt-2 flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg border border-indigo-100 font-mono text-lg font-bold text-indigo-900">
                <span>{lastSimulatedOTP}</span>
                <span className="text-xs text-slate-400 font-sans font-normal">(Simulated Delivery)</span>
              </div>
            </div>
          )}

          {/* Forms */}
          {authMode === "login" && (
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Email address</label>
                <div className="relative">
                  <Mail className="w-5 h-5 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. kwame@knust.edu.gh"
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Password</label>
                  <button
                    type="button"
                    onClick={() => { setError(""); setMessage(""); setAuthMode("forgot"); }}
                    className="text-xs font-medium text-indigo-600 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-5 h-5 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900 hover:bg-indigo-950 text-white font-medium py-3 rounded-lg shadow-sm flex items-center justify-center gap-2 transition duration-200 disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sign In"}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>

              <div className="text-center text-sm text-slate-500 mt-6 pt-4 border-t border-slate-100">
                New to the community?{" "}
                <button
                  type="button"
                  onClick={() => { setError(""); setMessage(""); setAuthMode("register"); }}
                  className="font-semibold text-indigo-600 hover:underline"
                >
                  Create Account
                </button>
              </div>
            </form>
          )}

          {authMode === "register" && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-1.5">Full Name</label>
                <div className="relative">
                  <UserIcon className="w-5 h-5 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Kwame Appiah"
                    required
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-1.5">Email address</label>
                <div className="relative">
                  <Mail className="w-5 h-5 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="kwame@knust.edu.gh"
                    required
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-1.5">Choose Password</label>
                <div className="relative">
                  <Lock className="w-5 h-5 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-1.5">School</label>
                  <div className="relative">
                    <School className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <select
                      value={school}
                      onChange={(e) => setSchool(e.target.value)}
                      className="w-full pl-9 pr-2 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
                    >
                      <optgroup label="Technical Universities">
                        {GHANA_UNIVERSITIES.filter(u => u.type === 'technical').map(u => (
                          <option key={u.name} value={u.name}>{u.name} ({u.shortName})</option>
                        ))}
                      </optgroup>
                      <optgroup label="Public Universities">
                        {GHANA_UNIVERSITIES.filter(u => u.type === 'public').map(u => (
                          <option key={u.name} value={u.name}>{u.name} ({u.shortName})</option>
                        ))}
                      </optgroup>
                      <optgroup label="Private Universities">
                        {GHANA_UNIVERSITIES.filter(u => u.type === 'private').map(u => (
                          <option key={u.name} value={u.name}>{u.name}</option>
                        ))}
                      </optgroup>
                      <optgroup label="Special Forums">
                        <option value="Nursing School">Nursing School</option>
                        <option value="Computer Science Forum">Computer Science Forum</option>
                        <option value="International Student Hub">International Hub</option>
                      </optgroup>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-1.5">Country</label>
                  <div className="relative">
                    <Globe className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <select
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full pl-9 pr-2 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
                    >
                      <option value="Ghana">Ghana</option>
                      <option value="Nigeria">Nigeria</option>
                      <option value="Kenya">Kenya</option>
                      <option value="Liberia">Liberia</option>
                      <option value="United Kingdom">United Kingdom</option>
                      <option value="United States">United States</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Registering As</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole("student")}
                    className={`py-2 px-3 rounded-lg border text-sm font-medium transition duration-200 ${
                      role === "student" 
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700" 
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    Student Account
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("business")}
                    className={`py-2 px-3 rounded-lg border text-sm font-medium transition duration-200 ${
                      role === "business" 
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700" 
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    Business Owner
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900 hover:bg-indigo-950 text-white font-medium py-2.5 rounded-lg shadow-sm flex items-center justify-center gap-2 transition duration-200 disabled:opacity-50 mt-4"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Verify Identity (OTP)"}
              </button>

              <div className="text-center text-sm text-slate-500 mt-4 pt-2">
                Already registered?{" "}
                <button
                  type="button"
                  onClick={() => { setError(""); setMessage(""); setAuthMode("login"); }}
                  className="font-semibold text-indigo-600 hover:underline"
                >
                  Sign In
                </button>
              </div>
            </form>
          )}

          {authMode === "otp" && (
            <form onSubmit={handleVerifyOTP} className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Enter 6-Digit Code</label>
                <div className="relative">
                  <Key className="w-5 h-5 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="123456"
                    required
                    maxLength={6}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-center font-mono text-xl tracking-widest focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900 hover:bg-indigo-950 text-white font-medium py-3 rounded-lg flex items-center justify-center gap-2 transition duration-200"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Verify Account"}
              </button>

              <div className="text-center text-sm text-slate-500">
                Didn't get the code?{" "}
                <button
                  type="button"
                  onClick={() => { setError(""); setMessage(""); setAuthMode("register"); }}
                  className="font-semibold text-indigo-600 hover:underline"
                >
                  Request New OTP
                </button>
              </div>
            </form>
          )}

          {authMode === "forgot" && (
            <form onSubmit={handleForgotPassword} className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Your Email</label>
                <div className="relative">
                  <Mail className="w-5 h-5 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. kwame@knust.edu.gh"
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900 hover:bg-indigo-950 text-white font-medium py-3 rounded-lg flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Send Reset Code"}
              </button>

              <div className="text-center text-sm text-slate-500">
                Remember your password?{" "}
                <button
                  type="button"
                  onClick={() => { setError(""); setMessage(""); setAuthMode("login"); }}
                  className="font-semibold text-indigo-600 hover:underline"
                >
                  Sign In
                </button>
              </div>
            </form>
          )}

          {authMode === "reset" && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Enter OTP Code</label>
                <input
                  type="text"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="123456"
                  required
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-center font-mono font-bold text-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900 hover:bg-indigo-950 text-white font-medium py-2.5 rounded-lg flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Update Password"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
