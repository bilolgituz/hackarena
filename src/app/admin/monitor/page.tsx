"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import { Header } from "@/components/Header";
import { Activity, Radio, Users, Eye, Pause, Play, Trash2, RefreshCw, Clock, Zap, Award, Shield, Target, TrendingUp, Crown, Medal, Timer, Trophy } from "lucide-react";

interface ActivityEvent {
  id: number;
  ts: number;
  username: string;
  action: string;
  details: string;
}

const ACTION_LABELS: Record<string, { label: string; color: string; icon: string }> = {
  login: { label: 'Tizimga kirdi', color: 'text-white', icon: '→' },
  logout: { label: 'Chiqdi', color: 'text-zinc-500', icon: '←' },
  quiz_correct: { label: 'Quiz to\'g\'ri', color: 'text-white', icon: '✓' },
  quiz_wrong: { label: 'Quiz noto\'g\'ri', color: 'text-zinc-500', icon: '✗' },
  flag_found: { label: 'Bayroq topdi', color: 'text-white', icon: '★' },
  lab_completed: { label: 'Lab yakunladi', color: 'text-white', icon: '◆' },
  finished: { label: 'Tugatdi', color: 'text-zinc-300', icon: '■' },
  surrendered: { label: 'Taslim bo\'ldi', color: 'text-zinc-500', icon: '⏏' },
  blocked: { label: 'Bloklandi', color: 'text-zinc-500', icon: '⊘' },
  created: { label: 'Yaratildi', color: 'text-zinc-400', icon: '+' },
  hackathon_started: { label: 'Boshladi', color: 'text-white', icon: '▶' },
  hackathon_stopped: { label: 'Tugatdi (admin)', color: 'text-zinc-400', icon: '⏹' },
};

function formatDuration(ms: number): string {
  if (!ms || ms < 0) return '—';
  const sec = Math.floor(ms / 1000);
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${s.toString().padStart(2, '0')}s`;
}

export default function AdminMonitorPage() {
  const router = useRouter();
  const { currentUser, usersDb, isLoaded } = useAppContext();
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [paused, setPaused] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<number>(0);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!isLoaded) return;
    if (!currentUser || currentUser.role !== 'admin') router.push('/');
  }, [currentUser, isLoaded, router]);

  // Poll every 1 second
  useEffect(() => {
    if (!currentUser || currentUser.role !== 'admin') return;
    if (paused) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/activity?since=${lastUpdate}`, {
          headers: { 'x-admin-token': 'cyberadmin2026' },
          cache: 'no-store',
        });
        if (res.ok) {
          const data = await res.json();
          if (data.events && data.events.length > 0) {
            setEvents(prev => [...data.events.reverse(), ...prev].slice(0, 100));
          }
          if (data.latest) setLastUpdate(data.latest);
        }
      } catch {}
      setTick(t => t + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [currentUser, paused, lastUpdate]);

  if (!isLoaded || !currentUser || currentUser.role !== 'admin') return (
    <div className="min-h-screen flex items-center justify-center bg-black">
      <div className="w-8 h-8 border-2 border-orange/[0.1] border-t-orange rounded-full animate-spin" />
    </div>
  );

  const allUsers = Object.values(usersDb).filter(u => u.role === 'user');
  const activeUsers = allUsers.filter(u => u.startTime && !u.isFinished && !u.isBlocked);
  const sortedUsers = [...allUsers].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const aTime = (a.finishTime && a.startTime) ? (a.finishTime - a.startTime) : Infinity;
    const bTime = (b.finishTime && b.startTime) ? (b.finishTime - b.startTime) : Infinity;
    return aTime - bTime;
  });

  // Eng tez ishlagan 5 ta
  const fastest = [...allUsers]
    .filter(u => u.finishTime && u.startTime)
    .sort((a, b) => (a.finishTime! - a.startTime!) - (b.finishTime! - b.startTime!))
    .slice(0, 5);

  const clearLog = async () => {
    if (!confirm('Barcha activity log\'ni tozalashni xohlaysizmi?')) return;
    await fetch('/api/activity', {
      method: 'DELETE',
      headers: { 'x-admin-token': 'cyberadmin2026' },
    });
    setEvents([]);
  };

  const timeAgo = (ts: number) => {
    const sec = Math.floor((Date.now() - ts) / 1000);
    if (sec < 5) return 'hozir';
    if (sec < 60) return `${sec}s oldin`;
    if (sec < 3600) return `${Math.floor(sec / 60)}m oldin`;
    return `${Math.floor(sec / 3600)}h oldin`;
  };

  return (
    <div className="min-h-screen bg-black">
      <div className="max-w-7xl mx-auto p-3 md:p-6">
        <Header />
        <div className="mt-4 mb-4 flex items-center gap-3 flex-wrap">
          <button
            onClick={() => router.push('/dashboard')}
            className="text-sm text-zinc-500 hover:text-white font-medium transition-colors flex items-center gap-2 font-mono uppercase tracking-widest"
          >
            ← Boshqaruv paneliga
          </button>
        </div>

        <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-5 md:p-6 mb-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange rounded-lg flex items-center justify-center">
                <Radio size={18} className="text-black" />
              </div>
              <div>
                <h1 className="text-lg md:text-xl font-semibold text-white tracking-tight">LIVE MONITOR</h1>
                <p className="text-zinc-500 text-[11px] font-mono mt-0.5">
                  {paused ? '⏸ To\'xtatilgan' : '🟢 Har soniyada yangilanadi'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPaused(!paused)}
                className="bg-white/[0.04] border border-white/[0.1] hover:border-white/[0.2] text-white text-xs font-mono uppercase tracking-widest px-3 py-2 rounded-md flex items-center gap-1.5"
              >
                {paused ? <><Play size={12} /> Davom ettirish</> : <><Pause size={12} /> Pauza</>}
              </button>
              <button
                onClick={clearLog}
                className="bg-white/[0.04] border border-white/[0.1] hover:border-white/[0.2] text-zinc-400 hover:text-white text-xs font-mono uppercase tracking-widest px-3 py-2 rounded-md flex items-center gap-1.5"
              >
                <Trash2 size={12} /> Tozalash
              </button>
            </div>
          </div>
        </div>

        {/* Live stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
          <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-xl p-4">
            <div className="text-2xl font-semibold text-white font-mono flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-orange animate-pulse"></span>
              {activeUsers.length}
            </div>
            <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-0.5">FAOL</div>
          </div>
          <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-xl p-4">
            <div className="text-2xl font-semibold text-white font-mono">{allUsers.filter(u => u.isFinished).length}</div>
            <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-0.5">TUGATGAN</div>
          </div>
          <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-xl p-4">
            <div className="text-2xl font-semibold text-white font-mono">{events.length}</div>
            <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-0.5">VOQEALAR</div>
          </div>
          <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-xl p-4">
            <div className="text-2xl font-semibold text-white font-mono">{allUsers.length}</div>
            <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-0.5">JAMI</div>
          </div>
          <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-xl p-4">
            <div className="text-2xl font-semibold text-white font-mono flex items-center gap-1.5">
              <Zap size={16} />
              {activeUsers.filter(u => (u.lastActive || 0) > Date.now() - 30000).length}
            </div>
            <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-0.5">30s ICHIDA</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Live Ranking */}
          <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3 pb-3 border-b border-white/[0.06]">
              <Trophy size={14} className="text-white" />
              <h2 className="text-sm font-semibold text-white">JONLI REYTING</h2>
              <span className="ml-auto text-[10px] text-zinc-500 font-mono">{sortedUsers.length} ta</span>
            </div>
            <div className="space-y-1.5 max-h-[500px] overflow-y-auto pr-1">
              {sortedUsers.slice(0, 15).map((u, i) => {
                const isActive = u.startTime && !u.isFinished && !u.isBlocked;
                const duration = u.finishTime && u.startTime ? u.finishTime - u.startTime : null;
                const isOnline = isActive && (u.lastActive || 0) > Date.now() - 60000;
                return (
                  <div key={u.username} className={`bg-black/40 border rounded-md p-2.5 transition-all ${
                    i < 3 ? 'border-white/[0.15]' : 'border-white/[0.04]'
                  }`}>
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-5 h-5 rounded flex items-center justify-center text-[9px] font-mono shrink-0 ${
                        i === 0 ? 'bg-orange text-black font-medium' :
                        i === 1 ? 'bg-white/[0.15] text-white' :
                        i === 2 ? 'bg-white/[0.08] text-white' :
                        'bg-white/[0.04] text-zinc-500 border border-white/[0.06]'
                      }`}>
                        {i + 1}
                      </div>
                      {i === 0 && <Crown size={11} className="text-orange" />}
                      {i === 1 && <Medal size={11} className="text-zinc-300" />}
                      {i === 2 && <Medal size={11} className="text-zinc-500" />}
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        isOnline ? 'bg-orange animate-pulse' : isActive ? 'bg-zinc-500' : 'bg-zinc-800'
                      }`}></span>
                      <span className="text-white text-xs font-mono font-medium truncate flex-1">{u.username}</span>
                      <span className="text-[10px] text-zinc-500 font-mono shrink-0">{u.score}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[9px] text-zinc-500 font-mono pl-7 flex-wrap">
                      <span>
                        {u.labsSolved.sql ? '✓SQL' : '·SQL'} {u.labsSolved.xss ? '✓XSS' : '·XSS'} {u.labsSolved.crypto ? '✓KRT' : '·KRT'} {u.labsSolved.cmdi ? '✓CMD' : '·CMD'} {u.labsSolved.lfi ? '✓LFI' : '·LFI'} {u.labsSolved.idor ? '✓IDR' : '·IDR'}
                      </span>
                      <span>Q:{Object.keys(u.quizAnswers).length}/40</span>
                      {duration !== null && (
                        <span className="text-zinc-400 flex items-center gap-0.5">
                          <Timer size={8} />{formatDuration(duration)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Activity Feed */}
          <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3 pb-3 border-b border-white/[0.06]">
              <Activity size={14} className="text-white" />
              <h2 className="text-sm font-semibold text-white">VOQEALAR JURNALI</h2>
              <span className="ml-auto text-[10px] text-zinc-500 font-mono">{events.length} ta</span>
            </div>
            <div className="space-y-1.5 max-h-[500px] overflow-y-auto pr-1">
              {events.length === 0 ? (
                <p className="text-zinc-600 text-xs font-mono text-center py-8">Hozircha voqealar yo'q. O'quvchilar tizimga kirishini kuting.</p>
              ) : (
                events.map(e => {
                  const meta = ACTION_LABELS[e.action] || { label: e.action, color: 'text-zinc-500', icon: '·' };
                  let details: any = {};
                  try { details = JSON.parse(e.details || '{}'); } catch {}
                  return (
                    <div key={e.id} className="bg-black/40 border border-white/[0.04] rounded-md p-2.5 flex items-start gap-2.5 text-xs hover:border-white/[0.1] transition-colors">
                      <span className={`${meta.color} font-mono text-sm shrink-0 w-4`}>{meta.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                          <span className="text-white font-medium font-mono">{e.username}</span>
                          <span className={`${meta.color} text-[10px] font-mono uppercase tracking-widest`}>{meta.label}</span>
                        </div>
                        {Object.keys(details).length > 0 && (
                          <div className="text-[10px] text-zinc-600 font-mono truncate">
                            {Object.entries(details).map(([k, v]) => `${k}=${v}`).join(' · ')}
                          </div>
                        )}
                      </div>
                      <span className="text-[10px] text-zinc-600 font-mono shrink-0">{timeAgo(e.ts)}</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Live Student Status + Speed */}
          <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3 pb-3 border-b border-white/[0.06]">
              <Eye size={14} className="text-white" />
              <h2 className="text-sm font-semibold text-white">O'QUVCHILAR HOLATI</h2>
              <span className="ml-auto text-[10px] text-zinc-500 font-mono">{activeUsers.length} faol</span>
            </div>
            <div className="space-y-1.5 max-h-[500px] overflow-y-auto pr-1">
              {sortedUsers.slice(0, 20).map(u => {
                const isActive = u.startTime && !u.isFinished && !u.isBlocked;
                const isOnline = isActive && (u.lastActive || 0) > Date.now() - 60000;
                const duration = u.finishTime && u.startTime ? u.finishTime - u.startTime : null;
                return (
                  <div key={u.username} className="bg-black/40 border border-white/[0.04] rounded-md p-2.5">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        isOnline ? 'bg-orange animate-pulse' : isActive ? 'bg-zinc-500' : 'bg-zinc-800'
                      }`}></span>
                      <span className="text-white text-xs font-mono font-medium truncate flex-1">{u.username}</span>
                      <span className="text-[10px] text-zinc-500 font-mono shrink-0">{u.score}/1000</span>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-zinc-500 font-mono pl-3.5 flex-wrap">
                      <span>
                        {u.labsSolved.sql ? '✓SQL' : '·SQL'} {u.labsSolved.xss ? '✓XSS' : '·XSS'} {u.labsSolved.crypto ? '✓KRT' : '·KRT'} {u.labsSolved.cmdi ? '✓CMD' : '·CMD'} {u.labsSolved.lfi ? '✓LFI' : '·LFI'} {u.labsSolved.idor ? '✓IDR' : '·IDR'}
                      </span>
                      <span>Q:{Object.keys(u.quizAnswers).length}/40</span>
                      {duration !== null && <span className="text-zinc-400 flex items-center gap-0.5"><Timer size={8} />{formatDuration(duration)}</span>}
                    </div>
                    {u.currentActivity && u.currentActivity !== 'kutmoqda' && (
                      <div className="text-[10px] text-zinc-600 font-mono pl-3.5 mt-0.5 truncate">
                        ▸ {u.currentActivity}
                      </div>
                    )}
                    {u.isBlocked && <div className="text-[10px] text-zinc-500 font-mono pl-3.5 mt-0.5">🚫 BLOKLANGAN</div>}
                    {u.isFinished && !u.isBlocked && duration !== null && (
                      <div className="text-[10px] text-zinc-400 font-mono pl-3.5 mt-0.5">✓ TUGATDI · {formatDuration(duration)}</div>
                    )}
                    {u.isFinished && !u.isBlocked && duration === null && (
                      <div className="text-[10px] text-zinc-500 font-mono pl-3.5 mt-0.5">✓ TUGATDI</div>
                    )}
                  </div>
                );
              })}
            </div>

            {fastest.length > 0 && (
              <div className="mt-4 pt-3 border-t border-white/[0.06]">
                <div className="flex items-center gap-2 mb-2">
                  <Zap size={12} className="text-white" />
                  <h3 className="text-[10px] font-mono text-white uppercase tracking-widest">ENG TEZ ISHLAGAN</h3>
                </div>
                <div className="space-y-1">
                  {fastest.map((u, i) => (
                    <div key={u.username} className="flex items-center gap-2 text-[10px] font-mono">
                      <span className="w-4 text-zinc-500 shrink-0">#{i + 1}</span>
                      <span className="text-white truncate flex-1">{u.username}</span>
                      <span className="text-zinc-500 shrink-0">{formatDuration(u.finishTime! - u.startTime!)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
