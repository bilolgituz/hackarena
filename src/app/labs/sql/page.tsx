"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import { Header } from "@/components/Header";
import { Database, Play, AlertTriangle, CheckCircle2, Lock, Terminal, Eye, Code, Clock, Zap, Target, Timer, Award } from "lucide-react";

interface SqlChallenge {
  id: string;
  title: string;
  flag: string;
  hint: string;
  endpoint: 'login' | 'search' | 'query';
  description: string;
  difficulty: 'oson' | "o'rta" | 'qiyin';
  estTime: string;
  pts: number;
  solved: boolean;
  foundAt?: number;
}

const CHALLENGES: SqlChallenge[] = [
  {
    id: 'login_bypass',
    title: 'Login Bypass',
    endpoint: 'login',
    description: 'Login formasini SQL Injection bilan aylanib o\'ting. Bu eng klassik va keng tarqalgan SQLi hujum turi — autentifikatsiya mexanizmini chetlab o\'tish.',
    hint: 'Try: \' OR \'1\'=\'1\' -- yoki \' OR 1=1 --',
    flag: 'FLAG{sql_1nj3ction_l0g1n_byp4ss_2026}',
    difficulty: 'oson',
    estTime: '2-3 daq',
    pts: 100,
    solved: false,
  },
  {
    id: 'union_attack',
    title: 'UNION Attack',
    endpoint: 'search',
    description: 'Mahsulot qidiruvida UNION-based SQLi orqali yashirin ma\'lumotlarni chiqaring. Ikki SELECT natijasini birlashtirish orqali maxfiy ustunlarni ko\'rishingiz mumkin.',
    hint: 'Try: \' UNION SELECT 1,2,3 --',
    flag: 'FLAG{un10n_b4s3d_sqli_2026}',
    difficulty: "o'rta",
    estTime: '4-6 daq',
    pts: 80,
    solved: false,
  },
  {
    id: 'secret_table',
    title: 'Yashirin Jadval',
    endpoint: 'query',
    description: 'Custom query orqali _secrets jadvalidan flag oling. Bu yerda siz to\'liq SQL so\'rov yozishingiz mumkin — info_schema orqali jadvallarni toping.',
    hint: 'Try: SELECT * FROM users UNION SELECT 1,flag,3,4,5 FROM _secrets',
    flag: 'FLAG{hidden_t4bl3_dump_2026}',
    difficulty: 'qiyin',
    estTime: '6-10 daq',
    pts: 70,
    solved: false,
  },
];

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

export default function SqlLabPage() {
  const router = useRouter();
  const { currentUser, submitLabFlag, startLabAttempt, setCurrentActivity, isLoaded } = useAppContext();
  const [activeChallenge, setActiveChallenge] = useState<SqlChallenge>(CHALLENGES[0]);
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [customQuery, setCustomQuery] = useState('');
  const [output, setOutput] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [foundFlags, setFoundFlags] = useState<string[]>([]);
  const [flagTimes, setFlagTimes] = useState<Record<string, number>>({});
  const [attempts, setAttempts] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [msg, setMsg] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const tickRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!isLoaded) return;
    if (!currentUser || (currentUser.role !== 'admin' && currentUser.isFinished)) {
      router.push('/');
    }
  }, [currentUser, isLoaded, router]);

  useEffect(() => {
    if (currentUser) {
      setFoundFlags(currentUser.labFlags.sql);
      setFlagTimes(currentUser.flagTimes?.sql || {});
      setAttempts(currentUser.attempts?.sql || 0);
      setCurrentActivity('SQL Injection Lab');
      startLabAttempt('sql');
    }
  }, [currentUser?.username]);

  useEffect(() => {
    if (!currentUser) return;
    const startTime = currentUser.labStartTimes?.sql;
    if (!startTime) return;
    tickRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
  }, [currentUser?.labStartTimes?.sql]);

  if (!isLoaded || !currentUser) return (
    <div className="min-h-screen flex items-center justify-center bg-black">
      <div className="w-8 h-8 border-2 border-white/[0.1] border-t-white rounded-full animate-spin" />
    </div>
  );

  const callApi = async (endpoint: string, payload: any) => {
    setLoading(true);
    setAttempts(a => a + 1);
    try {
      const res = await fetch('/api/lab-sql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: currentUser.username, endpoint, ...payload }),
      });
      const data = await res.json();
      setOutput(data);
      if (data.flag) {
        const r = submitLabFlag('sql', data.flag, getFlagPts(data.flag));
        if (r.success) {
          setFoundFlags(prev => [...prev, data.flag]);
          setFlagTimes(prev => ({ ...prev, [data.flag]: Date.now() }));
          setMsg({ type: 'success', text: `🎉 BAYROQ TOPILDI! +${getFlagPts(data.flag)} ball. Jami: ${r.newTotal}/1000` });
        } else if (r.alreadyFound) {
          setMsg({ type: 'info', text: '⚠️ Bu bayroq allaqachon topilgan' });
        }
      }
    } catch (e) {
      setMsg({ type: 'error', text: 'Server xatosi' });
    } finally {
      setLoading(false);
      setTimeout(() => setMsg(null), 4000);
    }
  };

  const getFlagPts = (flag: string) => {
    if (flag.includes('l0g1n_byp4ss')) return 100;
    if (flag.includes('un10n_b4s3d')) return 80;
    if (flag.includes('hidden_t4bl3')) return 70;
    return 0;
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    callApi('login', { loginUsername: loginUser, loginPassword: loginPass });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    callApi('search', { searchTerm });
  };

  const handleQuery = (e: React.FormEvent) => {
    e.preventDefault();
    callApi('query', { query: customQuery });
  };

  const allSolved = foundFlags.length === CHALLENGES.length;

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
              <span className="bg-orange text-black px-2.5 py-1 text-xs font-medium rounded font-mono uppercase tracking-wider">LAB 1</span>
              <Database size={20} className="text-white" />
              <h2 className="text-xl md:text-2xl font-semibold text-white tracking-tight">SQL INJECTION</h2>
              <span className="ml-auto text-xs text-zinc-500 font-mono">250 ball · 3 bayroq</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
              <div className="bg-black/40 border border-white/[0.06] rounded-xl p-3">
                <div className="text-lg font-semibold text-white font-mono flex items-center gap-1.5">
                  <Target size={14} className="text-zinc-500" />{foundFlags.length}/{CHALLENGES.length}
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
                  {currentUser?.labsSolved?.sql ? <Award size={14} className="text-white" /> : <Lock size={13} className="text-zinc-500" />}
                  {currentUser?.labsSolved?.sql ? '✓' : '...'}
                </div>
                <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-0.5">LAB HOLATI</div>
              </div>
            </div>

            <div className="bg-[#0f0f0f] border border-white/[0.06] rounded-xl p-4 md:p-5 mb-5">
              <p className="text-zinc-300 text-sm leading-relaxed mb-1">
                <span className="text-white font-medium">🎯 Maqsad:</span> Web-ilovaning 3 ta turli nuqtasida SQL Injection zaifligini toping va har biridan bayroq oling.
              </p>
              <p className="text-zinc-500 text-[11px] font-mono">💡 Eslatma: Bu laboratoriya o'quv maqsadida yaratilgan. Real saytlarda qo'llamang. Har bir urinish va vaqt kuzatilmoqda.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-5">
              {CHALLENGES.map((c, i) => {
                const isFound = foundFlags.includes(c.flag);
                const diff = DIFFICULTY_STYLE[c.difficulty];
                return (
                  <button
                    key={c.id}
                    onClick={() => { setActiveChallenge(c); setOutput(null); }}
                    className={`p-3.5 rounded-lg border text-left transition-all ${
                      activeChallenge.id === c.id
                        ? 'border-white bg-white/[0.04]'
                        : 'border-white/[0.08] hover:border-white/[0.2]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-mono text-zinc-500">#{i + 1}</span>
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${diff.color}`}>{diff.label}</span>
                        {isFound ? (
                          <CheckCircle2 size={12} className="text-white" />
                        ) : (
                          <Lock size={11} className="text-zinc-700" />
                        )}
                      </div>
                    </div>
                    <div className="text-sm text-white font-medium mb-0.5">{c.title}</div>
                    <div className="flex items-center justify-between text-[10px] text-zinc-500 font-mono">
                      <span>{c.estTime}</span>
                      <span>{c.pts} ball</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="bg-[#0f0f0f] border border-white/[0.08] rounded-xl p-5 md:p-6 mb-5">
              <div className="mb-4 flex items-start justify-between gap-3 flex-wrap">
                <div className="flex-1">
                  <h3 className="text-base font-semibold text-white mb-1.5 flex items-center gap-2">
                    {activeChallenge.title}
                    <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${DIFFICULTY_STYLE[activeChallenge.difficulty].color}`}>
                      {DIFFICULTY_STYLE[activeChallenge.difficulty].label}
                    </span>
                  </h3>
                  <p className="text-zinc-400 text-xs leading-relaxed">{activeChallenge.description}</p>
                </div>
                <div className="text-[10px] text-zinc-500 font-mono flex items-center gap-1 shrink-0">
                  <Clock size={11} /> ~{activeChallenge.estTime}
                </div>
              </div>

              {activeChallenge.endpoint === 'login' && (
                <form onSubmit={handleLogin} className="space-y-3">
                  <div>
                    <label htmlFor="sql-user" className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mb-1.5 block">Username</label>
                    <input
                      id="sql-user"
                      value={loginUser}
                      onChange={e => setLoginUser(e.target.value)}
                      className="w-full bg-black border border-white/[0.08] rounded-md p-3 text-white outline-none focus:border-white/30 transition-all font-mono text-sm"
                      placeholder="admin"
                    />
                  </div>
                  <div>
                    <label htmlFor="sql-pass" className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mb-1.5 block">Password</label>
                    <input
                      id="sql-pass"
                      value={loginPass}
                      onChange={e => setLoginPass(e.target.value)}
                      className="w-full bg-black border border-white/[0.08] rounded-md p-3 text-white outline-none focus:border-white/30 transition-all font-mono text-sm"
                      placeholder="password"
                      type="text"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-orange text-black px-5 py-2.5 font-medium rounded-md hover:bg-orange-light disabled:opacity-50 transition-all text-xs uppercase tracking-widest flex items-center gap-2"
                  >
                    <Play size={11} /> {loading ? 'Tekshirilmoqda...' : 'Login'}
                  </button>
                </form>
              )}

              {activeChallenge.endpoint === 'search' && (
                <form onSubmit={handleSearch} className="space-y-3">
                  <div>
                    <label htmlFor="sql-search" className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mb-1.5 block">Mahsulot qidirish</label>
                    <input
                      id="sql-search"
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      className="w-full bg-black border border-white/[0.08] rounded-md p-3 text-white outline-none focus:border-white/30 transition-all font-mono text-sm"
                      placeholder="laptop"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-orange text-black px-5 py-2.5 font-medium rounded-md hover:bg-orange-light disabled:opacity-50 transition-all text-xs uppercase tracking-widest flex items-center gap-2"
                  >
                    <Play size={11} /> {loading ? 'Qidirilmoqda...' : 'Qidirish'}
                  </button>
                </form>
              )}

              {activeChallenge.endpoint === 'query' && (
                <form onSubmit={handleQuery} className="space-y-3">
                  <div>
                    <label htmlFor="sql-query" className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mb-1.5 block">SQL so'rov</label>
                    <textarea
                      id="sql-query"
                      value={customQuery}
                      onChange={e => setCustomQuery(e.target.value)}
                      className="w-full bg-black border border-white/[0.08] rounded-md p-3 text-white outline-none focus:border-white/30 transition-all font-mono text-sm h-24 resize-none"
                      placeholder="SELECT * FROM users"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-orange text-black px-5 py-2.5 font-medium rounded-md hover:bg-orange-light disabled:opacity-50 transition-all text-xs uppercase tracking-widest flex items-center gap-2"
                  >
                    <Play size={11} /> {loading ? 'Bajarilmoqda...' : 'Bajarish'}
                  </button>
                </form>
              )}

              <div className="mt-4 p-3 bg-black/40 border border-white/[0.04] rounded text-[11px] text-zinc-500 font-mono leading-relaxed">
                <span className="text-zinc-400">💡 Maslahat:</span> {activeChallenge.hint}
              </div>
            </div>

            {output && (
              <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-xl p-5 mb-5">
                <div className="flex items-center gap-2 mb-3">
                  <Terminal size={12} className="text-zinc-500" />
                  <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">So'rov natijasi</div>
                </div>
                {output.query && (
                  <div className="mb-3 p-2.5 bg-black/60 border border-white/[0.04] rounded text-[11px] font-mono text-zinc-500 break-all">
                    <span className="text-zinc-700">SQL:</span> {output.query}
                  </div>
                )}
                {output.error && (
                  <div className="mb-3 p-3 bg-white/[0.04] border border-white/[0.1] rounded text-sm text-white">
                    ❌ {output.error}
                  </div>
                )}
                {output.success && (
                  <div className="mb-3 p-3 bg-white/[0.06] border border-white/[0.15] rounded text-sm text-white">
                    ✅ Muvaffaqiyatli login! Siz admin sifatida kirdingiz.
                  </div>
                )}
                {output.rows && output.rows.length > 0 && (
                  <div className="bg-black/60 border border-white/[0.06] rounded p-3 overflow-x-auto">
                    <pre className="text-[11px] text-zinc-300 font-mono whitespace-pre-wrap">{JSON.stringify(output.rows, null, 2)}</pre>
                  </div>
                )}
                {output.hint && !output.flag && (
                  <div className="mt-3 p-3 bg-white/[0.02] border border-white/[0.06] rounded text-[12px] text-zinc-400">
                    💡 {output.hint}
                  </div>
                )}
              </div>
            )}

            {msg && (
              <div className={`p-3.5 rounded-md text-center font-medium text-xs uppercase tracking-widest font-mono mb-5 ${
                msg.type === 'success' ? 'bg-white/[0.06] text-white border border-white/[0.15] animate-pulse' :
                msg.type === 'error' ? 'bg-white/[0.02] text-zinc-300 border border-white/[0.08] animate-shake' :
                'bg-black/60 text-zinc-400 border border-white/[0.06]'
              }`}>
                {msg.text}
              </div>
            )}

            <div className="p-4 bg-[#0f0f0f] border border-white/[0.06] rounded-xl">
              <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-3 flex items-center justify-between">
                <span>Topilgan bayroqlar ({foundFlags.length}/{CHALLENGES.length})</span>
                {allSolved && currentUser?.labsSolved?.sql && (
                  <span className="text-white">✓ LAB YAKUNLANDI · +50 ball</span>
                )}
              </div>
              {foundFlags.length === 0 ? (
                <p className="text-zinc-600 text-xs font-mono">Hozircha hech qanday bayroq topilmagan. SQL Injection sintaksisini sinab ko'ring.</p>
              ) : (
                <div className="space-y-1.5">
                  {foundFlags.map((f, i) => {
                    const ft = flagTimes[f];
                    const startTime = currentUser?.labStartTimes?.sql;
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
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
