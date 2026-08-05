import React, { useState, useEffect } from "react";
import { User, Notification } from "../types";
import { Bell, Check, Trash2, ShieldAlert, Sparkles, AlertCircle, RefreshCw } from "lucide-react";

interface NotificationsCenterProps {
  user: User;
  onNotificationsRead: () => void;
}

export default function NotificationsCenter({ user, onNotificationsRead }: NotificationsCenterProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const fetchNotifications = async () => {
    try {
      const res = await fetch(`/api/notifications?email=${encodeURIComponent(user.email)}`);
      const data = await res.json();
      if (res.ok) {
        setNotifications(data.notifications);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [user.email]);

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      const res = await fetch("/api/notifications/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationId })
      });
      if (res.ok) {
        fetchNotifications();
        onNotificationsRead(); // Trigger sidebar state update
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearAll = async () => {
    try {
      const res = await fetch("/api/notifications/clear", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user.email })
      });
      if (res.ok) {
        fetchNotifications();
        onNotificationsRead();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex-1 bg-slate-50 min-h-screen p-6">
      <header className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Your Activity Notifications</h1>
          <p className="text-xs text-slate-500">Realtime notifications of feed interactions and secure exchanges</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchNotifications}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          
          {notifications.length > 0 && (
            <button
              onClick={handleClearAll}
              className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear All</span>
            </button>
          )}
        </div>
      </header>

      <div className="max-w-2xl mx-auto space-y-4">
        {notifications.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-xl border border-slate-100 shadow-sm">
            <Bell className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-bold text-slate-800 text-base">All caught up!</h3>
            <p className="text-xs text-slate-500 mt-1">New comments or contact exchange requests will display instantly.</p>
          </div>
        ) : (
          <div className="bg-white border border-slate-150 rounded-xl overflow-hidden shadow-sm divide-y divide-slate-50">
            {notifications.map((notif) => (
              <div 
                key={notif.id} 
                className={`p-4 flex items-start justify-between gap-4 transition ${
                  notif.read ? "bg-white" : "bg-indigo-50/25 border-l-4 border-indigo-500"
                }`}
              >
                <div className="flex gap-3">
                  <span className="p-2 rounded-lg bg-indigo-50 text-indigo-600 mt-1">
                    <Bell className="w-4 h-4" />
                  </span>
                  
                  <div className="space-y-1">
                    <p className="text-xs text-slate-800 leading-relaxed font-semibold">
                      {notif.message}
                    </p>
                    <span className="block text-[10px] text-slate-400 font-mono">
                      {new Date(notif.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                {!notif.read && (
                  <button
                    onClick={() => handleMarkAsRead(notif.id)}
                    className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-indigo-600 rounded"
                    title="Mark as read"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
