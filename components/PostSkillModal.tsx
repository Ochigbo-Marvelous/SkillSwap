"use client";

import { useState } from "react";
import { supabase } from "@/utils/supabase";
import { motion, AnimatePresence } from "framer-motion";

export default function PostSkillModal({ isOpen, onClose, userName }: { 
  isOpen: boolean, 
  onClose: () => void,
  userName: string 
}) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Coding");
  const [description, setDescription] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [portfolio, setPortfolio] = useState(""); // NEW: Portfolio State
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      alert("You must be logged in!");
      setLoading(false);
      return;
    }

    const { error } = await supabase.from("skills").insert([
      {
        user_id: user.id,
        user_name: userName,
        title: title,
        category: category,
        description: description,
        whatsapp_link: whatsapp,
        portfolio_link: portfolio, // NEW: Saving Portfolio Link
      },
    ]);

    if (error) {
      alert("Error saving skill: " + error.message);
    } else {
      alert("Skill posted successfully!");
      // Reset all fields
      setTitle("");
      setDescription("");
      setWhatsapp("");
      setPortfolio(""); 
      onClose();
    }
    setLoading(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />

          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="relative bg-white w-full max-w-lg rounded-2xl shadow-2xl p-8 border border-slate-200 overflow-y-auto max-h-[90vh]"
          >
            <h2 className="text-2xl font-serif font-bold text-slate-900 mb-2">List a New Skill</h2>
            <p className="text-sm text-slate-500 mb-6 font-medium">What knowledge are you offering to the Academy?</p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest mb-2">Skill Title</label>
                <input 
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Next.js Mastery"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none text-sm text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest mb-2">Category</label>
                  <select 
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none text-sm text-slate-900"
                  >
                    <option>Coding</option>
                    <option>Design</option>
                    <option>Marketing</option>
                    <option>Languages</option>
                    <option>Music</option>
                    <option>Business</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest mb-2">Portfolio/Project Link</label>
                  <input 
                    value={portfolio}
                    onChange={(e) => setPortfolio(e.target.value)}
                    placeholder="GitHub, Behance, etc."
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none text-sm text-slate-900 font-medium text-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest mb-2">WhatsApp Number / Link</label>
                <input 
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="e.g. https://wa.me/234..."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none text-sm text-slate-900 font-medium text-green-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest mb-2">Brief Description</label>
                <textarea 
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell others what you can teach them..."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none text-sm text-slate-900"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-4 py-3 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={loading}
                  className="flex-[2] bg-slate-900 hover:bg-slate-800 text-white px-4 py-3 rounded-xl text-sm font-bold shadow-lg transition-all active:scale-95 disabled:opacity-50"
                >
                  {loading ? "Saving..." : "Publish Skill"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}