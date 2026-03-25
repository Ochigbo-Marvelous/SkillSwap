"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/utils/supabase";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import PostSkillModal from "@/components/PostSkillModal";
import Link from "next/link";

export default function Dashboard() {
  const router = useRouter();
  const [userName, setUserName] = useState("Scholar");
  const [activeCount, setActiveCount] = useState(0); // New state for counter
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const getData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserName(user.user_metadata.full_name || "Scholar");

        // Fetch actual count of accepted swaps
        const { count, error } = await supabase
          .from("swaps")
          .select("*", { count: 'exact', head: true })
          .eq("status", "accepted")
          .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`);

        if (!error) setActiveCount(count || 0);
      } else {
        router.push("/login");
      }
    };
    getData();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      
      {/* 📱 Mobile Nav Bar */}
      <div className="md:hidden bg-slate-900 text-white p-4 flex justify-between items-center sticky top-0 z-50">
        <h2 className="text-lg font-serif font-bold">SkillSwap</h2>
        <button 
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="px-3 py-1 bg-slate-800 rounded-md text-sm font-bold border border-slate-700"
        >
          {isMenuOpen ? "Close" : "Menu"}
        </button>
      </div>

      {/* 💻 Sidebar */}
      <aside className={`
        ${isMenuOpen ? "block" : "hidden"} 
        md:flex md:w-64 bg-slate-900 text-white p-6 flex-col justify-between min-h-screen md:sticky md:top-0
      `}>
        <div>
          <h2 className="hidden md:block text-xl font-serif font-bold tracking-tight mb-10">SkillSwap</h2>
          <nav className="space-y-4">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Navigation</div>
            <Link href="/dashboard" className="block py-2.5 px-4 bg-slate-800 rounded-lg text-sm font-medium">Dashboard</Link>
            <Link href="/marketplace" className="block py-2.5 px-4 hover:bg-slate-800 rounded-lg text-sm font-medium transition-colors">Marketplace</Link>
            <Link href="/sessions" className="block py-2.5 px-4 hover:bg-slate-800 rounded-lg text-sm font-medium transition-colors">My Sessions</Link>
            <Link href="/profile" className="block py-2.5 px-4 hover:bg-slate-800 rounded-lg text-sm font-medium transition-colors">My Profile</Link>
          </nav>
        </div>
        
        <button 
          onClick={handleLogout}
          className="mt-10 mb-6 md:mb-0 text-left text-sm font-bold text-red-400 hover:text-red-300 transition-colors px-4"
        >
          Logout Account
        </button>
      </aside>

      <main className="flex-1 p-6 md:p-10 w-full">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 font-serif tracking-tight">Welcome, {userName}</h1>
              <p className="text-slate-500 text-sm mt-1 font-medium">Ready to exchange knowledge today?</p>
            </div>
            <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-3 rounded-xl text-sm font-bold shadow-xl shadow-slate-200 transition-all active:scale-95 text-center"
            >
                 + Post a Skill
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="text-2xl mb-4">📚</div>
              <h3 className="font-bold text-slate-900 text-lg">Ongoing Learning</h3>
              <p className="text-slate-500 text-xs mt-2 font-bold uppercase tracking-widest">
                {activeCount} Active {activeCount === 1 ? 'Swap' : 'Swaps'}
              </p>
            </div>
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="text-2xl mb-4">🏆</div>
              <h3 className="font-bold text-slate-900 text-lg">Reputation</h3>
              <p className="text-slate-500 text-xs mt-2 font-bold uppercase tracking-widest">Level 1: Novice</p>
            </div>
          </div>

          <div className="mt-12 bg-white border border-dashed border-slate-300 rounded-[2rem] p-10 md:p-20 text-center">
             <div className="max-w-sm mx-auto">
                <p className="text-slate-400 text-sm italic font-medium leading-relaxed">
                  "The beautiful thing about learning is that no one can take it away from you."
                </p>
             </div>
          </div>
        </motion.div>
      </main>
      <PostSkillModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} userName={userName} />
    </div>
  );
}