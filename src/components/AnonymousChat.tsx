import React, { useState, useEffect, useRef } from "react";
import { User, ChatMessage, ContactExchange } from "../types";
import { MessageSquare, ShieldCheck, UserCheck, Send, Sparkles, UserX, AlertCircle, RefreshCw, Star, Info, Check, CornerDownRight } from "lucide-react";

interface AnonymousChatProps {
  user: User;
}

export default function AnonymousChat({ user }: AnonymousChatProps) {
  const [threads, setThreads] = useState<any[]>([]);
  const [activePartner, setActivePartner] = useState<string | null>(null);
  const [activePartnerName, setActivePartnerName] = useState("");
  const [activePartnerAvatar, setActivePartnerAvatar] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMsg, setInputMsg] = useState("");
  const [pollingInterval, setPollingInterval] = useState<any>(null);

  // Pseudonym state
  const [anonymousName, setAnonymousName] = useState("Anonymous Lion");
  const animalPresets = ["Anonymous Lion", "Anonymous Eagle", "Anonymous Leopard", "Anonymous Elephant", "Anonymous Gazelle", "Anonymous Hawk", "Anonymous Student"];

  // New Chat states
  const [showStartChatModal, setShowStartChatModal] = useState(false);
  const [otherStudents, setOtherStudents] = useState<User[]>([]);
  const [selectedRecipient, setSelectedRecipient] = useState("");

  // Contact Exchange states
  const [exchangeRequest, setExchangeRequest] = useState<ContactExchange | null>(null);
  const [myContactInfo, setMyContactInfo] = useState("");
  const [exchangeError, setExchangeError] = useState("");
  const [exchangeSuccess, setExchangeSuccess] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchThreads = async () => {
    try {
      const res = await fetch(`/api/chats/threads?email=${encodeURIComponent(user.email)}`);
      const data = await res.json();
      if (res.ok) {
        setThreads(data.threads);
        
        // Auto select first thread if nothing active
        if (data.threads.length > 0 && !activePartner) {
          const first = data.threads[0];
          selectThread(first.partnerEmail, first.partnerName, first.partnerAvatar);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMessages = async (partnerEmail: string) => {
    try {
      const res = await fetch(`/api/chats/messages?sender=${encodeURIComponent(user.email)}&receiver=${encodeURIComponent(partnerEmail)}`);
      const data = await res.json();
      if (res.ok) {
        setMessages(data.messages);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchExchangeStatus = async (partnerEmail: string) => {
    try {
      const res = await fetch(`/api/contact-exchange/status?userA=${encodeURIComponent(user.email)}&userB=${encodeURIComponent(partnerEmail)}`);
      const data = await res.json();
      if (res.ok) {
        setExchangeRequest(data.request || null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchOtherStudents = async () => {
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (res.ok) {
        // Filter out current user, admins, and already active threads
        const filtered = data.users.filter((u: User) => {
          if (u.email.toLowerCase() === user.email.toLowerCase()) return false;
          if (u.role === "admin") return false;
          return !threads.some(t => t.partnerEmail.toLowerCase() === u.email.toLowerCase());
        });
        setOtherStudents(filtered);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const selectThread = (email: string, name: string, avatar: string) => {
    setActivePartner(email);
    setActivePartnerName(name);
    setActivePartnerAvatar(avatar);
    fetchMessages(email);
    fetchExchangeStatus(email);
    setExchangeError("");
    setExchangeSuccess("");
  };

  useEffect(() => {
    fetchThreads();
    fetchOtherStudents();
  }, [user.email]);

  // Periodic Polling to simulate socket/realtime DMs
  useEffect(() => {
    const interval = setInterval(() => {
      fetchThreads();
      if (activePartner) {
        fetchMessages(activePartner);
        fetchExchangeStatus(activePartner);
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [activePartner]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePartner || !inputMsg.trim()) return;

    try {
      const res = await fetch("/api/chats/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderEmail: user.email,
          receiverEmail: activePartner,
          message: inputMsg,
          anonymous: true, // Force student anonymous chat
          anonymousName: anonymousName
        })
      });
      if (res.ok) {
        setInputMsg("");
        fetchMessages(activePartner);
        fetchThreads();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleStartConversation = async () => {
    if (!selectedRecipient) return;
    try {
      const res = await fetch("/api/chats/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderEmail: user.email,
          receiverEmail: selectedRecipient,
          message: `Hello! I started an anonymous chat with you. Let's study or trade safely.`,
          anonymous: true,
          anonymousName: anonymousName
        })
      });
      if (res.ok) {
        setSelectedRecipient("");
        setShowStartChatModal(false);
        fetchThreads();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Contact Exchange Actions
  const handleSendExchangeRequest = async () => {
    if (!activePartner || !myContactInfo.trim()) {
      setExchangeError("Please provide your phone or social handle card details.");
      return;
    }
    setExchangeError("");
    setExchangeSuccess("");

    try {
      const res = await fetch("/api/contact-exchange/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderEmail: user.email,
          receiverEmail: activePartner,
          myContactInfo: myContactInfo
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setExchangeSuccess("Contact exchange request submitted. Waiting for mutual approval.");
      setMyContactInfo("");
      fetchExchangeStatus(activePartner);
    } catch (err: any) {
      setExchangeError(err.message || "Failed to submit request.");
    }
  };

  const handleRespondExchange = async (status: "accepted" | "declined") => {
    if (!exchangeRequest || !activePartner) return;
    if (status === "accepted" && !myContactInfo.trim()) {
      setExchangeError("Please fill in your contact card details to accept mutual exchange.");
      return;
    }
    setExchangeError("");
    setExchangeSuccess("");

    try {
      const res = await fetch("/api/contact-exchange/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId: exchangeRequest.id,
          status,
          myContactInfo: status === "accepted" ? myContactInfo : undefined
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setExchangeSuccess(`You have successfully ${status} the contact exchange request.`);
      setMyContactInfo("");
      fetchExchangeStatus(activePartner);
    } catch (err: any) {
      setExchangeError(err.message || "Failed to process exchange response.");
    }
  };

  return (
    <div className="flex-1 bg-slate-50 flex flex-col md:flex-row h-screen overflow-hidden">
      
      {/* LEFT AREA: Chats list thread */}
      <div className="w-full md:w-80 bg-white border-r border-slate-100 flex flex-col shrink-0 h-full">
        {/* Header pseudonym choosing */}
        <div className="p-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-amber-500 fill-amber-400" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Set Anonymous Profile</span>
          </div>
          
          <div className="flex items-center gap-2">
            <select
              value={anonymousName}
              onChange={(e) => setAnonymousName(e.target.value)}
              className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none"
            >
              {animalPresets.map((animal) => (
                <option key={animal} value={animal}>{animal}</option>
              ))}
            </select>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">
            This name will hide your real identity when sending messages.
          </p>
        </div>

        <div className="p-4 flex items-center justify-between border-b border-slate-100">
          <h2 className="font-bold text-sm text-slate-800">Active Anonymous Chats</h2>
          <button
            onClick={() => { fetchOtherStudents(); setShowStartChatModal(true); }}
            className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition"
          >
            Start New
          </button>
        </div>

        {/* List of threads */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
          {threads.length === 0 ? (
            <div className="p-8 text-center text-slate-400">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-xs font-semibold">No active chats</p>
              <p className="text-[10px] mt-1">Start an anonymous connection with campus students.</p>
            </div>
          ) : (
            threads.map((thr) => {
              const isActive = activePartner === thr.partnerEmail;
              return (
                <button
                  key={thr.partnerEmail}
                  onClick={() => selectThread(thr.partnerEmail, thr.partnerName, thr.partnerAvatar)}
                  className={`w-full text-left p-4 flex gap-3 transition duration-150 ${
                    isActive ? "bg-slate-50 border-l-4 border-indigo-500" : "hover:bg-slate-50"
                  }`}
                >
                  <img src={thr.partnerAvatar} alt="Partner" className="w-10 h-10 rounded-full bg-slate-100 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-xs text-slate-900 truncate">{thr.partnerName}</span>
                      <span className="text-[9px] text-slate-400">{new Date(thr.lastMessage.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-1">{thr.lastMessage.message}</p>
                  </div>
                  {thr.unreadCount > 0 && (
                    <span className="bg-indigo-600 text-white text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center shrink-0 self-center">
                      {thr.unreadCount}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* RIGHT AREA: Messaging panel */}
      {activePartner ? (
        <div className="flex-1 flex flex-col h-full bg-slate-50 justify-between">
          {/* Active Header */}
          <div className="bg-white px-6 py-4 border-b border-slate-100 flex items-center justify-between shadow-sm shrink-0">
            <div className="flex items-center gap-3">
              <img src={activePartnerAvatar} alt="Partner" className="w-10 h-10 rounded-full bg-slate-100 border border-slate-100" />
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-sm text-slate-900">{activePartnerName}</h3>
                  {activePartnerName.includes("Premium") && (
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
                  )}
                </div>
                <p className="text-[10px] text-slate-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>Verified Student ID Connection (Identity Hidden)</span>
                </p>
              </div>
            </div>
            
            <button 
              onClick={() => { fetchMessages(activePartner); fetchExchangeStatus(activePartner); }} 
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
              title="Refresh messages"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {/* Contact Exchange Widget Area */}
          <div className="bg-indigo-900 text-white px-6 py-4 border-b border-indigo-950 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shrink-0">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-indigo-300 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-200">Mutual Contact Exchange Card</h4>
                <p className="text-[11px] text-indigo-100">
                  To prevent harassment, campus contacts are hidden. Both users must agree before phone cards are shared.
                </p>

                {/* Exchange State Outputs */}
                {exchangeRequest ? (
                  <div className="mt-2 text-xs bg-indigo-950/40 p-2.5 rounded-lg border border-indigo-800 space-y-1 max-w-lg">
                    <p className="font-semibold text-amber-300 flex items-center gap-1.5">
                      Status: <span className="uppercase tracking-wider">{exchangeRequest.status}</span>
                    </p>
                    {exchangeRequest.status === "pending" && (
                      <>
                        {exchangeRequest.senderEmail.toLowerCase() === user.email.toLowerCase() ? (
                          <p className="text-indigo-200">You requested card exchange. Awaiting partner approval.</p>
                        ) : (
                          <div className="space-y-2 mt-2">
                            <p className="text-indigo-200">The partner has requested exchange! Enter your phone/social details to approve:</p>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={myContactInfo}
                                onChange={(e) => setMyContactInfo(e.target.value)}
                                placeholder="e.g. WhatsApp: +233 24 555 1234"
                                className="flex-1 px-2.5 py-1.5 bg-indigo-900 border border-indigo-700 rounded text-xs text-white"
                              />
                              <button
                                onClick={() => handleRespondExchange("accepted")}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded font-bold text-xs"
                              >
                                Accept
                              </button>
                              <button
                                onClick={() => handleRespondExchange("declined")}
                                className="bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded font-bold text-xs"
                              >
                                Decline
                              </button>
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {exchangeRequest.status === "accepted" && (
                      <div className="space-y-1.5 text-white">
                        <p className="text-emerald-400 font-bold flex items-center gap-1">
                          <Check className="w-4 h-4" /> Mutual consent approved! Shared contacts:
                        </p>
                        <div className="mt-1 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-indigo-100 bg-indigo-900/50 p-2 rounded">
                          <div>
                            <span className="font-semibold block text-[10px] text-indigo-300">Partner Details:</span>
                            <span className="font-mono text-emerald-300">
                              {exchangeRequest.senderEmail.toLowerCase() === user.email.toLowerCase() ? exchangeRequest.receiverContact : exchangeRequest.senderContact}
                            </span>
                          </div>
                          <div>
                            <span className="font-semibold block text-[10px] text-indigo-300">Your Shared Details:</span>
                            <span className="font-mono">
                              {exchangeRequest.senderEmail.toLowerCase() === user.email.toLowerCase() ? exchangeRequest.senderContact : exchangeRequest.receiverContact}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mt-2.5 flex flex-col sm:flex-row gap-2 max-w-md">
                    <input
                      type="text"
                      value={myContactInfo}
                      onChange={(e) => setMyContactInfo(e.target.value)}
                      placeholder="Input WhatsApp / Phone handle"
                      className="flex-1 px-3 py-1.5 bg-indigo-950/40 border border-indigo-700 rounded text-xs text-white focus:outline-none"
                    />
                    <button
                      onClick={handleSendExchangeRequest}
                      className="bg-amber-500 hover:bg-amber-600 text-slate-900 px-3.5 py-1.5 rounded font-bold text-xs shrink-0"
                    >
                      Request Exchange
                    </button>
                  </div>
                )}

                {exchangeError && <p className="text-rose-300 text-[10px] font-bold mt-1.5">{exchangeError}</p>}
                {exchangeSuccess && <p className="text-emerald-300 text-[10px] font-bold mt-1.5">{exchangeSuccess}</p>}
              </div>
            </div>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <AlertCircle className="w-10 h-10 opacity-30 mb-2" />
                <p className="text-xs">Secure chat initiated. Type below to converse anonymized.</p>
              </div>
            ) : (
              messages.map((msg) => {
                const isMe = msg.senderEmail.toLowerCase() === user.email.toLowerCase();
                return (
                  <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-md rounded-2xl p-3.5 shadow-sm ${
                      isMe 
                        ? "bg-indigo-600 text-white rounded-br-none" 
                        : "bg-white text-slate-800 rounded-bl-none border border-slate-100"
                    }`}>
                      {!isMe && (
                        <div className="text-[10px] font-bold opacity-60 mb-1">
                          {msg.anonymousName || "Anonymous User"}
                        </div>
                      )}
                      <p className="text-sm leading-relaxed">{msg.message}</p>
                      <span className="block text-[9px] text-right mt-1.5 opacity-50">
                        {new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input Footer Form */}
          <form onSubmit={handleSendMessage} className="bg-white border-t border-slate-100 p-4 shrink-0 flex gap-3">
            <input
              type="text"
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              placeholder={`Send message anonymized as ${anonymousName}...`}
              className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <button
              type="submit"
              className="px-4 py-2.5 bg-slate-900 hover:bg-indigo-600 text-white font-medium rounded-xl text-sm transition flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
          <MessageSquare className="w-16 h-16 opacity-20 mb-4" />
          <h3 className="font-bold text-slate-800 text-lg">No active conversation</h3>
          <p className="text-sm mt-1">Select an active chat from the sidebar or click "Start New" to begin.</p>
        </div>
      )}

      {/* START CHAT MODAL */}
      {showStartChatModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden border border-slate-100 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">Start Anonymous Connection</h3>
              <button onClick={() => setShowStartChatModal(false)} className="text-slate-400">Close</button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Select Campus Partner</label>
                {otherStudents.length === 0 ? (
                  <p className="text-xs text-slate-400 bg-slate-50 p-4 rounded-lg">
                    No other verified students are currently online.
                  </p>
                ) : (
                  <select
                    value={selectedRecipient}
                    onChange={(e) => setSelectedRecipient(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                  >
                    <option value="">-- Choose student partner --</option>
                    {otherStudents.map((stud) => (
                      <option key={stud.email} value={stud.email}>
                        🏫 Student at {stud.school} ({stud.country})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="pt-2 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowStartChatModal(false)}
                  className="px-4 py-2 text-slate-500 rounded text-xs font-bold"
                >
                  Discard
                </button>
                <button
                  type="button"
                  onClick={handleStartConversation}
                  disabled={!selectedRecipient}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-bold disabled:opacity-50"
                >
                  Start Connection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
