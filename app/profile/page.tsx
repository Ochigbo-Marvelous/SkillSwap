"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/utils/supabase";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

export default function Profile() {
  const [user, setUser] = useState<any>(null);
  const [profileStats, setProfileStats] = useState<any>(null);
  const [mySkills, setMySkills] = useState<any[]>([]);
  const [myReviews, setMyReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Edit Profile State
  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState("");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    if (!currentUser) return;
    setUser(currentUser);
    setNewName(currentUser.user_metadata?.full_name || "");

    const { data: stats } = await supabase
      .from("user_ratings")
      .select("*")
      .eq("reviewee_id", currentUser.id)
      .single();

    const { data: skills } = await supabase
      .from("skills")
      .select("*")
      .eq("user_id", currentUser.id);

    const { data: reviews } = await supabase
      .from("reviews")
      .select("*")
      .eq("reviewee_id", currentUser.id)
      .order("created_at", { ascending: false });

    if (stats) setProfileStats(stats);
    if (skills) setMySkills(skills);
    if (reviews) setMyReviews(reviews);
    setLoading(false);
  };

  const handleUpdateProfile = async () => {
    setUpdating(true);
    
    // 1. Update Auth Metadata
    const { error: authError } = await supabase.auth.updateUser({
      data: { full_name: newName }
    });

    if (authError) {
      alert("Error updating auth: " + authError.message);
      setUpdating(false);
      return;
    }

    // 2. Sync Name to 'skills' table
    await supabase.from("skills").update({ user_name: newName }).eq("user_id", user.id);

    // 3. Sync Name to 'swaps' table
    await supabase.from("swaps").update({ sender_name: newName }).eq("sender_id", user.id);

    alert("Profile and all listings updated successfully!");
    setIsEditing(false);
    
    const { data: { user: updatedUser } } = await supabase.auth.getUser();
    setUser(updatedUser);
    fetchProfileData();
    setUpdating(false);
  };

  const handleDeleteSkill = async (skillId: string) => {
    if (!confirm("Are you sure you want to remove this skill from your profile?")) return;

    const { error } = await supabase
      .from("skills")
      .delete()
      .eq("id", skillId);

    if (error) alert(error.message);
    else fetchProfileData();
  };

  if (loading) return <div className="p-10 text-slate-400 animate-pulse font-medium text-sm text-center">Loading Scholar Profile...</div>;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="hidden md:flex md:w-64 bg-slate-900 text-white p-6 flex-col min-h-screen sticky top-0">
        <h2 className="text-xl font-serif font-bold mb-10 italic">SkillSwap</h2>
        <nav className="space-y-4">
          <Link href="/dashboard" className="block py-2.5 px-4 hover:bg-slate-800 rounded-lg text-sm font-medium transition-colors">Dashboard</Link>
          <Link href="/marketplace" className="block py-2.5 px-4 hover:bg-slate-800 rounded-lg text-sm font-medium transition-colors">Marketplace</Link>
          <Link href="/sessions" className="block py-2.5 px-4 hover:bg-slate-800 rounded-lg text-sm font-medium transition-colors">My Sessions</Link>
          <Link href="/profile" className="block py-2.5 px-4 bg-slate-800 rounded-lg text-sm font-medium">My Profile</Link>
        </nav>
      </aside>

      <main className="flex-1 p-6 md:p-10">
        <div className="max-w-4xl mx-auto">
          {/* PROFILE HEADER */}
          <section className="bg-white border border-slate-200 rounded-3xl p-8 mb-10 shadow-sm relative overflow-hidden">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6 relative z-10">
              <div className="w-full md:w-auto text-center md:text-left">
                {isEditing ? (
                  <div className="space-y-3">
                    <input 
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className="text-2xl font-bold text-slate-900 border-b-2 border-slate-900 outline-none w-full md:w-64 bg-transparent"
                      placeholder="Enter Full Name"
                      autoFocus
                    />
                    <div className="flex gap-2 justify-center md:justify-start">
                      <button onClick={handleUpdateProfile} disabled={updating} className="text-[10px] font-bold uppercase tracking-widest bg-slate-900 text-white px-4 py-2 rounded-lg">{updating ? "Saving..." : "Save"}</button>
                      <button onClick={() => setIsEditing(false)} className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-4 py-2">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-center md:justify-start gap-3">
                      <h1 className="text-3xl font-bold text-slate-900 font-serif">{user?.user_metadata?.full_name || "Scholar Profile"}</h1>
                      <button onClick={() => setIsEditing(true)} className="text-slate-300 hover:text-slate-900 transition-colors text-sm">✏️</button>
                    </div>
                    <p className="text-slate-500 font-medium text-sm mt-1">{user?.email}</p>
                  </>
                )}
              </div>
              
              <div className="flex gap-4">
                <div className="text-center px-6 py-3 bg-slate-50 rounded-2xl border border-slate-100 min-w-[100px]">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Avg Rating</p>
                  <p className="text-xl font-bold text-slate-900">⭐ {profileStats?.avg_rating || "0.0"}</p>
                </div>
                <div className="text-center px-6 py-3 bg-slate-50 rounded-2xl border border-slate-100 min-w-[100px]">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Swaps</p>
                  <p className="text-xl font-bold text-slate-900">{profileStats?.total_reviews || 0}</p>
                </div>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* SKILLS & PORTFOLIO COLUMN */}
            <section>
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">Your Portfolio & Skills</h2>
              <div className="space-y-4">
                {mySkills.length > 0 ? mySkills.map(skill => (
                  <div key={skill.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm group hover:border-slate-300 transition-all">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-500 uppercase">{skill.category}</span>
                      <button onClick={() => handleDeleteSkill(skill.id)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all text-[10px] font-bold uppercase">Delete</button>
                    </div>
                    <h3 className="font-bold text-slate-800 text-md">{skill.title}</h3>
                    
                    {/* PORTFOLIO LINK DISPLAY */}
                    {skill.portfolio_link && (
                      <a 
                        href={skill.portfolio_link.startsWith('http') ? skill.portfolio_link : `https://${skill.portfolio_link}`}
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-600 mt-3 hover:underline uppercase tracking-tighter"
                      >
                        🔗 View Project Portfolio
                      </a>
                    )}
                  </div>
                )) : (
                  <p className="text-slate-400 text-sm italic py-4">No skills or projects added yet.</p>
                )}
              </div>
            </section>

            {/* REVIEWS COLUMN */}
            <section>
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">Scholar Feedback</h2>
              <div className="space-y-4">
                {myReviews.length > 0 ? myReviews.map(review => (
                  <div key={review.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex text-amber-500 text-[10px]">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</div>
                      <span className="text-[10px] text-slate-400 font-medium">{new Date(review.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="text-slate-600 text-sm italic leading-relaxed">"{review.comment}"</p>
                  </div>
                )) : (
                  <p className="text-slate-400 text-sm italic py-4">No reviews received yet.</p>
                )}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}