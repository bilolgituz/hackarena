"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppContext, getLevel, getProgressToNext, LEVELS } from "@/context/AppContext";
import { Header } from "@/components/Header";
import { motion } from "framer-motion";

function formatDuration(ms: number): string {
  if (!ms || ms < 0) return '—';
  const sec = Math.floor(ms / 1000);
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${s.toString().padStart(2, '0')}s`;
}
import {
  Database, Code, Binary, Brain, Play, CheckCircle2, Lock, Clock, Trophy, Zap,
  Users, Shield, LogOut, Radio, UserPlus, Trash2, Activity,
  ChevronRight, Target, Award, Power, Square, Copy, Check, KeyRound, Terminal, FolderOpen, Search
} from "lucide-react";

const LABS = [
  {
    id: 'sql' as const,
    title: 'SQL INJECTION',
    desc: 'Veb-ilovalardagi ma\'lumotlar bazasiga hujum qilishni o\'rganing',
    pts: 250,
    flags: 3,
    icon: Database,
    color: 'white',
    hints: ['Login bypass', 'UNION attack', 'Yashirin jadval'],
  },
  {
    id: 'xss' as const,
    title: 'XSS (Cross-Site Scripting)',
    desc: 'Stored XSS orqali cookie o\'g\'irlash texnikasini o\'zlashtiring',
    pts: 250,
    flags: 2,
    icon: Code,
    color: 'white',
    hints: ['Stored XSS', 'Reflected XSS'],
  },
  {
    id: 'crypto' as const,
    title: 'KRIPTOGRAFIK SHAKLLAR',
    desc: 'Base64, Hex, ROT13, Caesar shifrlarini yengib o\'ting',
    pts: 200,
    flags: 4,
    icon: Binary,
    color: 'white',
    hints: ['Base64', 'Hex', 'ROT13', 'Caesar'],
  },
  {
    id: 'cmdi' as const,
    title: 'COMMAND INJECTION',
    desc: 'Operatsion tizim buyruqlarini bajarish zaifligini o\'rganing',
    pts: 80,
    flags: 3,
    icon: Terminal,
    color: 'white',
    hints: ['Pipe orqali buyruq', 'Background execution', 'Chained commands'],
  },
  {
    id: 'lfi' as const,
    title: 'FILE INCLUSION (LFI)',
    desc: 'Path traversal orqali maxfiy fayllarni o\'qishni o\'rganing',
    pts: 80,
    flags: 3,
    icon: FolderOpen,
    color: 'white',
    hints: ['Directory traversal', 'Null byte', 'PHP wrapper'],
  },
  {
    id: 'idor' as const,
    title: 'IDOR',
    desc: 'Insecure Direct Object Reference zaifligini aniqlang',
    pts: 80,
    flags: 3,
    icon: Search,
    color: 'white',
    hints: ['ID o\'zgartirish', 'Parameter manipulation', 'Access control'],
  },
];

export default function DashboardPage() {
  const router = useRouter();
  const { currentUser, usersDb, timeLeft, isLoaded, finishHackathon, surrenderHackathon, logout } = useAppContext();

  useEffect(() => {
    if (isLoaded && !currentUser) router.push('/');
  }, [currentUser, isLoaded, router]);

  if (!isLoaded) return (
    <div className="min-h-screen flex items-center justify-center bg-black">
      <div className="w-8 h-8 border-2 border-white/[0.1] border-t-white rounded-full animate-spin" />
    </div>
  );

  if (!currentUser) return null;

  // ==================== STUDENT VIEW ====================
  if (currentUser.role === 'user') {
    return <StudentDashboard />;
  }

  // ==================== ADMIN VIEW ====================
  return <AdminDashboard />;
}

function StudentDashboard() {
  const router = useRouter();
  const { currentUser, usersDb, timeLeft, finishHackathon, surrenderHackathon, logout, hackathonConfig } = useAppContext();
  if (!currentUser) return null;

  const u = currentUser;
  const score = u.score || 0;
  const level = getLevel(score);
  const progress = getProgressToNext(score);
  const answeredQuiz = Object.keys(u.quizAnswers).length;
  const correctQuiz = Object.values(u.quizAnswers).filter(Boolean).length;
  const flagsFound = (u.labFlags?.sql?.length || 0) + (u.labFlags?.xss?.length || 0) + (u.labFlags?.crypto?.length || 0) + (u.labFlags?.cmdi?.length || 0) + (u.labFlags?.lfi?.length || 0) + (u.labFlags?.idor?.length || 0);
  const totalFlags = 3 + 2 + 4 + 3 + 3 + 3;
  const labsCompleted = (u.labsSolved?.sql ? 1 : 0) + (u.labsSolved?.xss ? 1 : 0) + (u.labsSolved?.crypto ? 1 : 0) + (u.labsSolved?.cmdi ? 1 : 0) + (u.labsSolved?.lfi ? 1 : 0) + (u.labsSolved?.idor ? 1 : 0);
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const allUsers = Object.values(usersDb).filter(x => x.role === 'user' && x.startTime);
  const myRank = allUsers.sort((a, b) => b.score - a.score).findIndex(x => x.username === u.username) + 1;

  const isHackathonActive = hackathonConfig.status === 'active';
  const isHackathonStopped = hackathonConfig.status === 'stopped';
  const isHackathonWaiting = hackathonConfig.status === 'waiting';

  return (
    <div className="min-h-screen bg-black">
      <div className="max-w-6xl mx-auto p-3 md:p-6">
        <Header />

        {/* Hackathon Status Banner */}
        {!isHackathonActive && !u.isFinished && (
          <div className={`mt-4 rounded-2xl p-4 border ${
            isHackathonStopped
              ? 'bg-white/[0.04] border-white/[0.15]'
              : 'bg-white/[0.02] border-white/[0.08]'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`w-1.5 h-1.5 rounded-full ${isHackathonStopped ? 'bg-white' : 'bg-zinc-500 animate-pulse'}`}></div>
              <div>
                <div className="text-sm font-medium text-white">
                  {isHackathonStopped ? '🔴 Musobaqa tugatildi' : '⏳ Musobaqa hali boshlanmagan'}
                </div>
                <p className="text-zinc-500 text-[11px] font-mono mt-0.5">
                  {isHackathonStopped
                    ? 'Admin tomonidan yakunlangan. Natijalaringiz saqlandi.'
                    : 'Admin "Boshlash" tugmasini bosgach siz topshiriqlarni bajara boshlay olasiz.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Top Hero */}
        <motion.div
          className="mt-4 bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-5 md:p-7 relative overflow-hidden"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-start gap-4 flex-wrap">
              <div className="w-12 h-12 md:w-14 md:h-14 bg-orange rounded-xl flex items-center justify-center shrink-0">
              <Trophy className="text-black" size={22} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Xush kelibsiz</div>
              <h1 className="text-lg md:text-2xl font-semibold text-white tracking-tight mt-0.5 truncate">{u.username}</h1>
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <span className="bg-orange text-black px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest rounded font-medium">{level.en}</span>
                <span className="text-zinc-500 text-[10px] font-mono">·</span>
                <span className="text-zinc-400 text-[10px] font-mono uppercase tracking-widest">{level.name}</span>
                <span className="text-zinc-500 text-[10px] font-mono">·</span>
                <span className="text-zinc-500 text-[10px] font-mono">#{myRank > 0 ? myRank : '-'} o'rin</span>
              </div>
            </div>
            <div className="flex flex-col items-end">
              <div className="text-3xl md:text-4xl font-semibold text-white font-mono">{score}<span className="text-zinc-600 text-xl">/1000</span></div>
              <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-0.5">ball</div>
            </div>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Keyingi darajagacha</span>
              <span className="text-[10px] font-mono text-zinc-400">{progress.next ? `${progress.next.min - score} ball qoldi` : 'MAX daraja'}</span>
            </div>
            <div className="h-1.5 bg-white/[0.04] rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-orange"
                initial={{ width: 0 }}
                animate={{ width: `${progress.percent}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            </div>
            <div className="grid grid-cols-5 gap-1 mt-3">
              {LEVELS.map((l, i) => (
                <div key={i} className={`h-1 rounded-full ${
                  score >= l.min ? 'bg-orange' : 'bg-white/[0.05]'
                }`}></div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
          <StatCard label="Vaqt" value={`${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`} icon={Clock} />
          <StatCard label="Quiz" value={`${correctQuiz}/${answeredQuiz}`} sub={`40 ta savoldan`} icon={Brain} />
          <StatCard label="Bayroqlar" value={`${flagsFound}/${totalFlags}`} icon={Target} />
          <StatCard label="Lablar" value={`${labsCompleted}/6`} icon={Award} />
        </div>

        {/* Labs & Quiz Grid */}
        <div className="mt-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-white tracking-widest uppercase font-mono">Topshiriqlar</h2>
            <span className="text-[10px] font-mono text-zinc-500">6 ta lab + 1 ta quiz = 1000 ball</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {LABS.map((lab, i) => {
              const Icon = lab.icon;
              const labState = u.labsSolved?.[lab.id];
              const flagCount = u.labFlags?.[lab.id]?.length || 0;
              const isCompleted = labState && flagCount === lab.flags;
              return (
                <motion.button
                  key={lab.id}
                  onClick={() => router.push(`/labs/${lab.id}`)}
                  disabled={u.isFinished}
                  className="bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-5 text-left hover:border-white/[0.2] transition-all group disabled:opacity-50"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-10 h-10 bg-white/[0.04] border border-white/[0.08] rounded-lg flex items-center justify-center shrink-0 group-hover:bg-white/[0.08] transition-colors">
                      <Icon size={18} className="text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Lab {i + 1}</span>
                        {isCompleted ? <CheckCircle2 size={12} className="text-white" /> : flagCount > 0 ? <Zap size={12} className="text-white" /> : <Lock size={11} className="text-zinc-700" />}
                      </div>
                      <h3 className="text-sm font-semibold text-white tracking-tight">{lab.title}</h3>
                    </div>
                    <ChevronRight size={16} className="text-zinc-600 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <p className="text-xs text-zinc-500 leading-relaxed mb-3">{lab.desc}</p>
                  <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-500 flex-wrap">
                    <span className="bg-white/[0.04] border border-white/[0.06] px-1.5 py-0.5 rounded">{lab.pts} ball</span>
                    <span className="bg-white/[0.04] border border-white/[0.06] px-1.5 py-0.5 rounded">{flagCount}/{lab.flags} bayroq</span>
                    {isCompleted && <span className="bg-orange text-black px-1.5 py-0.5 rounded font-medium">YAKUNLADI</span>}
                  </div>
                </motion.button>
              );
            })}

            <motion.button
              onClick={() => router.push('/quiz')}
              disabled={u.isFinished}
              className="bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-5 text-left hover:border-white/[0.2] transition-all group disabled:opacity-50"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 bg-white/[0.04] border border-white/[0.08] rounded-lg flex items-center justify-center shrink-0 group-hover:bg-white/[0.08] transition-colors">
                  <Brain size={18} className="text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Test</span>
                    {answeredQuiz >= 40 ? <CheckCircle2 size={12} className="text-white" /> : <Lock size={11} className="text-zinc-700" />}
                  </div>
                  <h3 className="text-sm font-semibold text-white tracking-tight">KIBERXAVFSIZLIK QUIZ</h3>
                </div>
                <ChevronRight size={16} className="text-zinc-600 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
              </div>
              <p className="text-xs text-zinc-500 leading-relaxed mb-3">SQL, XSS, kriptografiya va boshqa mavzularda 40 ta savol</p>
              <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-500 flex-wrap">
                <span className="bg-white/[0.04] border border-white/[0.06] px-1.5 py-0.5 rounded">300 ball</span>
                <span className="bg-white/[0.04] border border-white/[0.06] px-1.5 py-0.5 rounded">{answeredQuiz}/40 savol</span>
                {answeredQuiz >= 40 && <span className="bg-orange text-black px-1.5 py-0.5 rounded font-medium">YAKUNLADI</span>}
              </div>
            </motion.button>
          </div>
        </div>

        {/* Finish Actions */}
        {!u.isFinished && (
          <div className="mt-5 bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-5 flex items-center justify-between flex-wrap gap-3">
            <div>
              <div className="text-sm text-white font-medium">Musobaqani yakunlash</div>
              <p className="text-xs text-zinc-500 mt-0.5">Yakunlaganingizdan so'ng natijalaringiz saqlanadi va o'zgartirib bo'lmaydi.</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => { if (confirm('Taslim bo\'lasizmi? Bu tasdiqlangandan keyin ortga qaytib bo\'lmaydi.')) surrenderHackathon(); }}
                className="bg-white/[0.04] border border-white/[0.1] hover:border-white/[0.2] text-zinc-300 hover:text-white text-xs font-mono uppercase tracking-widest px-4 py-2 rounded-md"
              >
                Taslim bo\'lish
              </button>
              <button
                onClick={() => { if (confirm('Musobaqani yakunlaysizmi?')) finishHackathon(); }}
                className="bg-orange text-black text-xs font-mono uppercase tracking-widest px-4 py-2 rounded-md hover:bg-orange-light font-medium"
              >
                Tugatish
              </button>
            </div>
          </div>
        )}

        {u.isFinished && (
          <div className="mt-5 bg-orange text-black rounded-2xl p-5 flex items-center justify-between flex-wrap gap-3">
            <div>
              <div className="text-sm font-semibold">Musobaqa yakunlandi</div>
              <p className="text-xs text-zinc-700 mt-0.5">Yakuniy ball: <span className="font-mono font-medium">{u.score}/1000</span> · {level.name}</p>
            </div>
            <button
              onClick={() => logout()}
              className="bg-black text-white text-xs font-mono uppercase tracking-widest px-4 py-2 rounded-md hover:bg-zinc-800"
            >
              Chiqish
            </button>
          </div>
        )}

        {/* Leaderboard Preview */}
        <div className="mt-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-white tracking-widest uppercase font-mono">Top 5 · Ball bo'yicha</h2>
            <button onClick={() => router.push('/leaderboard')} className="text-[10px] font-mono text-zinc-500 hover:text-white uppercase tracking-widest">
              To'liq →
            </button>
          </div>
          <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-2xl overflow-hidden">
            {Object.values(usersDb)
              .filter(x => x.role === 'user' && x.startTime)
              .sort((a, b) => {
                if (b.score !== a.score) return b.score - a.score;
                const aT = (a.finishTime && a.startTime) ? a.finishTime - a.startTime : Infinity;
                const bT = (b.finishTime && b.startTime) ? b.finishTime - b.startTime : Infinity;
                return aT - bT;
              })
              .slice(0, 5)
              .map((x, i) => {
                const xDuration = x.finishTime && x.startTime ? x.finishTime - x.startTime : null;
                return (
                  <div key={x.username} className={`flex items-center gap-3 p-3 border-b border-white/[0.04] last:border-0 ${x.username === u.username ? 'bg-white/[0.04]' : ''}`}>
                    <div className={`w-7 h-7 rounded-md flex items-center justify-center text-[10px] font-mono shrink-0 ${
                      i === 0 ? 'bg-orange text-black font-medium' :
                      i === 1 ? 'bg-white/[0.15] text-white' :
                      i === 2 ? 'bg-white/[0.08] text-white' :
                      'bg-white/[0.04] border border-white/[0.08] text-zinc-500'
                    }`}>
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-white truncate font-mono">{x.username}</div>
                      <div className="text-[10px] text-zinc-500 font-mono">{getLevel(x.score).name}</div>
                    </div>
                    {xDuration !== null && (
                      <div className="text-[10px] text-zinc-500 font-mono shrink-0 hidden sm:block">
                        <Clock size={9} className="inline mr-0.5" />{formatDuration(xDuration)}
                      </div>
                    )}
                    <div className="text-right">
                      <div className="text-sm text-white font-mono font-medium">{x.score}</div>
                      <div className="text-[9px] text-zinc-600 font-mono">/1000</div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={() => logout()}
            className="text-zinc-500 hover:text-white text-xs font-mono uppercase tracking-widest"
          >
            <LogOut size={11} className="inline mr-1" /> Tizimdan chiqish
          </button>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, icon: Icon }: any) {
  return (
    <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-xl p-4">
      <Icon size={14} className="text-zinc-500 mb-2" />
      <div className="text-xl font-semibold text-white font-mono tracking-tight">{value}</div>
      {sub && <div className="text-[10px] sm:text-[11px] text-zinc-600 font-mono">{sub}</div>}
      <div className="text-[10px] sm:text-[11px] font-mono text-zinc-500 uppercase tracking-widest mt-1">{label}</div>
    </div>
  );
}

function AdminDashboard() {
  const router = useRouter();
  const { currentUser, usersDb, blockUser, unblockUser, deleteUser, generateUsers, addUser, hackathonConfig, startHackathon, stopHackathon } = useAppContext();
  if (!currentUser) return null;

  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [addMsg, setAddMsg] = useState<{ type: string; text: string } | null>(null);
  const [genCount, setGenCount] = useState(5);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const allUsers = Object.values(usersDb).filter(u => u.role === 'user');
  const activeCount = allUsers.filter(u => u.startTime && !u.isFinished && !u.isBlocked).length;
  const finishedCount = allUsers.filter(u => u.isFinished).length;
  const blockedCount = allUsers.filter(u => u.isBlocked).length;
  const completedAll = allUsers.filter(u => u.score === 1000).length;
  const totalRegistered = allUsers.length;
  const sorted = [...allUsers].sort((a, b) => b.score - a.score);

  const isActive = hackathonConfig.status === 'active';
  const isStopped = hackathonConfig.status === 'stopped';
  const isWaiting = hackathonConfig.status === 'waiting';

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim() || !newPassword.trim()) return;
    const res = addUser(newUsername.trim(), newPassword.trim());
    if (res.success) {
      setAddMsg({ type: 'success', text: `✅ ${newUsername} qo'shildi. Parol: ${newPassword}` });
      setNewUsername('');
      setNewPassword('');
    } else {
      setAddMsg({ type: 'error', text: res.error || 'Xatolik' });
    }
    setTimeout(() => setAddMsg(null), 4000);
  };

  const handleGenerate = () => {
    const res = generateUsers(genCount);
    if (res.success) {
      setAddMsg({ type: 'success', text: `✅ ${res.count} ta o'quvchi yaratildi. Parollar database.json da.` });
    } else {
      setAddMsg({ type: 'error', text: res.error || 'Xatolik yuz berdi' });
    }
    setTimeout(() => setAddMsg(null), 4000);
  };

  const handleCopy = (text: string, field: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1500);
  };

  const handleStart = () => {
    if (confirm('Musobaqani BOSHLASHNI xohlaysizmi? O\'quvchilar endi kirishlari va ishlashlari mumkin.')) {
      startHackathon();
      setAddMsg({ type: 'success', text: '🟢 Musobaqa boshlandi! O\'quvchilar endi kirishlari mumkin.' });
      setTimeout(() => setAddMsg(null), 4000);
    }
  };

  const handleStop = () => {
    if (confirm('Musobaqani TUGATISHNI xohlaysizmi? Barcha faol o\'quvchilar "tugatdi" deb belgilanadi.')) {
      stopHackathon();
      setAddMsg({ type: 'success', text: '🔴 Musobaqa to\'xtatildi. Barcha faol o\'quvchilar yakunlandi.' });
      setTimeout(() => setAddMsg(null), 4000);
    }
  };

  return (
    <div className="min-h-screen bg-black">
      <div className="max-w-7xl mx-auto p-3 md:p-6">
        <Header />

        <motion.div
          className="mt-4 bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-5 md:p-7"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-4 flex-wrap">
            <div className="w-12 h-12 bg-orange rounded-xl flex items-center justify-center">
              <Shield className="text-black" size={22} />
            </div>
            <div className="flex-1">
              <h1 className="text-lg md:text-xl font-semibold text-white tracking-tight">HackArena · Admin</h1>
              <p className="text-zinc-500 text-[11px] font-mono mt-0.5">Musobaqa monitoringi va boshqarish</p>
            </div>
            <button
              onClick={() => router.push('/admin/monitor')}
              className="bg-orange text-black text-xs font-mono uppercase tracking-widest px-4 py-2.5 rounded-md hover:bg-orange-light font-medium flex items-center gap-2"
            >
              <Radio size={13} /> Live Monitor
            </button>
          </div>
        </motion.div>

        {/* Hackathon Control - Start/Stop */}
        <motion.div
          className="mt-4 bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-5 md:p-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Power size={14} className="text-white" />
            <h3 className="text-sm font-semibold text-white">MUSOBAQA BOSHQARUVI</h3>
            <span className={`ml-auto text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 rounded border ${
              isActive ? 'bg-orange text-black border-orange' :
              isStopped ? 'bg-white/[0.04] text-zinc-500 border-white/[0.08]' :
              'bg-white/[0.04] text-zinc-400 border-white/[0.08]'
            }`}>
              {isActive ? '🟢 FAOL' : isStopped ? '🔴 TO\'XTATILGAN' : '⏳ KUTILMOQDA'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <button
              onClick={handleStart}
              disabled={isActive}
              className="bg-orange hover:bg-orange-light text-black p-5 rounded-xl flex items-center gap-4 transition-all disabled:opacity-30 disabled:cursor-not-allowed group"
            >
              <div className="w-12 h-12 bg-black/10 rounded-lg flex items-center justify-center group-hover:bg-black/20 transition-colors shrink-0">
                <Play className="text-black" size={22} fill="black" />
              </div>
              <div className="text-left flex-1">
                <div className="text-base font-semibold text-black">Musobaqani boshlash</div>
                <div className="text-[11px] text-zinc-700 font-mono mt-0.5">O'quvchilar endi tizimga kirishlari va topshiriqlarni bajarishlari mumkin</div>
              </div>
            </button>

            <button
              onClick={handleStop}
              disabled={!isActive}
              className="bg-[#0f0f0f] border border-white/[0.15] hover:border-white/[0.3] text-white p-5 rounded-xl flex items-center gap-4 transition-all disabled:opacity-30 disabled:cursor-not-allowed group"
            >
              <div className="w-12 h-12 bg-white/[0.06] rounded-lg flex items-center justify-center group-hover:bg-white/[0.12] transition-colors shrink-0">
                <Square className="text-white" size={20} fill="white" />
              </div>
              <div className="text-left flex-1">
                <div className="text-base font-semibold text-white">Musobaqani tugatish</div>
                <div className="text-[11px] text-zinc-500 font-mono mt-0.5">Barcha faol o'quvchilar avtomatik yakunlanadi va natijalar qabul qilinadi</div>
              </div>
            </button>
          </div>

          {isStopped && (
            <div className="mt-3 p-3 bg-white/[0.02] border border-white/[0.08] rounded text-xs text-zinc-400 font-mono">
              ℹ️ Musobaqa to'xtatilgan. O'quvchilar endi tizimga kira olmaydi yoki topshiriq bajara olmaydi.
            </div>
          )}
          {isWaiting && (
            <div className="mt-3 p-3 bg-white/[0.02] border border-white/[0.08] rounded text-xs text-zinc-400 font-mono">
              ℹ️ Musobaqa hali boshlanmagan. "Musobaqani boshlash" tugmasini bosing.
            </div>
          )}
        </motion.div>

        {/* Demo Accounts (admin only) */}
        <motion.div
          className="mt-4 bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-5"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <div className="flex items-center gap-2 mb-3">
            <KeyRound size={14} className="text-white" />
            <h3 className="text-sm font-semibold text-white">DEMO HISOBLAR (faqat admin)</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {[
              { user: 'admin', label: 'Administrator' },
              { user: 'bilol123', label: 'O\'quvchi' },
              { user: 'ali_valiyev', label: 'O\'quvchi' },
            ].map((acc) => (
              <div key={acc.user} className="bg-black/40 border border-white/[0.06] rounded-md p-3 flex items-center gap-2">
                <div className="flex-1 min-w-0">
                  <div className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest mb-0.5">{acc.label}</div>
                  <div className="flex items-center gap-1.5 text-xs font-mono">
                    <span className="text-white">{acc.user}</span>
                  </div>
                </div>
                <button
                  onClick={() => handleCopy(acc.user, acc.user)}
                  className="text-zinc-500 hover:text-white p-1.5 transition-colors"
                  title="Nusxa olish"
                >
                  {copiedField === acc.user ? <Check size={12} /> : <Copy size={12} />}
                </button>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-4">
          {[
            { label: 'Jami', value: totalRegistered },
            { label: 'Faol', value: activeCount },
            { label: 'Tugatgan', value: finishedCount },
            { label: 'Bloklangan', value: blockedCount },
            { label: '1000 ball', value: completedAll },
          ].map(s => (
            <div key={s.label} className="bg-[#0a0a0a] border border-white/[0.08] rounded-xl p-4">
              <div className="text-2xl font-semibold text-white font-mono">{s.value}</div>
              <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Add User */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mt-4">
          <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <UserPlus size={14} className="text-white" />
              <h3 className="text-sm font-semibold text-white">O'quvchi qo'shish</h3>
            </div>
            <form onSubmit={handleAddUser} className="space-y-2">
              <input
                value={newUsername}
                onChange={e => setNewUsername(e.target.value)}
                placeholder="Ism (masalan: ali_2026)"
                className="w-full bg-black border border-white/[0.08] rounded-md p-2.5 text-white text-sm outline-none focus:border-white/30 transition-all font-mono"
              />
              <input
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="Parol"
                className="w-full bg-black border border-white/[0.08] rounded-md p-2.5 text-white text-sm outline-none focus:border-white/30 transition-all font-mono"
              />
              <button type="submit" className="w-full bg-orange text-black py-2.5 rounded-md text-xs font-mono uppercase tracking-widest font-medium hover:bg-orange-light">
                Qo'shish
              </button>
            </form>
            {addMsg && (
              <div className={`mt-2 p-2.5 rounded text-xs font-mono ${
                addMsg.type === 'success' ? 'bg-white/[0.06] text-white border border-white/[0.12]' : 'bg-white/[0.02] text-zinc-400 border border-white/[0.06]'
              }`}>
                {addMsg.text}
              </div>
            )}
          </div>

          <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Users size={14} className="text-white" />
              <h3 className="text-sm font-semibold text-white">Tasodifiy o'quvchilar yaratish</h3>
            </div>
            <div className="flex gap-2 mb-2">
              <input
                type="number"
                min={1}
                max={50}
                value={genCount}
                onChange={e => setGenCount(parseInt(e.target.value) || 1)}
                className="flex-1 bg-black border border-white/[0.08] rounded-md p-2.5 text-white text-sm outline-none focus:border-white/30 font-mono"
              />
              <button
                onClick={handleGenerate}
                className="bg-orange text-black px-4 py-2.5 rounded-md text-xs font-mono uppercase tracking-widest font-medium hover:bg-orange-light"
              >
                Yaratish
              </button>
            </div>
            <p className="text-[11px] text-zinc-500 font-mono leading-relaxed">
              Student-XXXX formatida o'quvchilar yaratiladi. Parollar database.json da ko'rinadi.
            </p>
          </div>
        </div>

        {/* Top 5 Leaderboards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mt-4">
          {/* Top 5 Ball */}
          <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Trophy size={14} className="text-white" />
              <h3 className="text-sm font-semibold text-white">TOP 5 · BALL</h3>
            </div>
            <div className="space-y-1.5">
              {[...allUsers].sort((a, b) => {
                if (b.score !== a.score) return b.score - a.score;
                const aT = (a.finishTime && a.startTime) ? a.finishTime - a.startTime : Infinity;
                const bT = (b.finishTime && b.startTime) ? b.finishTime - b.startTime : Infinity;
                return aT - bT;
              }).slice(0, 5).map((u, i) => (
                  <div key={u.username} className="flex items-center gap-2 p-2 bg-black/40 border border-white/[0.04] rounded-md">
                    <div className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-mono shrink-0 ${
                      i === 0 ? 'bg-orange text-black font-medium' :
                      i === 1 ? 'bg-white/[0.15] text-white' :
                      i === 2 ? 'bg-white/[0.08] text-white' :
                      'bg-white/[0.04] text-zinc-500 border border-white/[0.06]'
                    }`}>{i + 1}</div>
                    <span className="text-xs font-mono text-white truncate flex-1">{u.username}</span>
                    <span className="text-xs font-mono text-white font-medium">{u.score}</span>
                  </div>
                ))}
                {allUsers.length === 0 && <p className="text-zinc-600 text-xs font-mono text-center py-3">O'quvchilar yo'q</p>}
              </div>
            </div>

            {/* Top 5 Tez */}
            <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Zap size={14} className="text-white" />
                <h3 className="text-sm font-semibold text-white">TOP 5 · TEZLIK</h3>
                <span className="text-[10px] text-zinc-500 font-mono ml-1">tugatgan vaqti</span>
              </div>
              <div className="space-y-1.5">
                {[...allUsers]
                  .filter(u => u.finishTime && u.startTime)
                  .sort((a, b) => (a.finishTime! - a.startTime!) - (b.finishTime! - b.startTime!))
                  .slice(0, 5)
                  .map((u, i) => {
                    const duration = u.finishTime! - u.startTime!;
                    return (
                      <div key={u.username} className="flex items-center gap-2 p-2 bg-black/40 border border-white/[0.04] rounded-md">
                        <div className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-mono shrink-0 ${
                          i === 0 ? 'bg-orange text-black font-medium' :
                          i === 1 ? 'bg-white/[0.15] text-white' :
                          i === 2 ? 'bg-white/[0.08] text-white' :
                          'bg-white/[0.04] text-zinc-500 border border-white/[0.06]'
                        }`}>{i + 1}</div>
                      <span className="text-xs font-mono text-white truncate flex-1">{u.username}</span>
                      <span className="text-[10px] text-zinc-500 font-mono shrink-0">{u.score}b</span>
                      <span className="text-xs font-mono text-white font-medium shrink-0">{formatDuration(duration)}</span>
                    </div>
                  );
                })}
              {allUsers.filter(u => u.finishTime && u.startTime).length === 0 && <p className="text-zinc-600 text-xs font-mono text-center py-3">Hozircha hech kim tugatgani yo'q</p>}
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="mt-4 bg-[#0a0a0a] border border-white/[0.08] rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-white/[0.06] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users size={14} className="text-white" />
              <h3 className="text-sm font-semibold text-white">O'quvchilar ro'yxati</h3>
            </div>
            <span className="text-[10px] font-mono text-zinc-500">{allUsers.length} ta</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/[0.04]">
                  <th className="text-left p-3 text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-medium">#</th>
                  <th className="text-left p-3 text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-medium">Ism</th>
                  <th className="text-left p-3 text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-medium">Daraja</th>
                  <th className="text-center p-3 text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-medium">Quiz</th>
                  <th className="text-center p-3 text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-medium">SQL</th>
                  <th className="text-center p-3 text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-medium">XSS</th>
                  <th className="text-center p-3 text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-medium">KRT</th>
                  <th className="text-center p-3 text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-medium">CMDI</th>
                  <th className="text-center p-3 text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-medium">LFI</th>
                  <th className="text-center p-3 text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-medium">IDOR</th>
                  <th className="text-right p-3 text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-medium">Vaqt</th>
                  <th className="text-right p-3 text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-medium">Ball</th>
                  <th className="text-right p-3 text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-medium">Amal</th>
                </tr>
              </thead>
              <tbody>
                {sorted.length === 0 ? (
                  <tr><td colSpan={13} className="p-6 text-center text-zinc-600 text-xs font-mono">Hozircha o'quvchilar yo'q</td></tr>
                ) : (
                  sorted.map((u, i) => {
                    const duration = u.finishTime && u.startTime ? u.finishTime - u.startTime : null;
                    return (
                      <tr key={u.username} className="border-b border-white/[0.04] hover:bg-white/[0.02]">
                        <td className="p-3 text-zinc-500 text-xs font-mono">{i + 1}</td>
                        <td className="p-3">
                          <div className="text-white text-xs font-mono">{u.username}</div>
                          {u.isBlocked && <span className="text-[9px] text-zinc-500 font-mono">BLOKLANGAN</span>}
                          {u.isFinished && !u.isBlocked && <span className="text-[9px] text-zinc-500 font-mono">TUGATDI</span>}
                        </td>
                        <td className="p-3 text-zinc-300 text-[10px] font-mono uppercase tracking-widest">{getLevel(u.score).name}</td>
                        <td className="p-3 text-center text-zinc-400 text-xs font-mono">{Object.keys(u.quizAnswers).length}/40</td>
                        <td className="p-3 text-center text-xs">{u.labsSolved?.sql ? '✓' : <span className="text-zinc-700">·</span>}</td>
                        <td className="p-3 text-center text-xs">{u.labsSolved?.xss ? '✓' : <span className="text-zinc-700">·</span>}</td>
                        <td className="p-3 text-center text-xs">{u.labsSolved?.crypto ? '✓' : <span className="text-zinc-700">·</span>}</td>
                        <td className="p-3 text-center text-xs">{u.labsSolved?.cmdi ? '✓' : <span className="text-zinc-700">·</span>}</td>
                        <td className="p-3 text-center text-xs">{u.labsSolved?.lfi ? '✓' : <span className="text-zinc-700">·</span>}</td>
                        <td className="p-3 text-center text-xs">{u.labsSolved?.idor ? '✓' : <span className="text-zinc-700">·</span>}</td>
                        <td className="p-3 text-right text-zinc-500 text-[10px] font-mono">
                          {duration !== null ? formatDuration(duration) : <span className="text-zinc-700">—</span>}
                        </td>
                        <td className="p-3 text-right text-white text-xs font-mono font-medium">{u.score}/1000</td>
                        <td className="p-3 text-right">
                          <div className="flex gap-1 justify-end">
                            {u.isBlocked ? (
                              <button onClick={() => unblockUser(u.username)} className="text-[10px] text-zinc-400 hover:text-white font-mono uppercase">Ochish</button>
                            ) : (
                              <button onClick={() => { if (confirm(`${u.username} bloklansinmi?`)) blockUser(u.username); }} className="text-[10px] text-zinc-400 hover:text-white font-mono uppercase">Blok</button>
                            )}
                            <button onClick={() => { if (confirm(`${u.username} o'chirilsinmi?`)) deleteUser(u.username); }} className="text-[10px] text-zinc-500 hover:text-white font-mono uppercase">
                              <Trash2 size={11} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
