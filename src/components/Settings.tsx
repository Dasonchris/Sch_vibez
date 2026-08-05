import React, { useState } from "react";
import { User } from "../types";
import { User as UserIcon, Shield, Key, Check, Info, Landmark, AlertCircle } from "lucide-react";
import { GHANA_UNIVERSITIES } from "../universities";

interface SettingsProps {
  user: User;
  onProfileUpdate: (updatedUser: User) => void;
}

export default function Settings({ user, onProfileUpdate }: SettingsProps) {
  const [name, setName] = useState(user.name);
  const [school, setSchool] = useState(user.school);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [idNumber, setIdNumber] = useState("");
  const [idFileUploaded, setIdFileUploaded] = useState(false);

  const [savingProfile, setSavingProfile] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      const res = await fetch("/api/users/profile/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email,
          name,
          school,
          oldPassword: oldPassword || undefined,
          newPassword: newPassword || undefined
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setOldPassword("");
      setNewPassword("");
      setSuccessMsg("Academic profile updated successfully!");
      onProfileUpdate(data.user);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleIDVerification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!idNumber) return;
    setIdFileUploaded(true);
    setSuccessMsg("Student ID verification uploaded. Moderators will review shortly.");
  };

  return (
    <div className="flex-1 bg-slate-50 min-h-screen p-6">
      <header className="mb-8">
        <h1 className="text-xl font-bold tracking-tight text-slate-900">Academic & Profile Settings</h1>
        <p className="text-xs text-slate-500">Configure your campus details, change passwords, and manage verification badges</p>
      </header>

      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* LEFT COMPONENT: PROFILE & PASSWORD EDIT */}
        <div className="md:col-span-2 space-y-6">
          <form onSubmit={handleUpdateProfile} className="bg-white rounded-xl border border-slate-150 p-6 shadow-sm space-y-5">
            <h2 className="font-bold text-sm text-slate-800 flex items-center gap-2">
              <UserIcon className="w-4.5 h-4.5 text-indigo-500" />
              <span>General Profile Details</span>
            </h2>

            {successMsg && (
              <p className="text-xs font-bold text-emerald-700 bg-emerald-50 p-2.5 rounded border border-emerald-100 flex items-center gap-1.5">
                <Check className="w-4 h-4" /> {successMsg}
              </p>
            )}

            {errorMsg && (
              <p className="text-xs font-bold text-rose-700 bg-rose-50 p-2.5 rounded border border-rose-100">
                {errorMsg}
              </p>
            )}

            <div className="space-y-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Full Student Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                  required
                />
              </div>

              {/* School Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Current University Affiliation</label>
                <select
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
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

              {/* Old Password */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Old Password (Only if changing)</label>
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                />
              </div>

              {/* New Password */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full bg-slate-900 hover:bg-indigo-600 text-white font-semibold py-2.5 rounded-lg text-xs tracking-wide uppercase transition duration-150"
            >
              {savingProfile ? "Saving changes..." : "Save Academic Profile"}
            </button>
          </form>
        </div>

        {/* RIGHT COMPONENT: VERIFICATION STATUS & MOCK CARD UPLOAD */}
        <div>
          <div className="bg-white rounded-xl border border-slate-150 p-6 shadow-sm space-y-5">
            <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
              <Shield className="w-4.5 h-4.5 text-indigo-500" />
              <span>Campus Security Badge</span>
            </h3>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-slate-700">Account verified securely</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                By maintaining a valid Student ID, you access secure channels, community boards, and anonymous direct messaging safely.
              </p>
            </div>

            {/* Mock ID Card verification form */}
            <form onSubmit={handleIDVerification} className="space-y-4 pt-3 border-t border-slate-100">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Upload Student ID Card</h4>
              
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Student ID Number</label>
                <input
                  type="text"
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value)}
                  placeholder="e.g. 10984512"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              {idFileUploaded ? (
                <p className="text-xs font-bold text-emerald-600 bg-emerald-50/50 p-2.5 rounded border border-emerald-100 flex items-center gap-1">
                  <Check className="w-4 h-4" /> Card uploaded & pending audit
                </p>
              ) : (
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Attach Student Card Photo</label>
                  <div className="border border-dashed border-slate-250 hover:bg-slate-50 rounded-lg p-4 text-center cursor-pointer transition">
                    <span className="text-xs text-slate-500 block font-semibold">+ Drag or Select PNG/JPG</span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={!idNumber || idFileUploaded}
                className="w-full py-2 bg-slate-950 hover:bg-indigo-600 text-white font-bold text-xs rounded disabled:opacity-40"
              >
                Submit for Audit
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
