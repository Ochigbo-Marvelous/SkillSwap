"use client";

import { useState, useEffect } from "react";
import "./globals.css";
import SplashScreen from "@/components/SplashScreen";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    // We wait for 3 seconds, then hide the splash screen
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <html lang="en">
      <body className="antialiased">
        {showSplash ? <SplashScreen /> : children}
      </body>
    </html>
  );
}