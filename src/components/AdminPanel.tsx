import React, { useState, useEffect } from "react";
import { User, Post, Business, Payment, Report, Community } from "../types";
import { 
  ShieldAlert, Users, Radio, ShoppingBag, Flag, Landmark, 
  Search, ShieldCheck, Check, X, Ban, Trash2, ArrowUpDown, Key, Lock, Unlock, 
  Sparkles, Loader2, RefreshCw, BarChart2, Star, Eye
} from "lucide-react";

interface AdminPanelProps {
  user: User;
  refreshFlag: number;
}

export default function AdminPanel({ user, refreshFlag }: AdminPanelProps) {
  // Stats
  const [stats, setStats] = useState({
    users: 0,
    onlineUsers: 0,
    posts: 0,
    businesses: 0,
    reports: 0,
    revenue: 0,
    communities: 0
  });

  // Data Collections
  const [usersList, setUsersList] = useState<User[]>([]);
  const [postsList, setPostsList] = useState<Post[]>([]);
  const [businessesList, setBusinessesList] = useState<Business[]>([]);
  const [reportsList, setReportsList] = useState<Report[]>([]);
  const [communitiesList, setCommunitiesList] = useState<Community[]>([]);

  // Filtering / Search
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("all");
  const [adminTab, setAdminTab] = useState<"stats" | "users" | "businesses" | "reports" | "communities">("stats");

  // AI safety scan states
  const [aiLoading, setAiLoading] = useState<string | null>(null); // holds postId during scan
  const [aiResult, setAiResult] = useState<any | null>(null);

  const fetchAdminData = async () => {
    try {
      // Fetch stats
      const statsRes = await fetch("/api/admin/stats");
      const statsData = await statsRes.json();
      if (statsRes.ok) setStats(statsData.stats);

      // Fetch users
      const usersRes = await fetch("/api/admin/users");
      const usersData = await usersRes.json();
      if (usersRes.ok) setUsersList(usersData.users);

      // Fetch posts
      const postsRes = await fetch("/api/posts");
      const postsData = await postsRes.json();
      if (postsRes.ok) setPostsList(postsData.posts);

      // Fetch businesses
      const bizRes = await fetch("/api/admin/businesses");
      const bizData = await bizRes.json();
      if (bizRes.ok) setBusinessesList(bizData.businesses);

      // Fetch reports
      const reportsRes = await fetch("/api/admin/reports");
      const reportsData = await reportsRes.json();
      if (reportsRes.ok) setReportsList(reportsData.reports);

      // Fetch communities
      const commRes = await fetch("/api/communities");
      const commData = await commRes.json();
      if (commRes.ok) setCommunitiesList(commData.communities);

    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [adminTab, refreshFlag]);

  // User moderation actions
  const handleUserAction = async (targetEmail: string, action: string) => {
    try {
      const res = await fetch("/api/admin/users/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetEmail, action })
      });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Business verification actions
  const handleVerifyBusiness = async (businessId: string, status: "approved" | "rejected" | "suspended") => {
    try {
      const res = await fetch("/api/admin/businesses/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessId, status })
      });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Resolve Abuse Report
  const handleResolveReport = async (reportId: string) => {
    try {
      const res = await fetch("/api/admin/reports/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId })
      });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Community lock toggle
  const handleCommunityLockToggle = async (communityId: string, currentLockStatus: boolean) => {
    try {
      const res = await fetch("/api/admin/communities/lock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ communityId, lock: !currentLockStatus })
      });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Gemini AI content moderation assistant call
  const triggerAISafetyScan = async (postId: string, textToScan: string) => {
    setAiLoading(postId);
    setAiResult(null);

    try {
      const res = await fetch("/api/admin/ai-moderate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ textToScan, itemType: "post", itemId: postId })
      });
      const data = await res.json();
      if (res.ok) {
        setAiResult({
          postId,
          mode: data.mode,
          analysis: data.analysis
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(null);
    }
  };

  // Filtered users list
  const filteredUsers = usersList.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase()) || u.school.toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = userRoleFilter === "all" || u.role === userRoleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="flex-1 bg-slate-50 min-h-screen p-6">
      
      {/* Admin header area */}
      <header className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <ShieldAlert className="w-5.5 h-5.5 text-indigo-600 shrink-0" />
            <span>Moderator Dashboard</span>
          </h1>
          <p className="text-xs text-slate-500">Manage Ghanaian campus portals, listings, approvals, and AI safety checks</p>
        </div>

        <button 
          onClick={fetchAdminData}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg text-xs font-semibold"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Data</span>
        </button>
      </header>

      {/* ADMIN STATS CARDS GRID */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-8">
        {[
          { label: "Total Users", val: stats.users, icon: Users, color: "text-indigo-600 bg-indigo-50" },
          { label: "Online Now", val: stats.onlineUsers, icon: Radio, color: "text-emerald-600 bg-emerald-50" },
          { label: "All Posts", val: stats.posts, icon: ShieldAlert, color: "text-sky-600 bg-sky-50" },
          { label: "Merchants", val: stats.businesses, icon: ShoppingBag, color: "text-amber-600 bg-amber-50" },
          { label: "Abuse Tickets", val: stats.reports, icon: Flag, color: "text-rose-600 bg-rose-50" },
          { label: "Total Revenue", val: `GH₵${stats.revenue}`, icon: Landmark, color: "text-purple-600 bg-purple-50" },
          { label: "Communities", val: stats.communities, icon: Landmark, color: "text-indigo-600 bg-indigo-50" }
        ].map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{c.label}</span>
                <span className={`p-1.5 rounded ${c.color}`}><Icon className="w-3.5 h-3.5" /></span>
              </div>
              <p className="text-lg font-extrabold text-slate-900 mt-1">{c.val}</p>
            </div>
          );
        })}
      </div>

      {/* MAIN ADMIN CONTROL BOARD PANEL */}
      <div className="bg-white rounded-2xl border border-slate-150 shadow-sm overflow-hidden flex flex-col md:flex-row min-h-[500px]">
        {/* Control Board sidebar menu */}
        <div className="w-full md:w-56 shrink-0 border-r border-slate-100 p-4 bg-slate-50/50 space-y-1">
          {[
            { id: "stats", label: "Overview & AI Scan", icon: BarChart2 },
            { id: "users", label: "Manage Student Users", icon: Users },
            { id: "businesses", label: "Merchant Approvals", icon: ShoppingBag },
            { id: "reports", label: "Abuse Reports Desk", icon: Flag },
            { id: "communities", label: "Boards lock/unlock", icon: ShieldAlert }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setAdminTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition duration-150 text-left ${
                  adminTab === item.id 
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10" 
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content body based on active tab */}
        <div className="flex-1 p-6 overflow-x-auto">
          
          {/* TAB: STATS & AI ASSISTANT MODERATION SCAN */}
          {adminTab === "stats" && (
            <div className="space-y-6">
              <h2 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-2">Overview & Gemini AI Safety Assistant</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* SVG Bento Chart simulation representing metric graphs */}
                <div className="bg-slate-50 border border-slate-150 p-5 rounded-xl space-y-4">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Student Activity Clusters (GHC / Day)</h3>
                  {/* Custom crafted SVG graph */}
                  <div className="h-44 w-full flex items-end gap-3 justify-between pt-6 border-b border-slate-200 px-2">
                    {[120, 180, 240, 190, 310, 420, 380, 480, 520, 600].map((height, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                        <div 
                          className="w-full bg-indigo-500 rounded-t transition-all duration-300"
                          style={{ height: `${(height / 600) * 100}%` }}
                        />
                        <span className="text-[8px] font-bold text-slate-400">Day {i+1}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-[10px] text-slate-400 text-center">
                    Graph displaying automated daily MoMo subscription revenues inside Ghanaian university cohorts.
                  </p>
                </div>

                {/* Gemini Safety Assistant Module */}
                <div className="border border-slate-150 rounded-xl p-5 bg-indigo-950 text-white space-y-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
                    <h3 className="text-xs font-bold uppercase tracking-widest text-indigo-200">Gemini AI Moderation Assistant</h3>
                  </div>

                  <p className="text-xs text-indigo-100 leading-relaxed">
                    Trigger real-time safety scanning on any posted campus content to check for harassment, scams, explicit keywords, or bullying patterns.
                  </p>

                  {/* AI Results displaying */}
                  {aiResult ? (
                    <div className="bg-indigo-900/50 border border-indigo-800 p-4 rounded-lg text-xs space-y-2">
                      <div className="flex items-center justify-between text-indigo-300 border-b border-indigo-800/60 pb-1.5 mb-1.5">
                        <span className="font-bold">Scan Result ({aiResult.mode})</span>
                        <span className={`px-1.5 py-0.2 rounded font-bold uppercase ${aiResult.analysis.isSafe ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"}`}>
                          {aiResult.analysis.isSafe ? "CLEAN / SAFE" : "FLAGGED / UNSAFE"}
                        </span>
                      </div>
                      <p className="text-indigo-100">{aiResult.analysis.summaryFeedback}</p>
                      
                      <div className="grid grid-cols-2 gap-2 text-[10px] text-indigo-200 pt-1.5 font-mono">
                        <div>Harassment: {(aiResult.analysis.safetyScores.harassment * 100).toFixed(0)}%</div>
                        <div>Financial Scam: {(aiResult.analysis.safetyScores.scam * 100).toFixed(0)}%</div>
                        <div>Explicit: {(aiResult.analysis.safetyScores.explicit * 100).toFixed(0)}%</div>
                        <div>Bullying: {(aiResult.analysis.safetyScores.bullying * 100).toFixed(0)}%</div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-indigo-300 italic py-6 text-center border border-dashed border-indigo-800 rounded-lg">
                      No safety scan triggered. Click "Run safety check" on any post listed in other modules or below to evaluate language patterns.
                    </div>
                  )}
                </div>
              </div>

              {/* Feed lists for quick moderation scanning */}
              <div className="space-y-4 pt-4">
                <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Campus Posts Registry ({postsList.length} items)</h3>
                <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl bg-white overflow-hidden shadow-sm">
                  {postsList.slice(0, 4).map((p) => (
                    <div key={p.id} className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs">
                      <div className="space-y-1 max-w-xl">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-800">{p.userName}</span>
                          <span className="bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-medium">{p.community}</span>
                        </div>
                        <p className="text-slate-600 italic line-clamp-2">{p.caption}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => triggerAISafetyScan(p.id, p.caption)}
                          disabled={aiLoading === p.id}
                          className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded flex items-center gap-1"
                        >
                          {aiLoading === p.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                          <span>Run safety check</span>
                        </button>
                        <button
                          onClick={() => handleUserAction(p.userEmail, "delete")}
                          className="p-1.5 hover:bg-rose-50 text-rose-500 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: MANAGE USERS */}
          {adminTab === "users" && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-3">
                <h2 className="font-bold text-slate-800 text-sm">Campus Student Directory</h2>
                
                {/* Search & filters */}
                <div className="flex gap-2">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2" />
                    <input
                      type="text"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Search students, schools..."
                      className="pl-8 pr-3 py-1 bg-slate-50 border border-slate-200 rounded text-xs focus:outline-none"
                    />
                  </div>
                  <select
                    value={userRoleFilter}
                    onChange={(e) => setUserRoleFilter(e.target.value)}
                    className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs"
                  >
                    <option value="all">All Roles</option>
                    <option value="student">Student Only</option>
                    <option value="business">Merchant Business</option>
                  </select>
                </div>
              </div>

              {/* Grid or Table list */}
              <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden bg-white">
                {filteredUsers.map((u) => (
                  <div key={u.id} className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs">
                    <div className="flex items-center gap-3">
                      <img src={u.avatar} alt={u.name} className="w-10 h-10 rounded-full bg-slate-100 shrink-0" />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-slate-800 text-sm">{u.name}</span>
                          {u.isPremium && <span className="bg-amber-100 text-amber-800 text-[9px] px-1.5 rounded-full font-bold">PREM</span>}
                          <span className="bg-slate-100 text-slate-600 text-[10px] px-1.5 rounded uppercase tracking-wide">{u.role}</span>
                        </div>
                        <p className="text-slate-400 mt-0.5">{u.email} • {u.school} • {u.country}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {u.isBlocked ? (
                        <button
                          onClick={() => handleUserAction(u.email, "unblock")}
                          className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded font-bold text-[10px] uppercase"
                        >
                          Unblock
                        </button>
                      ) : (
                        <button
                          onClick={() => handleUserAction(u.email, "block")}
                          className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded font-bold text-[10px] uppercase flex items-center gap-1"
                        >
                          <Ban className="w-3 h-3" />
                          <span>Block</span>
                        </button>
                      )}

                      {u.isSuspended ? (
                        <button
                          onClick={() => handleUserAction(u.email, "unsuspend")}
                          className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded font-bold text-[10px] uppercase"
                        >
                          Unsuspend
                        </button>
                      ) : (
                        <button
                          onClick={() => handleUserAction(u.email, "suspend")}
                          className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded font-bold text-[10px] uppercase"
                        >
                          Suspend
                        </button>
                      )}

                      <button
                        onClick={() => handleUserAction(u.email, "delete")}
                        className="p-1.5 hover:bg-rose-50 text-rose-500 rounded"
                        title="Delete User"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: MERCHANT APPROVALS */}
          {adminTab === "businesses" && (
            <div className="space-y-4">
              <h2 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-3">Student provisions, gadgets, and school accessories approvals</h2>
              
              <div className="divide-y divide-slate-150 border border-slate-150 rounded-xl overflow-hidden bg-white">
                {businessesList.length === 0 ? (
                  <p className="p-8 text-center text-slate-400 text-xs">No merchants registered currently.</p>
                ) : (
                  businessesList.map((biz) => (
                    <div key={biz.id} className="p-5 space-y-4 text-xs">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-extrabold text-sm text-slate-900">{biz.shopName}</h3>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                              biz.verificationStatus === "approved" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                            }`}>
                              {biz.verificationStatus}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                              biz.paymentStatus === "paid" ? "bg-indigo-50 text-indigo-700" : "bg-rose-50 text-rose-700"
                            }`}>
                              MoMo Fee: {biz.paymentStatus}
                            </span>
                          </div>
                          <p className="text-slate-500 font-semibold italic">{biz.description}</p>
                          <p className="text-[10px] text-slate-400">Owner Email: {biz.ownerEmail}</p>
                        </div>

                        {/* Approvals button groups */}
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleVerifyBusiness(biz.id, "approved")}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded flex items-center gap-1"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Approve Shop</span>
                          </button>
                          <button
                            onClick={() => handleVerifyBusiness(biz.id, "rejected")}
                            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded flex items-center gap-1"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                          <button
                            onClick={() => handleVerifyBusiness(biz.id, "suspended")}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded"
                          >
                            Suspend
                          </button>
                        </div>
                      </div>

                      {/* Display uploaded products for review */}
                      <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-100 space-y-2">
                        <span className="font-bold text-[10px] uppercase tracking-wider text-slate-400">Uploaded products awaiting catalog audit ({biz.products.length} items)</span>
                        {biz.products.length === 0 ? (
                          <p className="text-[11px] text-slate-400 italic">No inventory products uploaded yet.</p>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            {biz.products.map((p) => (
                              <div key={p.id} className="bg-white p-2.5 rounded border border-slate-200 flex items-center gap-2">
                                <img src={p.image} alt="prod preview" className="w-10 h-10 object-cover rounded" />
                                <div className="min-w-0">
                                  <p className="font-semibold text-slate-800 truncate text-[11px]">{p.name}</p>
                                  <p className="text-indigo-600 font-bold text-[10px]">GHC {p.price}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB: ABUSE REPORTS DESK */}
          {adminTab === "reports" && (
            <div className="space-y-4">
              <h2 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-3">Abuse Ticket Center</h2>
              
              <div className="divide-y divide-slate-150 border border-slate-150 rounded-xl overflow-hidden bg-white">
                {reportsList.length === 0 ? (
                  <p className="p-8 text-center text-slate-400 text-xs">No abuse tickets filed currently. Platform is peaceful!</p>
                ) : (
                  reportsList.map((rep) => (
                    <div key={rep.id} className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs">
                      <div className="space-y-1.5 max-w-xl">
                        <div className="flex items-center gap-2">
                          <span className="bg-rose-100 text-rose-800 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                            {rep.reason}
                          </span>
                          <span className={`px-1.5 py-0.2 rounded font-bold uppercase ${
                            rep.status === "resolved" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                          }`}>
                            {rep.status}
                          </span>
                        </div>
                        <p className="text-slate-800 font-medium italic">"{rep.details}"</p>
                        <p className="text-[10px] text-slate-400">Reporter: {rep.reporterEmail} • Reported ID: {rep.reportedItemId} ({rep.reportedItemType})</p>
                      </div>

                      {rep.status === "pending" && (
                        <button
                          onClick={() => handleResolveReport(rep.id)}
                          className="px-3 py-1.5 bg-slate-900 hover:bg-emerald-600 text-white font-bold rounded"
                        >
                          Resolve Ticket
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB: LOCK/UNLOCK COMMUNITIES */}
          {adminTab === "communities" && (
            <div className="space-y-4">
              <h2 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-3">Lock or Unlock Campus Forums</h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {communitiesList.map((comm) => (
                  <div key={comm.id} className="bg-slate-50 border border-slate-150 p-4 rounded-xl flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm text-slate-900 truncate">{comm.name}</h3>
                      <p className="text-[11px] text-slate-500 mt-1 truncate">{comm.description}</p>
                    </div>

                    <button
                      onClick={() => handleCommunityLockToggle(comm.id, !!comm.isLocked)}
                      className={`px-3 py-1.5 rounded font-bold text-xs flex items-center gap-1.5 transition shrink-0 ${
                        comm.isLocked 
                          ? "bg-rose-100 text-rose-700 hover:bg-rose-200" 
                          : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      }`}
                    >
                      {comm.isLocked ? (
                        <>
                          <Lock className="w-3.5 h-3.5 text-rose-600" />
                          <span>Locked</span>
                        </>
                      ) : (
                        <>
                          <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Live Active</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
