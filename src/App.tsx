import React, { useState, useEffect } from "react";
import { User } from "./types";
import LandingPage from "./components/LandingPage";
import Sidebar from "./components/Sidebar";
import HomeFeed from "./components/HomeFeed";
import AnonymousChat from "./components/AnonymousChat";
import Marketplace from "./components/Marketplace";
import PremiumSub from "./components/PremiumSub";
import NotificationsCenter from "./components/NotificationsCenter";
import Settings from "./components/Settings";
import AdminPanel from "./components/AdminPanel";
import { Menu, LogOut, Bell, Sparkles, X, Radio, MessageSquare, ShoppingBag, ShieldAlert, Settings as SettingsIcon } from "lucide-react";

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("student_hub_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [activeTab, setActiveTab] = useState<string>("feed");
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [refreshAdminFlag, setRefreshAdminFlag] = useState<number>(0);

  // Mobile navigation drawer toggle
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const fetchUnreadNotifications = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/notifications?email=${encodeURIComponent(user.email)}`);
      const data = await res.json();
      if (res.ok) {
        const unread = data.notifications.filter((n: any) => !n.read).length;
        setUnreadCount(unread);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user) {
      localStorage.setItem("student_hub_user", JSON.stringify(user));
      fetchUnreadNotifications();

      // Poll unread notification counts in the background
      const interval = setInterval(fetchUnreadNotifications, 6000);
      return () => clearInterval(interval);
    } else {
      localStorage.removeItem("student_hub_user");
    }
  }, [user]);

  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    setActiveTab("feed");
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("student_hub_user");
  };

  // If user is not authenticated, render the Landing / Login Page
  if (!user) {
    return <LandingPage onLoginSuccess={handleLoginSuccess} />;
  }

  // Mobile menu items mapping
  const mobileMenuItems = [
    { id: "feed", label: "Campus Feed", icon: Radio },
    { id: "chat", label: "Anonymous Chat", icon: MessageSquare },
    { id: "marketplace", label: "Marketplace", icon: ShoppingBag },
    { id: "premium", label: "Premium MoMo Sub", icon: Sparkles, accent: true },
    { id: "notifications", label: "Notifications", icon: Bell, badge: unreadCount },
    { id: "settings", label: "Profile Settings", icon: SettingsIcon }
  ];
  if (user.role === "admin") {
    mobileMenuItems.push({ id: "admin", label: "Admin Panel", icon: ShieldAlert });
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 font-sans antialiased text-slate-800">
      
      {/* DESKTOP SIDEBAR */}
      <Sidebar 
        user={user} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onLogout={handleLogout} 
        unreadNotifications={unreadCount}
      />

      {/* MAIN VIEWPORT BODY */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        
        {/* MOBILE RESPONSIVE HEADER BAR */}
        <header className="md:hidden bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between shadow-md shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-indigo-500 flex items-center justify-center font-bold text-xs">
              S
            </div>
            <span className="font-bold tracking-tight text-sm">Student Hub GH</span>
          </div>

          <div className="flex items-center gap-3">
            {unreadCount > 0 && (
              <span className="bg-rose-500 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full">
                {unreadCount}
              </span>
            )}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 text-slate-200 hover:text-white"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </header>

        {/* MOBILE MENU NAV DRAWER OVERLAY */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/90 backdrop-blur-md md:hidden flex flex-col justify-between p-6 animate-in fade-in slide-in-from-top duration-200">
            <div>
              <div className="flex items-center justify-between mb-8">
                <span className="font-bold text-slate-100">Navigation Menu</span>
                <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 text-slate-300">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <nav className="space-y-3">
                {mobileMenuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition ${
                        isActive 
                          ? "bg-indigo-600 text-white" 
                          : item.accent 
                            ? "text-amber-400 hover:bg-slate-800" 
                            : "text-slate-300 hover:bg-slate-800"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-5 h-5 shrink-0" />
                        <span>{item.label}</span>
                      </div>
                      {item.badge !== undefined && item.badge > 0 ? (
                        <span className="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                          {item.badge}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="border-t border-slate-800 pt-6">
              <div className="flex items-center gap-3 mb-4">
                <img src={user.avatar} alt="Avatar" className="w-10 h-10 rounded-full" />
                <div>
                  <span className="font-bold text-slate-100 block text-xs">{user.name}</span>
                  <span className="text-[10px] text-slate-400 lowercase block">{user.email}</span>
                </div>
              </div>
              <button
                onClick={() => {
                  handleLogout();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-lg uppercase"
              >
                Sign Out
              </button>
            </div>
          </div>
        )}

        {/* ACTIVE TABS DISPATCHER */}
        <main className="flex-1 overflow-y-auto">
          {activeTab === "feed" && (
            <HomeFeed 
              user={user} 
              onPostReported={() => setRefreshAdminFlag(prev => prev + 1)} 
            />
          )}

          {activeTab === "chat" && (
            <AnonymousChat user={user} />
          )}

          {activeTab === "marketplace" && (
            <Marketplace 
              user={user} 
              onNavigateToBilling={() => setActiveTab("premium")} 
            />
          )}

          {activeTab === "premium" && (
            <PremiumSub 
              user={user} 
              onPaymentSuccess={(updatedUser) => {
                setUser(updatedUser);
                setRefreshAdminFlag(prev => prev + 1);
              }} 
            />
          )}

          {activeTab === "notifications" && (
            <NotificationsCenter 
              user={user} 
              onNotificationsRead={fetchUnreadNotifications} 
            />
          )}

          {activeTab === "settings" && (
            <Settings 
              user={user} 
              onProfileUpdate={(updatedUser) => setUser(updatedUser)} 
            />
          )}

          {activeTab === "admin" && user.role === "admin" && (
            <AdminPanel 
              user={user} 
              refreshFlag={refreshAdminFlag} 
            />
          )}
        </main>
      </div>
    </div>
  );
}
