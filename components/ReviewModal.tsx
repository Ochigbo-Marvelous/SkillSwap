"use client";

import { useState } from "react";
import { supabase } from "@/utils/supabase";
import { motion, AnimatePresence } from "framer-motion";

export default function ReviewModal({ 
  isOpen, 
  onClose, 
  swap 
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  swap: any 
}) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();

    const { error } = await supabase.from("reviews").insert([
      {
        swap_id: swap.id,
        reviewer_id: user?.id,
        reviewee_id: swap.receiver_id === user?.id ? swap.sender_id : swap.receiver_id,
        rating: rating,
        comment: comment,
      },
    ]);

    if (error) {
      alert("Error saving review: " + error.message);
    } else {
      // Update swap to show review is done (optional)
      await supabase.from("swaps").update({ status: 'reviewed' }).eq('id', swap.id);
      alert("Review submitted! The scholar will see it on their profile.");
      onClose();
    }
    setLoading(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative bg-white w-full max-w-md rounded-2xl p-8 shadow-2xl border border-slate-200">
            <h2 className="text-xl font-serif font-bold text-slate-900 mb-2">Rate your Session</h2>
            <p className="text-xs text-slate-500 mb-6 uppercase tracking-widest font-bold">Swap: {swap.skill_title}</p>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`text-3xl transition-transform active:scale-90 ${star <= rating ? "text-amber-400" : "text-slate-200"}`}
                  >
                    ★
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Your Feedback</label>
                <textarea 
                  required
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="How was the teaching? Be honest and helpful..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none text-sm"
                />
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={onClose} className="flex-1 py-3 text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors">Cancel</button>
                <button type="submit" disabled={loading} className="flex-[2] bg-slate-900 text-white py-3 rounded-xl text-sm font-bold shadow-lg hover:bg-slate-800 disabled:opacity-50">
                  {loading ? "Submitting..." : "Submit Review"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}