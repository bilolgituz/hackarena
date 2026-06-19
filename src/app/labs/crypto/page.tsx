"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import { Header } from "@/components/Header";
import { Lock, CheckCircle2, Binary, ArrowRight, Eye, Clock, Zap, Target, Timer, Award, Hash, Key, Type } from "lucide-react";

interface Challenge {
  id: string;
  name: string;
  encoded: string;
  hint: string;
  flag: string;
  pts: number;
  difficulty: 'oson' | "o'rta" | 'qiyin';
  estTime: string;
  cipherType: string;
  description: string;
}

const DIFFICULTY_STYLE = {
  oson: { label: 'OSON', color: 'bg-white/[0.04] border-white/[0.15] text-zinc-300' },
  "o'rta": { label: "O'RTA", color: 'bg-white/[0.06] border-white/[0.2] text-white' },
  qiyin: { label: 'QIYIN', color: 'bg-orange text-black' },
};

function formatDuration(ms: number): string {
  const sec = Math.floor(ms / 1000);
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${s.toString().padStart(2, '0')}s`;
}

const PREDEFINED_CHALLENGES: Challenge[] = [
  {
    id: 'base64',
    name: 'Base64 Shifri',
    encoded: 'RkxBR3tiYXNlNjRfZGVjb2RlZF8yMDI2fQ==',
    hint: 'Base64 — bu ikkilik ma\'lumotni matnga aylantirish. Onlayn Base64 decoder orqali hal qiling. Har 3 bayt = 4 ta belgi (A-Z, a-z, 0-9, +, /).',
    flag: 'FLAG{base64_decoded_2026}',
    pts: 70,
    difficulty: 'oson',
    estTime: '1-2 daq',
    cipherType: 'Base64',
    description: 'Base64 shifrlangan matnni decode qiling. Bu eng oddiy kodlash formati — onlayn tool bilan hal qilish mumkin.',
  },
  {
    id: 'hex',
    name: 'Hex Kod',
    encoded: '464c41477b6865785f6465636f64655f323032367d',
    hint: 'Hex — bu har bir belgi 2 ta hex belgi bilan ifodalanadi. 46 = F, 4c = L... Har 2 ta belgi = 1 ta harf.',
    flag: 'FLAG{hex_decode_2026}',
    pts: 60,
    difficulty: 'oson',
    estTime: '2-3 daq',
    cipherType: 'Hexadecimal',
    description: 'Hex shaklida berilgan kodni matnga aylantiring. 0x46 = F, 0x4C = L, va h.k.',
  },
  {
    id: 'rot13',
    name: 'ROT13 Shifri',
    encoded: 'SYNT{ebg13_qrpbqrq_2026}',
    hint: 'ROT13 — bu har bir harfni alifboda 13 ta o\'ringa surish. A↔N, B↔O, ... N→A. Aytgancha, bu Internetdagi eng oddiy shifr.',
    flag: 'FLAG{rot13_decoded_2026}',
    pts: 60,
    difficulty: "o'rta",
    estTime: '2-3 daq',
    cipherType: 'ROT13',
    description: 'ROT13 — eng oddiy shifrlash usullaridan biri. Har bir harfni 13 ta oldinga/orsiga suring.',
  },
  {
    id: 'caesar',
    name: 'Caesar Shifri (Shift=7)',
    encoded: 'MSHN{jhlzhy_kljvklk_2026}',
    hint: 'Caesar shifrida har bir harf ma\'lum songa suriladi. Bu yerda shift = 7 va teskari yo\'nalishda.',
    flag: 'FLAG{caesar_decoded_2026}',
    pts: 60,
    difficulty: 'qiyin',
    estTime: '3-4 daq',
    cipherType: 'Caesar',
    description: 'Caesar shifri — har bir harf ma\'lum songa surilgan. Shift = 7. Teskari surish orqali hal qiling.',
  },
];

export default function CryptoLabPage() {
  const router = useRouter();
  const { currentUser, submitLabFlag, startLabAttempt, setCurrentActivity, isLoaded } = useAppContext();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, { correct: boolean; hint?: string; flag?: string; pts?: number }>>({});
  const [foundFlags, setFoundFlags] = useState<string[]>([]);
  const [flagTimes, setFlagTimes] = useState<Record<string, number>>({});
  const [attempts, setAttempts] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [msg, setMsg] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const tickRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!isLoaded) return;
    if (!currentUser || (currentUser.role !== 'admin' && currentUser.isFinished)) router.push('/');
  }, [currentUser, isLoaded, router]);

  useEffect(() => {
    if (currentUser) {
      setFoundFlags(currentUser.labFlags.crypto);
      setFlagTimes(currentUser.flagTimes?.crypto || {});
      setAttempts(currentUser.attempts?.crypto || 0);
      setCurrentActivity('Crypto Lab');
      startLabAttempt('crypto');
    }
  }, [currentUser?.username]);

  useEffect(() => {
    if (!currentUser) return;
    const startTime = currentUser.labStartTimes?.crypto;
    if (!startTime) return;
    tickRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
  }, [currentUser?.labStartTimes?.crypto]);

  useEffect(() => {
    setChallenges(PREDEFINED_CHALLENGES);
  }, []);

  if (!isLoaded || !currentUser) return (
    <div className="min-h-screen flex items-center justify-center bg-black">
      <div className="w-8 h-8 border-2 border-white/[0.1] border-t-white rounded-full animate-spin" />
    </div>
  );

  const handleSubmit = async (challengeId: string) => {
    setLoading(prev => ({ ...prev, [challengeId]: true }));
    setAttempts(a => a + 1);
    try {
      const res = await fetch('/api/lab-crypto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId, answer: answers[challengeId] || '' }),
      });
      const data = await res.json();
      setResults(prev => ({ ...prev, [challengeId]: data }));

      if (data.correct && data.flag) {
        const r = submitLabFlag('crypto', data.flag, data.flag.includes('base64') ? 70 : 60);
        if (r.success) {
          setFoundFlags(prev => [...prev, data.flag!]);
          setFlagTimes(prev => ({ ...prev, [data.flag!]: Date.now() }));
          setMsg({ type: 'success', text: `🎉 ${data.hint} Jami: ${r.newTotal}/1000` });
        } else if (r.alreadyFound) {
          setMsg({ type: 'info', text: '⚠️ Bu bayroq allaqachon topilgan' });
        }
      } else if (data.expected) {
        setMsg({ type: 'info', text: `To'g'ri javob: ${data.expected}` });
      }
    } catch {
      setMsg({ type: 'error', text: 'Server xatosi' });
    } finally {
      setLoading(prev => ({ ...prev, [challengeId]: false }));
      setTimeout(() => setMsg(null), 5000);
    }
  };

  const fillAnswer = (challengeId: string, text: string) => {
    setAnswers(prev => ({ ...prev, [challengeId]: text }));
  };

  const allSolved = foundFlags.length === challenges.length && challenges.length > 0;

  return (
    <div className="max-w-6xl mx-auto p-3 md:p-8 w-full min-h-screen flex flex-col">
      <Header />
      <div className="flex-1 flex flex-col items-center relative z-20 w-full mt-2 md:mt-4">
        <div className="w-full max-w-5xl flex flex-col gap-4">
          <button
            onClick={() => router.push('/dashboard')}
            className="text-xs text-zinc-500 hover:text-white self-start font-mono uppercase tracking-widest flex items-center gap-2"
          >
            ← Boshqaruv paneliga qaytish
          </button>

          <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-5 md:p-8">
            <div className="flex items-center gap-3 mb-5 border-b border-white/[0.08] pb-5 flex-wrap">
              <span className="bg-orange text-black px-2.5 py-1 text-xs font-medium rounded font-mono uppercase tracking-wider">LAB 3</span>
              <Binary size={20} className="text-white" />
              <h2 className="text-xl md:text-2xl font-semibold text-white tracking-tight">KRIPTOGRAFIK SHAKLLAR</h2>
              <span className="ml-auto text-xs text-zinc-500 font-mono">250 ball · 4 bayroq</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
              <div className="bg-black/40 border border-white/[0.06] rounded-xl p-3">
                <div className="text-lg font-semibold text-white font-mono flex items-center gap-1.5">
                  <Target size={14} className="text-zinc-500" />{foundFlags.length}/{challenges.length}
                </div>
                <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-0.5">BAYROQLAR</div>
              </div>
              <div className="bg-black/40 border border-white/[0.06] rounded-xl p-3">
                <div className="text-lg font-semibold text-white font-mono flex items-center gap-1.5">
                  <Zap size={14} className="text-zinc-500" />{attempts}
                </div>
                <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-0.5">URINISHlar</div>
              </div>
              <div className="bg-black/40 border border-white/[0.06] rounded-xl p-3">
                <div className="text-lg font-semibold text-white font-mono flex items-center gap-1.5">
                  <Timer size={14} className="text-zinc-500" />{formatDuration(elapsed * 1000)}
                </div>
                <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-0.5">VAQT</div>
              </div>
              <div className="bg-black/40 border border-white/[0.06] rounded-xl p-3">
                <div className="text-lg font-semibold text-white font-mono flex items-center gap-1.5">
                  {currentUser?.labsSolved?.crypto ? <Award size={14} className="text-white" /> : <Lock size={13} className="text-zinc-500" />}
                  {currentUser?.labsSolved?.crypto ? '✓' : '...'}
                </div>
                <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-0.5">LAB HOLATI</div>
              </div>
            </div>

            <div className="bg-[#0f0f0f] border border-white/[0.06] rounded-xl p-4 md:p-5 mb-5">
              <p className="text-zinc-300 text-sm leading-relaxed mb-1">
                <span className="text-white font-medium">🎯 Maqsad:</span> Turli shifrlash usullarida yashiringan xabarlarni toping va bayroqlarni oling.
              </p>
              <p className="text-zinc-500 text-[11px] font-mono">💡 Har bir shifr o'ziga xos matematik qoidaga ega. Onlayn decoder yoki Python/JavaScript dan foydalaning.</p>
            </div>

            <div className="space-y-4 mb-5">
              {challenges.map((c, i) => {
                const result = results[c.id];
                const isFound = foundFlags.includes(c.flag);
                const diff = DIFFICULTY_STYLE[c.difficulty];
                return (
                  <div key={c.id} className="bg-[#0f0f0f] border border-white/[0.08] rounded-xl p-5 hover:border-white/[0.15] transition-all">
                    <div className="flex items-center gap-3 mb-3 flex-wrap">
                      <span className="bg-white/[0.06] border border-white/[0.1] text-white text-[10px] font-mono px-2 py-0.5 rounded">#{i + 1}</span>
                      <h3 className="text-base font-semibold text-white">{c.name}</h3>
                      <span className="text-[10px] text-zinc-500 font-mono px-1.5 py-0.5 border border-white/[0.08] rounded">{c.cipherType}</span>
                      <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${diff.color}`}>{diff.label}</span>
                      <span className="text-[10px] text-zinc-500 font-mono ml-auto flex items-center gap-1">
                        <Clock size={10} />{c.estTime}
                      </span>
                      <span className="text-[10px] text-zinc-400 font-mono">{c.pts} ball</span>
                      {isFound ? <CheckCircle2 size={16} className="text-white" /> : <Lock size={14} className="text-zinc-700" />}
                    </div>

                    <p className="text-[11px] text-zinc-400 leading-relaxed mb-3">{c.description}</p>

                    <div className="mb-3">
                      <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mb-1.5 flex items-center gap-1">
                        <Key size={10} /> Shifrlangan xabar
                      </div>
                      <div className="bg-black/60 border border-white/[0.06] rounded-lg p-3 font-mono text-sm text-zinc-300 break-all select-all">
                        {c.encoded}
                      </div>
                    </div>

                    {!isFound && (
                      <div className="flex gap-2 flex-wrap">
                        <label htmlFor={`crypto-answer-${c.id}`} className="sr-only">Javob</label>
                        <input
                          id={`crypto-answer-${c.id}`}
                          value={answers[c.id] || ''}
                          onChange={e => setAnswers(prev => ({ ...prev, [c.id]: e.target.value }))}
                          placeholder="FLAG{...} yoki deshifrlangan xabar"
                          className="flex-1 min-w-[200px] bg-black border border-white/[0.08] rounded-md p-2.5 text-white outline-none focus:border-white/30 transition-all font-mono text-sm"
                        />
                        <button
                          onClick={() => handleSubmit(c.id)}
                          disabled={loading[c.id]}
                          className="bg-orange text-black px-4 py-2.5 font-medium rounded-md hover:bg-orange-light disabled:opacity-50 transition-all text-xs uppercase tracking-widest flex items-center gap-2"
                        >
                          <ArrowRight size={11} /> {loading[c.id] ? '...' : 'Tekshirish'}
                        </button>
                        <button
                          onClick={() => fillAnswer(c.id, c.flag)}
                          className="bg-white/[0.04] border border-white/[0.1] hover:border-white/[0.2] text-zinc-400 hover:text-white px-3 py-2.5 font-medium rounded-md transition-all text-[10px] font-mono uppercase tracking-widest flex items-center gap-1"
                          title="Demo: To'g'ri javobni ko'rsatish"
                        >
                          <Hash size={11} /> DEMO
                        </button>
                      </div>
                    )}

                    {isFound && (
                      <div className="p-2.5 bg-white/[0.06] border border-white/[0.12] rounded text-xs text-white font-mono flex items-center gap-2">
                        <CheckCircle2 size={12} />
                        Tushunildi: {c.flag}
                      </div>
                    )}

                    {result && !isFound && (
                      <div className={`mt-3 p-2.5 rounded text-xs font-mono ${
                        result.correct
                          ? 'bg-white/[0.06] border border-white/[0.12] text-white'
                          : 'bg-black/40 border border-white/[0.06] text-zinc-400'
                      }`}>
                        {result.hint}
                      </div>
                    )}

                    <div className="mt-3 p-2.5 bg-black/30 border border-white/[0.04] rounded text-[11px] text-zinc-500 font-mono leading-relaxed">
                      <Eye size={10} className="inline mr-1" />{c.hint}
                    </div>
                  </div>
                );
              })}
            </div>

            {msg && (
              <div className={`p-3.5 rounded-md text-center font-medium text-xs uppercase tracking-widest font-mono mb-5 ${
                msg.type === 'success' ? 'bg-white/[0.06] text-white border border-white/[0.15] animate-pulse' :
                msg.type === 'error' ? 'bg-white/[0.02] text-zinc-300 border border-white/[0.08] animate-shake' :
                'bg-black/60 text-zinc-400 border border-white/[0.06]'
              }`}>
                {msg.text}
              </div>
            )}

            {allSolved && currentUser?.labsSolved?.crypto && (
              <div className="p-4 bg-[#0f0f0f] border border-white/[0.06] rounded-xl">
                <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-3 flex items-center justify-between">
                  <span>Topilgan bayroqlar ({foundFlags.length}/{challenges.length})</span>
                  <span className="text-white">✓ LAB YAKUNLANDI · +50 ball</span>
                </div>
                <div className="space-y-1.5">
                  {foundFlags.map((f, i) => {
                    const ft = flagTimes[f];
                    const startTime = currentUser?.labStartTimes?.crypto;
                    const t = ft && startTime ? formatDuration(ft - startTime) : null;
                    return (
                      <div key={i} className="flex items-center justify-between bg-white/[0.04] border border-white/[0.1] rounded px-2.5 py-1.5">
                        <div className="flex items-center gap-1.5 text-[10px] font-mono text-white">
                          <CheckCircle2 size={10} />
                          {f.split('{')[1]?.split('_').slice(0, 2).join('_')}
                        </div>
                        {t && <span className="text-[10px] text-zinc-500 font-mono">{t} da topildi</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
