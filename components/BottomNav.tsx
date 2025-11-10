"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function BottomNav() {
  const pathname = usePathname();

  // Don't show on game pages for better gaming experience
  if (pathname === "/game" || pathname === "/flappy") {
    return null;
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[#0D0D0D] backdrop-blur-md border-t border-[#222222] shadow-2xl" style={{ zIndex: 9999 }}>
      <div className="max-w-lg mx-auto flex justify-around items-center h-20 px-4 safe-area-inset-bottom">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center flex-1 h-full transition-all ${
            pathname === "/"
              ? "text-[#814AC8] scale-110"
              : "text-gray-500 hover:text-gray-300"
          }`}
        >
          <span className="text-3xl mb-1">🏠</span>
          <span className="text-xs font-semibold">Home</span>
        </Link>

        <Link
          href="/store"
          className={`flex flex-col items-center justify-center flex-1 h-full transition-all ${
            pathname === "/store"
              ? "text-[#814AC8] scale-110"
              : "text-gray-500 hover:text-gray-300"
          }`}
        >
          <span className="text-3xl mb-1">🛒</span>
          <span className="text-xs font-semibold">Store</span>
        </Link>
      </div>
    </nav>
  );
}
