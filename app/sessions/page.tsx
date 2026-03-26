"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/utils/supabase";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import ReviewModal from "@/components/ReviewModal"; // Ensure you created this component!

export default function Sessions() {
  const [incomingRequests, setIncomingRequests] = useState<any[]>([]);
  const [activeSessions, setActiveSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  // Review Modal State
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [selectedSwap, setSelectedSwap] = useState<any>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setCurrentUserId(user.id);

    // Function to Fetch Incoming Requests
    const { data: incoming } = await supabase
      .from("swaps")
      .select("*")
      .eq("receiver_id", user.id)
      .eq("status", "pending");

    // Function to Fetch Active Sessions + WhatsApp link
    const { data: active } = await supabase
      .from("swaps")
      .select(`
        *,
        skills (
          whatsapp_link
        )
      `)
      .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
      .eq("status", "accepted");

    if (incoming) setIncomingRequests(incoming);
    if (active) setActiveSessions(active);
    setLoading(false);
  };

  const handleUpdateStatus = async (swapId: string, newStatus: 'accepted' | 'declined') => {
    const { error } = await supabase
      .from("swaps")
      .update({ status: newStatus })
      .eq("id", swapId);

    if (error) {
      alert("Error: " + error.message);
    } else {
      fetchSessions();
    }
  };

  const openReviewFlow = (session: any) => {
    setSelectedSwap(session);
    setIsReviewOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className={`${isMenuOpen ? "block" : "hidden"} md:flex md:w-64 bg-slate-900 text-white p-6 flex-col min-h-screen md:sticky md:top-0`}>
        <h2 className="text-xl font-serif font-bold mb-10 italic">SkillSwap</h2>
        <nav className="space-y-4">
          <Link href="/dashboard" className="block py-2.5 px-4 hover:bg-slate-800 rounded-lg text-sm font-medium transition-colors">Dashboard</Link>
          <Link href="/marketplace" className="block py-2.5 px-4 hover:bg-slate-800 rounded-lg text-sm font-medium transition-colors">Marketplace</Link>
          <Link href="/sessions" className="block py-2.5 px-4 bg-slate-800 rounded-lg text-sm font-medium">My Sessions</Link>
          <Link href="/profile" className="block py-2.5 px-4 hover:bg-slate-800 rounded-lg text-sm font-medium transition-colors">My Profile</Link>
        </nav>
      </aside>

      <main className="flex-1 p-6 md:p-10">
        <div className="max-w-4xl mx-auto">
          <header className="mb-10">
            <h1 className="text-3xl font-bold text-slate-900 font-serif tracking-tight">My Sessions</h1>
            <p className="text-slate-500 text-sm mt-1 font-medium">Manage your knowledge exchanges.</p>
          </header>

          {loading ? (
            <p className="text-slate-400 animate-pulse font-medium text-sm">Checking your requests...</p>
          ) : (
            <div className="space-y-12">
              
              {/* INCOMING REQUESTS */}
              <section>
                <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">Incoming Requests</h2>
                {incomingRequests.length > 0 ? (
                  <div className="grid gap-4">
                    {incomingRequests.map((req) => (
                      <div key={req.id} className="bg-white border border-slate-200 p-6 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-4 shadow-sm">
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {req.sender_name} <span className="font-normal text-slate-500">wants to learn</span> {req.skill_title}
                          </p>
                          <p className="text-xs text-slate-400 mt-1">Requested on {new Date(req.created_at).toLocaleDateString()}</p>
                        </div>
                        <div className="flex gap-2 w-full md:w-auto">
                          <button onClick={() => handleUpdateStatus(req.id, 'accepted')} className="flex-1 md:flex-none px-6 py-2 bg-slate-900 text-white text-[10px] font-bold uppercase tracking-widest rounded-lg hover:bg-slate-800 transition-colors">Accept</button>
                          <button onClick={() => handleUpdateStatus(req.id, 'declined')} className="flex-1 md:flex-none px-6 py-2 bg-white border border-slate-200 text-slate-400 text-[10px] font-bold uppercase tracking-widest rounded-lg hover:bg-slate-50 transition-colors">Decline</button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400 text-sm italic py-4">No new requests yet.</p>
                )}
              </section>

              {/* ACTIVE SESSIONS */}
              <section>
                <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">Active Sessions</h2>
                {activeSessions.length > 0 ? (
                  <div className="grid gap-4">
                    {activeSessions.map((session) => {
                      // Determine if you are the sender or receiver to show correct partner name
                      const isSender = session.sender_id === currentUserId;
                      const partnerName = isSender ? "Scholar" : session.sender_name;

                      return (
                        <div key={session.id} className="bg-white border border-slate-200 p-6 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-4 shadow-sm group">
                          <div>
                            <p className="text-sm font-bold text-slate-900">{session.skill_title}</p>
                            <p className="text-xs text-slate-500 mt-1 font-medium">Partner: {partnerName}</p>
                          </div>
                          
                          <div className="flex gap-2 w-full md:w-auto">
                            {session.skills?.whatsapp_link && (
                              <a 
                                href={session.skills.whatsapp_link.startsWith('http') ? session.skills.whatsapp_link : `https://wa.me/${session.skills.whatsapp_link.replace('+', '')}`}
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="flex-1 md:flex-none px-6 py-2 bg-green-50 border border-green-200 text-green-600 text-[10px] font-bold rounded-lg transition-colors text-center uppercase tracking-widest hover:bg-green-100"
                              >
                                WhatsApp
                              </a>
                            )}

                            <button 
                              onClick={() => openReviewFlow(session)}
                              className="flex-1 md:flex-none px-6 py-2 bg-slate-900 text-white text-[10px] font-bold rounded-lg transition-colors text-center uppercase tracking-widest hover:bg-slate-800 shadow-md"
                            >
                              Complete & Rate
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-slate-400 text-sm italic py-4">You have no active exchanges yet.</p>
                )}
              </section>
            </div>
          )}
        </div>
      </main>

      {/* REVIEW MODAL COMPONENT */}
      {selectedSwap && (
        <ReviewModal 
          isOpen={isReviewOpen} 
          onClose={() => {
            setIsReviewOpen(false);
            fetchSessions(); // Refresh to remove completed session
          }} 
          swap={selectedSwap} 
        />
      )}
    </div>
  );
}