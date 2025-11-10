"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function Home() {
  const [totalCoins, setTotalCoins] = useState(0);

  useEffect(() => {
    const savedTotalCoins = localStorage.getItem("snakeTotalCoins");
    if (savedTotalCoins) {
      setTotalCoins(parseInt(savedTotalCoins));
    } else {
      // Preload with 500 coins for new users
      setTotalCoins(500);
      localStorage.setItem("snakeTotalCoins", "500");
    }
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#000000] pb-24">
      <main className="flex flex-col items-center justify-center gap-8 px-8 text-center relative">
        {/* Ambient glow effects */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#814AC8]/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-600/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        
        <div className="space-y-4 relative z-10">
          <h1 className="text-6xl sm:text-7xl md:text-8xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#814AC8] to-[#9D5FE0] drop-shadow-lg">
            🐍 Snake Game
          </h1>
          <p className="text-xl sm:text-2xl text-gray-400 drop-shadow">
            Collect coins and unlock exclusive deals
          </p>
        </div>

        {/* Total Coins Display */}
        <div className="relative z-10 bg-[#0D0D0D] backdrop-blur-sm border-2 border-[#222222] rounded-2xl px-8 py-6 shadow-2xl hover:border-[#814AC8] transition-all">
          <div className="flex items-center gap-4">
            <div className="text-5xl">🪙</div>
            <div className="text-left">
              <p className="text-sm text-gray-500 font-medium">Total Coins</p>
              <p className="text-4xl font-bold text-amber-400">{totalCoins.toLocaleString()}</p>
            </div>
          </div>
        </div>
        
        <Link
          href="/game"
          className="relative z-10 group px-12 py-6 text-2xl font-bold text-white bg-[#814AC8] rounded-xl shadow-2xl shadow-[#814AC8]/50 hover:shadow-[#814AC8]/70 transition-all duration-300 hover:scale-105 active:scale-95 hover:bg-[#9D5FE0]"
        >
          <span className="relative z-10">Play Now</span>
        </Link>

        <div className="relative z-10 mt-8 text-gray-500 text-sm sm:text-base space-y-2 bg-[#0D0D0D] backdrop-blur-sm rounded-xl px-6 py-4 border border-[#222222]">
          <p>🎮 Desktop: Use arrow keys to control</p>
          <p>📱 Mobile: Swipe or use on-screen buttons</p>
          <p className="text-amber-400/80">🪙 Earn 5 coins per food collected</p>
        </div>

        {/* Store Preview */}
        <Link
          href="/store"
          className="relative z-10 group w-full max-w-md bg-[#0D0D0D] border border-[#222222] rounded-xl p-6 hover:border-[#814AC8] transition-all"
        >
          <div className="flex items-center justify-between">
            <div className="text-left">
              <p className="text-lg font-bold text-white mb-1">🛒 Coupon Store</p>
              <p className="text-sm text-gray-500">Redeem coins for exclusive deals</p>
            </div>
            <div className="text-2xl text-gray-400 group-hover:text-[#814AC8] transition-colors">→</div>
          </div>
        </Link>
      </main>
    </div>
  );
}
