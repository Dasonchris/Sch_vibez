import React, { useState, useEffect } from "react";
import { Post, User, Community } from "../types";
import { MessageCircle, Heart, Pin, Send, Plus, BarChart3, Image as ImageIcon, Sparkles, Check, Flag, Trash2, X, AlertCircle } from "lucide-react";

interface HomeFeedProps {
  user: User;
  onPostReported: () => void;
}

export default function HomeFeed({ user, onPostReported }: HomeFeedProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [communities, setCommunities] = useState<Community[]>([]);
  const [activeCommunity, setActiveCommunity] = useState<string>("All Feed");
  
  // Create Post States
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [caption, setCaption] = useState("");
  const [selectedPresetImage, setSelectedPresetImage] = useState("");
  const [targetCommunity, setTargetCommunity] = useState("University of Ghana");
  
  // Poll States
  const [enablePoll, setEnablePoll] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState<string[]>(["", ""]);

  // Comment Input States
  const [commentInputs, setCommentInputs] = useState<{ [postId: string]: string }>({});

  // Report Modal States
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportedPostId, setReportedPostId] = useState("");
  const [reportReason, setReportReason] = useState<"harassment" | "scam" | "bullying" | "fake account" | "explicit content">("harassment");
  const [reportDetails, setReportDetails] = useState("");

  const presetImages = [
    { url: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=600&auto=format&fit=crop&q=60", name: "Campus Library" },
    { url: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=600&auto=format&fit=crop&q=60", name: "Auditorium Hall" },
    { url: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop&q=60", name: "Programming Group" },
    { url: "https://images.unsplash.com/photo-1562774053-701939374585?w=600&auto=format&fit=crop&q=60", name: "Student Hostel Life" }
  ];

  const fetchCommunities = async () => {
    try {
      const res = await fetch("/api/communities");
      const data = await res.json();
      if (res.ok) setCommunities(data.communities);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchPosts = async (commName?: string) => {
    try {
      let url = "/api/posts";
      if (commName && commName !== "All Feed") {
        url += `?community=${encodeURIComponent(commName)}`;
      }
      const res = await fetch(url);
      const data = await res.json();
      if (res.ok) setPosts(data.posts);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCommunities();
    fetchPosts(activeCommunity);
  }, [activeCommunity]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption && !selectedPresetImage && !enablePoll) return;

    const payload: any = {
      userEmail: user.email,
      caption,
      images: selectedPresetImage ? [selectedPresetImage] : [],
      community: targetCommunity
    };

    if (enablePoll && pollQuestion) {
      const optionsFiltered = pollOptions.filter(o => o.trim() !== "");
      if (optionsFiltered.length >= 2) {
        payload.poll = {
          question: pollQuestion,
          options: optionsFiltered
        };
      }
    }

    try {
      const res = await fetch("/api/posts/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setCaption("");
        setSelectedPresetImage("");
        setPollQuestion("");
        setPollOptions(["", ""]);
        setEnablePoll(false);
        setShowCreateModal(false);
        fetchPosts(activeCommunity);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLike = async (postId: string) => {
    try {
      const res = await fetch("/api/posts/like", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, userEmail: user.email })
      });
      if (res.ok) {
        fetchPosts(activeCommunity);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleComment = async (postId: string) => {
    const text = commentInputs[postId];
    if (!text || !text.trim()) return;

    try {
      const res = await fetch("/api/posts/comment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, userEmail: user.email, text })
      });
      if (res.ok) {
        setCommentInputs(prev => ({ ...prev, [postId]: "" }));
        fetchPosts(activeCommunity);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleVote = async (postId: string, optionIndex: number) => {
    try {
      const res = await fetch("/api/posts/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, optionIndex, userEmail: user.email })
      });
      if (res.ok) {
        fetchPosts(activeCommunity);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Admin Actions
  const handleAdminPin = async (postId: string, currentPinStatus: boolean) => {
    try {
      const action = currentPinStatus ? "unpin" : "pin";
      const res = await fetch("/api/admin/posts/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, action })
      });
      if (res.ok) fetchPosts(activeCommunity);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdminDelete = async (postId: string) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      const res = await fetch("/api/admin/posts/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, action: "delete" })
      });
      if (res.ok) fetchPosts(activeCommunity);
    } catch (err) {
      console.error(err);
    }
  };

  // Report filing
  const handleOpenReportModal = (postId: string) => {
    setReportedPostId(postId);
    setReportReason("harassment");
    setReportDetails("");
    setShowReportModal(true);
  };

  const handleSubmitReport = async () => {
    if (!reportedPostId) return;

    try {
      const res = await fetch("/api/reports/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reporterEmail: user.email,
          reportedItemType: "post",
          reportedItemId: reportedPostId,
          reason: reportReason,
          details: reportDetails
        })
      });
      if (res.ok) {
        alert("Report submitted for admin review.");
        setShowReportModal(false);
        onPostReported();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const addPollOption = () => {
    if (pollOptions.length < 5) {
      setPollOptions([...pollOptions, ""]);
    }
  };

  return (
    <div className="flex-1 bg-slate-50 min-h-screen">
      {/* Top Banner and Quick Search */}
      <header className="bg-white border-b border-slate-100 px-6 py-4 sticky top-0 z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">{activeCommunity}</h1>
          <p className="text-xs text-slate-500">Student Hub Community Boards and Live Streams</p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium shadow-sm transition duration-150"
        >
          <Plus className="w-4 h-4" />
          <span>New Campus Post</span>
        </button>
      </header>

      {/* Main Container */}
      <div className="max-w-4xl mx-auto p-6 flex flex-col md:flex-row gap-6">
        {/* Community Lists Sidebar (Left) */}
        <div className="w-full md:w-56 shrink-0 space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-100">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Filter Communities</h3>
            <div className="space-y-1">
              <button
                onClick={() => setActiveCommunity("All Feed")}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition duration-150 ${
                  activeCommunity === "All Feed" 
                    ? "bg-indigo-50 text-indigo-700" 
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                🌍 General All Feed
              </button>
              {communities.map((comm) => (
                <button
                  key={comm.id}
                  onClick={() => setActiveCommunity(comm.name)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition duration-150 truncate ${
                    activeCommunity === comm.name 
                      ? "bg-indigo-50 text-indigo-700 font-semibold" 
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  🏫 {comm.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Posts Stream (Right) */}
        <div className="flex-1 space-y-5">
          {posts.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center border border-slate-100 shadow-sm">
              <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="font-bold text-slate-800 text-lg">No posts yet</h3>
              <p className="text-sm text-slate-500 mt-2">Be the first to post inside the {activeCommunity} community!</p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white font-medium text-xs rounded-lg hover:bg-indigo-600"
              >
                Create First Post
              </button>
            </div>
          ) : (
            posts.map((post) => {
              const hasLiked = post.likes.includes(user.email.toLowerCase());
              
              // Poll vote percentages
              let totalVotes = 0;
              if (post.poll) {
                post.poll.options.forEach(opt => totalVotes += opt.votes.length);
              }

              return (
                <article key={post.id} className="bg-white rounded-xl border border-slate-150 shadow-sm overflow-hidden relative">
                  {/* Pin Banner */}
                  {post.isPinned && (
                    <div className="bg-indigo-50 text-indigo-700 px-4 py-2 flex items-center gap-2 text-xs font-semibold border-b border-indigo-100">
                      <Pin className="w-3.5 h-3.5 fill-indigo-700" />
                      <span>PINNED POST - ADMIN RECOMMENDATION</span>
                    </div>
                  )}

                  {/* Header info */}
                  <div className="p-5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img src={post.userAvatar} alt={post.userName} className="w-10 h-10 rounded-full border border-slate-100" />
                      <div>
                        <span className="font-semibold text-sm text-slate-900">{post.userName}</span>
                        <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                          <span className="bg-slate-100 px-1.5 py-0.2 rounded-md font-medium text-slate-600 uppercase tracking-wide">
                            {post.community}
                          </span>
                          <span>•</span>
                          <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions Menu (Pin/Delete for Admins, Report for Students) */}
                    <div className="flex items-center gap-2">
                      {user.role === "admin" && (
                        <>
                          <button
                            onClick={() => handleAdminPin(post.id, !!post.isPinned)}
                            title={post.isPinned ? "Unpin Post" : "Pin Post"}
                            className="p-1.5 rounded-lg hover:bg-slate-100 text-indigo-600"
                          >
                            <Pin className={`w-4 h-4 ${post.isPinned ? "fill-indigo-600" : ""}`} />
                          </button>
                          <button
                            onClick={() => handleAdminDelete(post.id)}
                            title="Delete Post"
                            className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      
                      {user.email !== post.userEmail && (
                        <button
                          onClick={() => handleOpenReportModal(post.id)}
                          className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-500 transition"
                          title="Report Post"
                        >
                          <Flag className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Caption */}
                  <div className="px-5 pb-4 text-sm text-slate-800 leading-relaxed">
                    {post.caption}
                  </div>

                  {/* Optional Image */}
                  {post.images && post.images.length > 0 && (
                    <div className="max-h-96 overflow-hidden border-t border-b border-slate-100 bg-slate-50">
                      <img src={post.images[0]} alt="Post media" className="w-full object-cover max-h-96" />
                    </div>
                  )}

                  {/* Optional Poll */}
                  {post.poll && (
                    <div className="mx-5 mb-5 p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                        <BarChart3 className="w-4 h-4 text-indigo-500" />
                        <span>CAMPUS POLL: {totalVotes} {totalVotes === 1 ? "vote" : "votes"}</span>
                      </div>
                      <h4 className="font-semibold text-sm text-slate-900 mb-2">{post.poll.question}</h4>
                      
                      <div className="space-y-2">
                        {post.poll.options.map((opt, oIdx) => {
                          const userVoted = opt.votes.includes(user.email.toLowerCase());
                          const percentage = totalVotes > 0 ? Math.round((opt.votes.length / totalVotes) * 100) : 0;
                          
                          return (
                            <button
                              key={oIdx}
                              onClick={() => handleVote(post.id, oIdx)}
                              className={`w-full text-left relative p-3 rounded-lg border text-sm font-medium transition duration-150 overflow-hidden ${
                                userVoted 
                                  ? "border-indigo-500 bg-indigo-50/20 text-indigo-900" 
                                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                              }`}
                            >
                              {/* Background progress bar filled */}
                              <div 
                                className="absolute left-0 top-0 bottom-0 bg-indigo-600/10 transition-all duration-300"
                                style={{ width: `${percentage}%` }}
                              />
                              <div className="relative flex justify-between items-center z-1">
                                <span className="flex items-center gap-2">
                                  {userVoted && <Check className="w-4 h-4 text-indigo-600 font-bold shrink-0" />}
                                  {opt.text}
                                </span>
                                <span className="text-xs text-slate-500 font-bold">{percentage}% ({opt.votes.length})</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Reaction and comments footer counts */}
                  <div className="px-5 py-3 border-t border-slate-50 flex items-center justify-between text-xs text-slate-500 bg-slate-50/50">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => handleLike(post.id)}
                        className={`flex items-center gap-1.5 font-semibold transition ${
                          hasLiked ? "text-rose-600" : "hover:text-rose-500"
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${hasLiked ? "fill-rose-600" : ""}`} />
                        <span>{post.likes.length} Reactions</span>
                      </button>

                      <div className="flex items-center gap-1.5 font-semibold">
                        <MessageCircle className="w-4 h-4" />
                        <span>{post.comments.length} Comments</span>
                      </div>
                    </div>
                  </div>

                  {/* Nested Comments stream */}
                  <div className="bg-slate-50/30 border-t border-slate-100 p-5 space-y-4">
                    {post.comments.length > 0 && (
                      <div className="space-y-3 max-h-60 overflow-y-auto pr-2 scrollbar-thin">
                        {post.comments.map((comm) => (
                          <div key={comm.id} className="flex gap-2.5 text-xs">
                            <img src={comm.userAvatar} alt={comm.userName} className="w-7 h-7 rounded-full shrink-0 mt-0.5 bg-slate-200" />
                            <div className="bg-slate-100 p-2.5 rounded-xl flex-1 max-w-xl">
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <span className="font-semibold text-slate-800">{comm.userName}</span>
                                <span className="text-[10px] text-slate-400">{new Date(comm.createdAt).toLocaleDateString()}</span>
                              </div>
                              <p className="text-slate-700 leading-relaxed">{comm.text}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* New comment form */}
                    <div className="flex gap-2.5">
                      <img src={user.avatar} alt={user.name} className="w-7 h-7 rounded-full shrink-0 bg-slate-200 mt-1" />
                      <div className="flex-1 flex gap-2">
                        <input
                          type="text"
                          value={commentInputs[post.id] || ""}
                          onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                          placeholder="Write a supportive comment..."
                          onKeyDown={(e) => { if (e.key === "Enter") handleComment(post.id); }}
                          className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        <button
                          onClick={() => handleComment(post.id)}
                          className="px-3 py-1.5 bg-slate-900 text-white rounded-lg hover:bg-indigo-600 transition duration-150 text-xs font-semibold"
                        >
                          Send
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>

      {/* CREATE POST MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl border border-slate-100 animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-lg">
                <Sparkles className="w-5 h-5 text-indigo-500" />
                <span>Create Campus Post</span>
              </div>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="p-6 space-y-5">
              {/* Select target community */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Publish To</label>
                <select
                  value={targetCommunity}
                  onChange={(e) => setTargetCommunity(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none"
                >
                  {communities.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Caption */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">What's on your mind?</label>
                <textarea
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  rows={4}
                  placeholder="Share details, anonymous confessions, campus updates, or ask student assistance..."
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                />
              </div>

              {/* Preset campus image selector */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-slate-400" />
                  <span>Attach Campus Preset Image (Optional)</span>
                </label>
                <div className="grid grid-cols-4 gap-2.5">
                  {presetImages.map((img) => (
                    <button
                      key={img.url}
                      type="button"
                      onClick={() => setSelectedPresetImage(selectedPresetImage === img.url ? "" : img.url)}
                      className={`relative aspect-video rounded-lg overflow-hidden border-2 transition duration-200 ${
                        selectedPresetImage === img.url ? "border-indigo-600 ring-2 ring-indigo-500/10" : "border-transparent"
                      }`}
                    >
                      <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/30 hover:bg-transparent flex items-end p-1">
                        <span className="text-[9px] font-bold text-white truncate w-full">{img.name}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Poll Toggle option */}
              <div className="border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-slate-800">Add interactive campus poll?</span>
                  <button
                    type="button"
                    onClick={() => setEnablePoll(!enablePoll)}
                    className={`w-12 h-6 rounded-full p-0.5 transition duration-200 ${
                      enablePoll ? "bg-indigo-600" : "bg-slate-200"
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white transition duration-200 ${enablePoll ? "translate-x-6" : "translate-x-0"}`} />
                  </button>
                </div>

                {enablePoll && (
                  <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <div>
                      <input
                        type="text"
                        value={pollQuestion}
                        onChange={(e) => setPollQuestion(e.target.value)}
                        placeholder="Poll Question: e.g. Best canteen on campus?"
                        required={enablePoll}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      {pollOptions.map((opt, oIdx) => (
                        <input
                          key={oIdx}
                          type="text"
                          value={opt}
                          onChange={(e) => {
                            const updated = [...pollOptions];
                            updated[oIdx] = e.target.value;
                            setPollOptions(updated);
                          }}
                          placeholder={`Option ${oIdx + 1}`}
                          required={enablePoll && oIdx < 2}
                          className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                        />
                      ))}
                      {pollOptions.length < 5 && (
                        <button
                          type="button"
                          onClick={addPollOption}
                          className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1"
                        >
                          + Add option
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Submit btn */}
              <div className="border-t border-slate-100 pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-slate-500 hover:bg-slate-50 rounded-lg text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-900 text-white hover:bg-indigo-600 rounded-lg text-sm font-semibold shadow-sm"
                >
                  Publish Post
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REPORT CONTENT MODAL */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden border border-slate-100 shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-rose-50/50">
              <div className="flex items-center gap-2 text-rose-800 font-bold text-base">
                <Flag className="w-5 h-5 text-rose-600 fill-rose-100" />
                <span>Report Student Behavior</span>
              </div>
              <button 
                onClick={() => setShowReportModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Primary Reason</label>
                <select
                  value={reportReason}
                  onChange={(e: any) => setReportReason(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none"
                >
                  <option value="harassment">Harassment / Bullying</option>
                  <option value="scam">Scam / Fake Products</option>
                  <option value="fake account">Fake Identity</option>
                  <option value="explicit content">Explicit / Sexual Content</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Violation Details</label>
                <textarea
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  rows={3}
                  placeholder="Explain exactly how this violations student safety so campus moderators can take swift action..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="px-4 py-2 text-slate-500 hover:bg-slate-50 rounded-lg text-xs font-bold"
                >
                  Discard
                </button>
                <button
                  type="button"
                  onClick={handleSubmitReport}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold"
                >
                  Submit Abuse Report
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
