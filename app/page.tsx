"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // This tells the browser: "The moment this page loads, 
    // immediately send the user to the /signup page."
    router.push("/signup");
  }, [router]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      {/* This is a tiny fallback message in case the teleport is slow */}
      <p className="text-slate-400 text-sm animate-pulse font-serif">
        Entering Academy...
      </p>
    </div>
  );
}