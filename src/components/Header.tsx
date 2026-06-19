"use client";

import { useState } from "react";
import { useAppContext } from "@/context/AppContext";

export function Header() {
  const { currentUser, timeLeft, logout, surrenderHackathon } = useAppContext();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (!currentUser) return null;

  const isAdmin = currentUser.role === 'admin';

  const handleLogoutClick = () => {
    if (isAdmin || currentUser.isSurrendered || currentUser.isFinished) {
      logout();
      return;
    }
    setShowLogoutConfirm(true);
  };

  const handleSurrender = () => {
    surrenderHackathon();
    logout();
  };

  return (
    <>
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 border-b border-white/[0.08] pb-6 z-10 relative gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-6 h-6 bg-orange rounded-sm flex items-center justify-center">
              <span className="text-black font-black text-[10px] tracking-tighter">H</span>
            </div>
            <h1 className="text-sm font-medium text-white tracking-tight">
              HackArena
            </h1>
            <span className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest">/ Console</span>
          </div>
          <p className="text-xs text-zinc-500 font-medium flex items-center gap-3">
            {isAdmin ? (
              <span className="text-white font-mono">admin</span>
            ) : (
              <span className="font-mono text-zinc-300">{currentUser.username}</span>
            )}
            <span className="text-zinc-700">·</span>
            <span className="text-zinc-500 text-[10px] uppercase tracking-widest">
              {isAdmin ? "Administrator" : "Participant"}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          {!isAdmin && (
            <div className="text-right bg-[#0a0a0a] px-5 py-3 rounded-lg border border-white/[0.08]">
              <div className={`text-xl font-mono font-medium tracking-tight ${timeLeft < 300 ? 'text-red-400' : 'text-white'}`}>
                <span className="text-[10px] mr-2 align-middle text-zinc-500 uppercase tracking-widest font-sans">Time</span>
                {formatTime(timeLeft)}
              </div>
              <div className="text-[10px] font-mono text-zinc-500 mt-1 uppercase tracking-widest">
                Score · <span className="text-white">{currentUser.score}</span> / 1000
              </div>
            </div>
          )}
          <button
            onClick={handleLogoutClick}
            className="px-4 py-2.5 bg-[#0a0a0a] hover:bg-orange hover:text-black text-zinc-300 border border-white/[0.08] hover:border-orange rounded-lg text-xs font-medium transition-all"
          >
            Chiqish
          </button>
        </div>
      </header>

      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[100] backdrop-blur-sm" onClick={(e) => { if (e.target === e.currentTarget) setShowLogoutConfirm(false); }} onKeyDown={(e) => { if (e.key === 'Escape') setShowLogoutConfirm(false); }}>
          <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-8 md:p-10 max-w-lg w-full mx-4 text-center shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="logout-title" tabIndex={-1}>
            <div className="w-12 h-12 mx-auto mb-6 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M5.07 19h13.86c1.54 0 2.5-1.67 1.73-3L13.73 4a2 2 0 00-3.46 0L3.34 16c-.77 1.33.19 3 1.73 3z" />
              </svg>
            </div>
            <h2 id="logout-title" className="text-2xl md:text-3xl font-semibold text-white mb-3 tracking-tight">
              Taslim bo'lasizmi?
            </h2>
            <p className="text-zinc-500 mb-8 text-sm leading-relaxed">
              Agar siz chiqsangiz, musobaqadagi natijangiz saqlanadi va siz boshqa ishtirokchilarning natijalarini kuzata olasiz.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="px-6 py-3 text-xs font-medium rounded-lg bg-orange text-black hover:bg-orange-light transition-all uppercase tracking-widest"
              >
                Yo'q, davom etaman
              </button>
              <button
                onClick={handleSurrender}
                className="px-6 py-3 text-xs font-medium rounded-lg bg-transparent border border-white/[0.08] text-zinc-300 hover:bg-white/[0.04] hover:text-white transition-all uppercase tracking-widest"
              >
                Ha, taslim bo'laman
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
