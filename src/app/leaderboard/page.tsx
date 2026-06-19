"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAppContext, getLevel, LEVELS } from "@/context/AppContext";
import { Header } from "@/components/Header";
import { Trophy, Award, Target, Brain, Clock, Zap, Crown, Medal } from "lucide-react";

function formatDuration(ms: number): string {
  if (!ms || ms < 0) return '—';
  const sec = Math.floor(ms / 1000);
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${s.toString().padStart(2, '0')}s`;
}

export default function LeaderboardPage() {
  const router = useRouter();
  const { usersDb, currentUser, isLoaded } = useAppContext();
  const [tick, setTick] = useState(0);
  const [sortBy, setSortBy] = useState<'score' | 'speed' | 'flags'>('score');

  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (isLoaded && !currentUser) router.push('/');
  }, [currentUser, isLoaded, router]);

  const users = useMemo(() => {
    return Object.values(usersDb)
      .filter(u => u.role === 'user' && u.startTime)
      .sort((a, b) => {
        if (sortBy === 'score') {
          if (b.score !== a.score) return b.score - a.score;
          const aTime = (a.finishTime && a.startTime) ? (a.finishTime - a.startTime) : Infinity;
          const bTime = (b.finishTime && b.startTime) ? (b.finishTime - b.startTime) : Infinity;
          return aTime - bTime;
        }
        if (sortBy === 'speed') {
          // Tezlik: tugatgan vaqt (finishTime - startTime) ASC
          // Faqat tugatgan o'quvchilar
          const aDone = a.finishTime && a.startTime;
          const bDone = b.finishTime && b.startTime;
          if (aDone && !bDone) return -1;
          if (!aDone && bDone) return 1;
          if (!aDone && !bDone) return b.score - a.score;
          const aTime = a.finishTime! - a.startTime!;
          const bTime = b.finishTime! - b.startTime!;
          if (aTime !== bTime) return aTime - bTime;
          return b.score - a.score;
        }
        if (sortBy === 'flags') {
          const aFlags = (a.labFlags?.sql?.length || 0) + (a.labFlags?.xss?.length || 0) + (a.labFlags?.crypto?.length || 0) + (a.labFlags?.cmdi?.length || 0) + (a.labFlags?.lfi?.length || 0) + (a.labFlags?.idor?.length || 0);
          const bFlags = (b.labFlags?.sql?.length || 0) + (b.labFlags?.xss?.length || 0) + (b.labFlags?.crypto?.length || 0) + (b.labFlags?.cmdi?.length || 0) + (b.labFlags?.lfi?.length || 0) + (b.labFlags?.idor?.length || 0);
          if (bFlags !== aFlags) return bFlags - aFlags;
          return b.score - a.score;
        }
        return 0;
      });
  }, [usersDb, sortBy]);

  if (!isLoaded || !currentUser) return (
    <div className="min-h-screen flex items-center justify-center bg-black">
      <div className="w-8 h-8 border-2 border-white/[0.1] border-t-white rounded-full animate-spin" />
    </div>
  );

  const myRank = users.findIndex(u => u.username === currentUser.username) + 1;
  const myUser = users.find(u => u.username === currentUser.username);

  return (
    <div className="min-h-screen bg-black">
      <div className="max-w-5xl mx-auto p-3 md:p-6">
        <Header />
        <div className="mt-4 flex items-center justify-between flex-wrap gap-2">
          <button
            onClick={() => router.push('/dashboard')}
            className="text-xs text-zinc-500 hover:text-white font-mono uppercase tracking-widest flex items-center gap-2"
          >
            ← Boshqaruv paneliga
          </button>
          <div className="flex items-center gap-1 bg-white/[0.04] border border-white/[0.08] rounded-md p-0.5">
            {[
              { id: 'score', label: 'Ball', icon: Trophy },
              { id: 'speed', label: 'Tezlik', icon: Zap },
              { id: 'flags', label: 'Bayroqlar', icon: Target },
            ].map(t => {
              const Icon = t.icon;
              const active = sortBy === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setSortBy(t.id as any)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-[10px] font-mono uppercase tracking-widest transition-all ${
                    active ? 'bg-orange text-black' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Icon size={11} /> {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-5 md:p-7 mt-4">
          <div className="flex items-center gap-3 mb-1">
            <Trophy size={22} className="text-white" />
            <h1 className="text-xl md:text-2xl font-semibold text-white tracking-tight">TARIX TAHTASI</h1>
          </div>
          <p className="text-zinc-500 text-[11px] font-mono mb-5">
            {sortBy === 'score' && "Eng yuqori ball to'plagan o'quvchilar · Maksimum: 1000 ball"}
            {sortBy === 'speed' && "Eng tez tugatgan o'quvchilar · Vaqt bo'yicha tartiblangan"}
            {sortBy === 'flags' && "Eng ko'p bayroq topgan o'quvchilar"}
          </p>

          {/* Podium - Top 3 */}
          {users.length >= 3 && (
            <div className="grid grid-cols-3 gap-2 md:gap-3 mb-5">
              {users.slice(0, 3).map((u, i) => {
                const isMe = u.username === currentUser.username;
                const ranks = [
                  { icon: Crown, height: 'h-32 md:h-40', color: 'bg-orange text-black', label: '1-OʻRIN' },
                  { icon: Medal, height: 'h-24 md:h-32', color: 'bg-white/[0.12] text-white', label: '2-OʻRIN' },
                  { icon: Medal, height: 'h-20 md:h-28', color: 'bg-white/[0.08] text-white', label: '3-OʻRIN' },
                ];
                const rank = ranks[i];
                const Icon = rank.icon;
                const duration = u.finishTime && u.startTime ? u.finishTime - u.startTime : null;
                return (
                  <div key={u.username} className={`flex flex-col items-center justify-end ${rank.height} bg-white/[0.03] border border-white/[0.06] rounded-xl p-3 transition-all ${isMe ? 'ring-2 ring-white/40' : ''}`}>
                    <Icon size={i === 0 ? 24 : 18} className="text-white mb-2" />
                    <div className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 mb-1">{rank.label}</div>
                    <div className="text-sm font-mono text-white font-medium truncate max-w-full mb-1">{u.username}</div>
                    <div className="text-xl md:text-2xl text-white font-mono font-semibold">{u.score}</div>
                    {duration !== null && (
                      <div className="text-[10px] text-zinc-500 font-mono mt-1 flex items-center gap-1">
                        <Clock size={9} />{formatDuration(duration)}
                      </div>
                    )}
                    {isMe && <div className="text-[9px] bg-orange text-black font-mono px-1.5 py-0.5 rounded mt-1.5">SIZ</div>}
                  </div>
                );
              })}
            </div>
          )}

          {/* Sizning o'rningiz - sticky panel */}
          {myUser && (
            <div className="bg-white/[0.04] border border-white/[0.1] rounded-xl p-3 mb-3 flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-orange text-black rounded-md flex items-center justify-center text-sm font-mono font-semibold">
                  {myRank || '—'}
                </div>
                <div>
                  <div className="text-sm text-white font-mono">Sizning o'rningiz</div>
                  <div className="text-[10px] text-zinc-500 font-mono">{myUser?.username} · {myUser?.score}/1000 ball</div>
                </div>
              </div>
              <div className="ml-auto flex items-center gap-3 text-[10px] text-zinc-500 font-mono">
                {myUser?.finishTime && myUser?.startTime && (
                  <span className="flex items-center gap-1 text-zinc-400">
                    <Clock size={10} />{formatDuration(myUser.finishTime - myUser.startTime)}
                  </span>
                )}
                <span>{getLevel(myUser?.score || 0).name}</span>
              </div>
            </div>
          )}
        </div>

        <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-2xl overflow-hidden mt-3">
          {users.length === 0 ? (
            <div className="p-8 text-center text-zinc-600 text-sm font-mono">Hozircha hech kim yo'q</div>
          ) : (
            <div>
              <div className="grid grid-cols-12 gap-2 px-3 md:px-4 py-2 text-[10px] font-mono text-zinc-500 uppercase tracking-widest border-b border-white/[0.06] bg-black/40">
                <div className="col-span-1">#</div>
                <div className="col-span-4">Foydalanuvchi</div>
                <div className="col-span-3 hidden md:block">Bayroqlar / Quiz</div>
                <div className="col-span-2 hidden md:block">Vaqt</div>
                <div className="col-span-2 md:col-span-2 text-right">Ball</div>
              </div>
              {users.map((u, i) => {
                const isMe = u.username === currentUser.username;
                const level = getLevel(u.score);
                const totalFlags = (u.labFlags?.sql?.length || 0) + (u.labFlags?.xss?.length || 0) + (u.labFlags?.crypto?.length || 0) + (u.labFlags?.cmdi?.length || 0) + (u.labFlags?.lfi?.length || 0) + (u.labFlags?.idor?.length || 0);
                const duration = u.finishTime && u.startTime ? u.finishTime - u.startTime : null;
                return (
                  <div
                    key={u.username}
                    className={`grid grid-cols-12 gap-2 items-center px-3 md:px-4 py-3 border-b border-white/[0.04] last:border-0 transition-colors ${
                      isMe ? 'bg-white/[0.04]' : 'hover:bg-white/[0.02]'
                    }`}
                  >
                    <div className="col-span-1">
                      <div className={`w-7 h-7 rounded-md flex items-center justify-center text-xs font-mono shrink-0 ${
                        i === 0 ? 'bg-white text-black font-medium' :
                        i === 1 ? 'bg-white/[0.15] text-white' :
                        i === 2 ? 'bg-white/[0.08] text-white' :
                        'bg-white/[0.04] text-zinc-500 border border-white/[0.06]'
                      }`}>
                        {i + 1}
                      </div>
                    </div>
                    <div className="col-span-4 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="text-sm text-white truncate font-mono">{u.username}</span>
                        {isMe && <span className="bg-orange text-black text-[8px] font-mono px-1 py-0.5 rounded shrink-0">SIZ</span>}
                      </div>
                      <div className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest">{level.name}</div>
                    </div>
                    <div className="col-span-3 hidden md:flex items-center gap-3 text-[10px] text-zinc-500 font-mono">
                      <span className="flex items-center gap-1">
                        <Brain size={10} />{Object.keys(u.quizAnswers).length}/40
                      </span>
                      <span className="flex items-center gap-1">
                        <Target size={10} />{totalFlags}/18
                      </span>
                    </div>
                    <div className="col-span-2 hidden md:block text-[10px] text-zinc-500 font-mono">
                      {duration !== null ? (
                        <span className="flex items-center gap-1">
                          <Clock size={9} />{formatDuration(duration)}
                        </span>
                      ) : u.startTime ? (
                        <span className="text-zinc-600">
                          {Math.floor((Date.now() - u.startTime) / 60000)}m
                        </span>
                      ) : '—'}
                    </div>
                    <div className="col-span-7 md:col-span-2 text-right">
                      <div className="text-base md:text-lg text-white font-mono font-medium">{u.score}</div>
                      <div className="text-[9px] text-zinc-600 font-mono">/ 1000</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Levels Legend */}
        <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-4 mt-3">
          <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-2">Darajalar tizimi</div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {LEVELS.map(l => (
              <div key={l.en} className="bg-black/40 border border-white/[0.04] rounded p-2 text-center">
                <div className="text-[10px] sm:text-[11px] font-mono text-white">{l.en}</div>
                <div className="text-[9px] text-zinc-500 font-mono mt-0.5">{l.min}-{l.max === 1000 ? '1000' : l.max}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
