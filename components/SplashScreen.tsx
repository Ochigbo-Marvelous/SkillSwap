"use client";

import { motion } from "framer-motion";

export default function SplashScreen() {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-slate-950 text-white">
      {/* Logo with a gentle bounce */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <h1 className="text-4xl font-serif font-bold tracking-tight mb-2">
          SkillSwap
        </h1>
        <div className="h-1 w-8 bg-blue-600 mx-auto rounded-full" />
      </motion.div>

      {/* The Loading Bar */}
      <div className="mt-10 w-40 h-1 bg-slate-800 rounded-full overflow-hidden">
        <motion.div
          initial={{ x: "-100%" }}
          animate={{ x: "100%" }}
          transition={{ 
            duration: 1.5, 
            repeat: Infinity, 
            ease: "linear" 
          }}
          className="h-full w-full bg-blue-600"
        />
      </div>
      
      <p className="mt-4 text-[10px] font-medium text-slate-500 tracking-[0.2em] uppercase">
        Establishing Connection
      </p>
    </div>
  );
}