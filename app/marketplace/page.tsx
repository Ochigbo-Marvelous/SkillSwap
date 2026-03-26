"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/utils/supabase";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

// SUB-COMPONENT FOR SKILL CARDS
function SkillCard({ skill, onOpenRequest }: { skill: any, onOpenRequest: (skill: any) => void }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const isLong = skill.description?.length > 120;

  // Function to Extract rating from the manually merged data
  const ratingData = skill.rating_info;
  const rating = ratingData?.avg_rating || "No reviews";
  const totalReviews = ratingData?.total_reviews || 0;

  return (
    <motion.div 
      key={skill.id}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
    >
      <div>
        <div className="flex justify-between items-start mb-4">
          <span className="text-[10px] font-bold bg-slate-100 px-2 py-1 rounded text-slate-500 uppercase">{skill.category}</span>
          <div className="text-right">
            <span className="text-[10px] font-bold text-slate-400 block">By {skill.user_name}</span>
            <span className="text-[10px] font-bold text-amber-500 flex items-center justify-end gap-1">
              ⭐ {rating} {totalReviews > 0 && `(${totalReviews})`}
            </span>
          </div>
        </div>
        <h3 className="font-bold text-slate-900 text-lg mb-2">{skill.title}</h3>
        
        <p className="text-slate-500 text-sm leading-relaxed">
          {isExpanded ? skill.description : `${skill.description?.substring(0, 120)}${isLong ? '...' : ''}`}
        </p>
        
        <div className="flex items-center justify-between mt-4 mb-4">
          {isLong && (
            <button 
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-blue-600 text-[10px] font-bold uppercase tracking-tighter hover:underline"
            >
              {isExpanded ? "Show Less" : "Read More"}
            </button>
          )}

          {skill.portfolio_link && (
            <a 
              href={skill.portfolio_link.startsWith('http') ? skill.portfolio_link : `https://${skill.portfolio_link}`}
              target="_blank" 
              rel="noopener noreferrer"
              className="text-[10px] font-bold text-slate-400 hover:text-slate-900 transition-colors uppercase flex items-center gap-1"
            >
              <span>🔗 Portfolio</span>
            </a>
          )}
        </div>
      </div>

      <button 
        onClick={() => onOpenRequest(skill)}
        className="w-full py-3 bg-slate-900 text-white rounded-xl text-sm font-bold active:scale-95 transition-transform hover:bg-slate-800"
      >
        Request Swap
      </button>
    </motion.div>
  );
}

export default function Marketplace() {
  const [skills, setSkills] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const categories = ["All", "Coding", "Design", "Marketing", "Languages", "Music", "Business"];

  useEffect(() => {
    fetchMarketplaceData();
  }, []);

  const fetchMarketplaceData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    // Function to Fetch all skills (except user's own)
    const { data: skillsData, error: skillsError } = await supabase
      .from("skills")
      .select("*")
      .neq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (skillsError) {
      console.error("Error fetching skills:", skillsError);
      setLoading(false);
      return;
    }

    // Function to Fetch all ratings from the view
    const { data: ratingsData } = await supabase
      .from("user_ratings")
      .select("*");

    // Function to Manually merge them (This avoids the PGRST200 Join Error)
    const combined = skillsData.map(skill => {
      const ratingInfo = ratingsData?.find(r => r.user_id === skill.user_id);
      return {
        ...skill,
        rating_info: ratingInfo || null
      };
    });

    setSkills(combined);
    setLoading(false);
  };

  const handleRequestSwap = async (skill: any) => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      alert("Please log in first.");
      return;
    }

    const { error } = await supabase.from("swaps").insert([
      {
        skill_id: skill.id,
        sender_id: user.id,
        sender_name: user.user_metadata.full_name || "Scholar",
        receiver_id: skill.user_id,
        skill_title: skill.title,
        status: "pending"
      }
    ]);

    if (error) {
      if (error.code === "23505") alert("You've already requested this swap!");
      else alert("Error: " + error.message);
    } else {
      alert(`Request sent to ${skill.user_name} for ${skill.title}!`);
    }
  };

  const filteredSkills = skills.filter(skill => {
    const matchesSearch = 
      skill.title.toLowerCase().includes(search.toLowerCase()) ||
      skill.category.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "All" || skill.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      
      {/* Mobile Nav */}
      <div className="md:hidden bg-slate-900 text-white p-4 flex justify-between items-center sticky top-0 z-50">
        <h2 className="text-lg font-serif font-bold italic">SkillSwap</h2>
        <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="px-3 py-1 bg-slate-800 rounded-md text-sm font-bold border border-slate-700">
          {isMenuOpen ? "Close" : "Menu"}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`${isMenuOpen ? "block" : "hidden"} md:flex md:w-64 bg-slate-900 text-white p-6 flex-col min-h-screen md:sticky md:top-0 z-40`}>
        <h2 className="hidden md:block text-xl font-serif font-bold tracking-tight mb-10 italic">SkillSwap</h2>
        <nav className="space-y-4">
          <Link href="/dashboard" className="block py-2.5 px-4 hover:bg-slate-800 rounded-lg text-sm font-medium transition-colors">Dashboard</Link>
          <Link href="/marketplace" className="block py-2.5 px-4 bg-slate-800 rounded-lg text-sm font-medium">Marketplace</Link>
          <Link href="/sessions" className="block py-2.5 px-4 hover:bg-slate-800 rounded-lg text-sm font-medium transition-colors">My Sessions</Link>
          <Link href="/profile" className="block py-2.5 px-4 hover:bg-slate-800 rounded-lg text-sm font-medium transition-colors">My Profile</Link>
        </nav>
      </aside>

      <main className="flex-1 p-6 md:p-10">
        <div className="max-w-6xl mx-auto">
          <header className="mb-10">
            <h1 className="text-3xl font-bold text-slate-900 font-serif tracking-tight">The Marketplace</h1>
            <p className="text-slate-500 text-sm mt-1 font-medium italic">Discover knowledge to acquire.</p>
            
            <div className="mt-8 space-y-6">
              <div className="max-w-md">
                <input 
                  type="text"
                  placeholder="Search skills..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl shadow-sm focus:ring-2 focus:ring-slate-900 outline-none text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all border ${
                      selectedCategory === cat 
                      ? "bg-slate-900 text-white border-slate-900 shadow-md" 
                      : "bg-white text-slate-400 border-slate-200 hover:border-slate-400"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </header>

          {loading ? (
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1,2,3].map(i => <div key={i} className="h-64 w-full bg-slate-200 rounded-2xl animate-pulse"></div>)}
             </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSkills.length > 0 ? (
                filteredSkills.map((skill) => (
                  <SkillCard 
                    key={skill.id} 
                    skill={skill} 
                    onOpenRequest={handleRequestSwap} 
                  />
                ))
              ) : (
                <div className="col-span-full py-20 text-center bg-white rounded-3xl border border-dashed border-slate-300">
                  <p className="text-slate-400 text-sm italic">No skills found.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}