import React from "react";
import { User } from "../types";
import { 
  MessageSquare, ShoppingBag, Radio, Sparkles, 
  Bell, Settings, ShieldAlert, LogOut, User as UserIcon, Menu
} from "lucide-react";

interface SidebarProps {
  user: User;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  unreadNotifications: number;
}

export default function Sidebar({ user, activeTab, setActiveTab, onLogout, unreadNotifications }: SidebarProps) {
  const menuItems = [
    { id: "feed", label: "Campus Feed", icon: Radio },
    { id: "chat", label: "Anonymous Chat", icon: MessageSquare },
    { id: "marketplace", label: "Marketplace", icon: ShoppingBag },
    { id: "premium", label: "Premium & Shop Fee", icon: Sparkles, accent: true },
    { id: "notifications", label: "Notifications", icon: Bell, badge: unreadNotifications },
    { id: "settings", label: "Profile Settings", icon: Settings }
  ];

  // If user is admin, add Admin panel option
  if (user.role === "admin") {
    menuItems.push({ id: "admin", label: "Admin Dashboard", icon: ShieldAlert, badge: 0 });
  }

  return (
    <aside className="w-64 bg-slate-900 text-white flex flex-col justify-between border-r border-slate-800 shrink-0 h-screen sticky top-0 hidden md:flex">
      {/* Upper Area */}
      <div className="p-6">
        {/* App Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center font-bold text-sm text-white">
            S
          </div>
          <span className="font-bold tracking-tight text-slate-100">Student Hub Ghana</span>
        </div>

        {/* Navigation List */}
        <nav className="space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition duration-200 ${
                  isActive 
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10" 
                    : item.accent 
                      ? "text-amber-400 hover:bg-slate-800" 
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4.5 h-4.5 ${isActive ? "text-white" : item.accent ? "text-amber-400" : "text-slate-400"}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 ? (
                  <span className="bg-rose-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Footer Profile */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-center gap-3 mb-4">
          <img 
            src={user.avatar} 
            alt={user.name} 
            className="w-10 h-10 rounded-full border-2 border-indigo-500/20 bg-slate-800"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-semibold truncate text-slate-200">{user.name}</p>
              {user.isPremium && (
                <span className="bg-amber-400/20 text-amber-400 text-[10px] px-1.5 py-0.2 rounded-full border border-amber-400/10 font-bold uppercase tracking-wider">
                  Prem
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 truncate lowercase">{user.email}</p>
          </div>
        </div>

        {/* Logout Action */}
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-rose-400 hover:bg-rose-950/20 hover:text-rose-300 rounded-lg text-xs font-medium transition duration-200"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
