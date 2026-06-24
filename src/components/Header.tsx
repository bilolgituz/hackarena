"use client";

import Link from "next/link";

export function Header() {
  return (
    <header className="flex justify-between items-center mb-8 border-b border-white/[0.08] pb-6 z-10 relative">
      <Link href="/" className="flex items-center gap-3">
        <div className="w-6 h-6 bg-orange rounded-sm flex items-center justify-center">
          <span className="text-black font-black text-[10px] tracking-tighter">H</span>
        </div>
        <h1 className="text-sm font-medium text-white tracking-tight">HackArena</h1>
        <span className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest">/ Console</span>
      </Link>
      <nav className="flex items-center gap-1">
        <Link
          href="/labs"
          className="text-[11px] font-medium text-zinc-400 hover:text-white transition-colors uppercase tracking-widest px-4 py-2 rounded-md"
        >
          Labs
        </Link>
        <Link
          href="/leaderboard"
          className="text-[11px] font-medium text-zinc-400 hover:text-white transition-colors uppercase tracking-widest px-4 py-2 rounded-md"
        >
          Leaderboard
        </Link>
      </nav>
    </header>
  );
}
