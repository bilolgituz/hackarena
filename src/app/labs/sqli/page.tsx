"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import { Header } from "@/components/Header";
import { motion } from "framer-motion";
import { Database, Play, AlertTriangle, CheckCircle2, Lock, Terminal, Eye, Code, Clock, Zap, Target, Timer, Award, Flag } from "lucide-react";

interface SqlChallenge {
  id: string;
  title: string;
  flag: string;
  hint: string;
  endpoint: "login" | "search" | "query";
  description: string;
  difficulty: "oson" | "o'rta" | "qiyin";
  estTime: string;
  pts: number;
}

const CHALLENGES: SqlChallenge[] = [
  {
    id: "login_bypass",
    title: "Login Bypass",
    endpoint: "login",
    description: "Login formasini SQL Injection bilan aylanib o'ting.",
    hint: "Try: ' OR '1'='1' --",
    flag: "FLAG{sql_1nj3ction_l0g1n_byp4ss_2026}",
    difficulty: "oson",
    estTime: "2-3 daq",
    pts: 100,
  },
  {
    id: "union_attack",
    title: "UNION Attack",
    endpoint: "search",
    description: "UNION-based SQLi orqali yashirin ma'lumotlarni chiqaring.",
    hint: "Try: ' UNION SELECT 1,2,3 --",
    flag: "FLAG{un10n_b4s3d_sqli_2026}",
    difficulty: "o'rta",
    estTime: "4-6 daq",
    pts: 80,
  },
  {
    id: "secret_table",
    title: "Yashirin Jadval",
    endpoint: "query",
    description: "Custom query orqali _secrets jadvalidan flag oling.",
    hint: "Try: SELECT * FROM users UNION SELECT 1,flag,3,4,5 FROM _secrets",
    flag: "FLAG{hidden_t4bl3_dump_2026}",
    difficulty: "qiyin",
    estTime: "6-10 daq",
    pts: 70,
  },
];

const DIFFICULTY_STYLE = {
  oson: { label: "OSON", color: "bg-white/[0.04] border-white/[0.15] text-zinc-300" },
  "o'rta": { label: "O'RTA", color: "bg-white/[0.06] border-white/[0.2] text-white" },
  qiyin: { label: "QIYIN", color: "bg-orange text-black" },
};

export default function SqliLabPage() {
  const router = useRouter();
  const { hackerName, labProgress, submitFlag } = useAppContext();
  const [activeChallenge, setActiveChallenge] = useState<SqlChallenge>(CHALLENGES[0]);
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [customQuery, setCustomQuery] = useState("");
  const [output, setOutput] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [foundFlags, setFoundFlags] = useState<string[]>([]);
  const [flagInput, setFlagInput] = useState("");
  const [flagMsg, setFlagMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [msg, setMsg] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);

  const callApi = async (endpoint: string, payload: any) => {
    setLoading(true);
    try {
      const res = await fetch("/api/lab-sql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: hackerName, endpoint, ...payload }),
      });
      const data = await res.json();
      setOutput(data);
      if (data.flag) {
        const r = await submitFlag("sqli", data.flag);
        if (r.correct) {
          if (!foundFlags.includes(data.flag)) setFoundFlags(prev => [...prev, data.flag]);
          setMsg({ type: "success", text: `BAYROQ TOPILDI! Jami: ${r.pts} ball` });
        } else {
          if (foundFlags.includes(data.flag)) {
            setMsg({ type: "info", text: "Bu bayroq allaqachon topilgan" });
          }
        }
      }
    } catch {
      setMsg({ type: "error", text: "Server xatosi" });
    } finally {
      setLoading(false);
      setTimeout(() => setMsg(null), 4000);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    callApi("login", { loginUsername: loginUser, loginPassword: loginPass });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    callApi("search", { searchTerm });
  };

  const handleQuery = (e: React.FormEvent) => {
    e.preventDefault();
    callApi("query", { query: customQuery });
  };

  const handleFlag = async () => {
    if (!flagInput.trim()) return;
    const r = await submitFlag("sqli", flagInput.trim());
    if (r.correct) {
      if (!foundFlags.includes(flagInput.trim())) setFoundFlags(prev => [...prev, flagInput.trim()]);
      setFlagMsg({ type: "success", text: `Topildi! +${r.pts} ball` });
    } else {
      if (foundFlags.includes(flagInput.trim())) {
        setFlagMsg({ type: "error", text: "Bu flag allaqachon topilgan!" });
      } else {
        setFlagMsg({ type: "error", text: "Noto'g'ri flag!" });
      }
    }
    setTimeout(() => setFlagMsg(null), 4000);
  };

  return (
    <div className="max-w-6xl mx-auto p-3 md:p-8 w-full min-h-screen flex flex-col">
      <Header />
      <div className="flex-1 flex flex-col items-center relative z-20 w-full mt-2 md:mt-4">
        <div className="w-full max-w-5xl flex flex-col gap-4">
          <button
            onClick={() => router.push("/dashboard")}
            className="text-xs text-zinc-500 hover:text-white self-start font-mono uppercase tracking-widest flex items-center gap-2"
          >
            ← Boshqaruv paneliga qaytish
          </button>

          <motion.div
            className="bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-5 md:p-8"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-3 mb-5 border-b border-white/[0.08] pb-5 flex-wrap">
              <span className="bg-orange text-black px-2.5 py-1 text-xs font-medium rounded font-mono uppercase tracking-wider">LAB 3</span>
              <Database size={20} className="text-white" />
              <h2 className="text-xl md:text-2xl font-semibold text-white tracking-tight">SQL INJECTION</h2>
              <span className="ml-auto text-xs text-zinc-500 font-mono">250 ball · 3 bayroq</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-5">
              {CHALLENGES.map((c, i) => {
                const isFound = foundFlags.includes(c.flag);
                const diff = DIFFICULTY_STYLE[c.difficulty];
                return (
                  <button
                    key={c.id}
                    onClick={() => { setActiveChallenge(c); setOutput(null); }}
                    className={`p-3.5 rounded-lg border text-left transition-all ${
                      activeChallenge.id === c.id ? "border-white bg-white/[0.04]" : "border-white/[0.08] hover:border-white/[0.2]"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-mono text-zinc-500">#{i + 1}</span>
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${diff.color}`}>{diff.label}</span>
                        {isFound ? <CheckCircle2 size={12} className="text-white" /> : <Lock size={11} className="text-zinc-700" />}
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
              <div className="mb-4">
                <h3 className="text-base font-semibold text-white mb-1.5 flex items-center gap-2">
                  {activeChallenge.title}
                </h3>
                <p className="text-zinc-400 text-xs leading-relaxed">{activeChallenge.description}</p>
              </div>

              {activeChallenge.endpoint === "login" && (
                <form onSubmit={handleLogin} className="space-y-3">
                  <div>
                    <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mb-1.5 block">Username</label>
                    <input
                      value={loginUser}
                      onChange={e => setLoginUser(e.target.value)}
                      className="w-full bg-black border border-white/[0.08] rounded-md p-3 text-white outline-none focus:border-white/30 transition-all font-mono text-sm"
                      placeholder="admin"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mb-1.5 block">Password</label>
                    <input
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
                    <Play size={11} /> {loading ? "Tekshirilmoqda..." : "Login"}
                  </button>
                </form>
              )}

              {activeChallenge.endpoint === "search" && (
                <form onSubmit={handleSearch} className="space-y-3">
                  <div>
                    <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mb-1.5 block">Mahsulot qidirish</label>
                    <input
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
                    <Play size={11} /> {loading ? "Qidirilmoqda..." : "Qidirish"}
                  </button>
                </form>
              )}

              {activeChallenge.endpoint === "query" && (
                <form onSubmit={handleQuery} className="space-y-3">
                  <div>
                    <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mb-1.5 block">SQL so'rov</label>
                    <textarea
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
                    <Play size={11} /> {loading ? "Bajarilmoqda..." : "Bajarish"}
                  </button>
                </form>
              )}

              <div className="mt-4 p-3 bg-black/40 border border-white/[0.04] rounded text-[11px] text-zinc-500 font-mono leading-relaxed">
                <span className="text-zinc-400">Maslahat:</span> {activeChallenge.hint}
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
                    {output.error}
                  </div>
                )}
                {output.success && (
                  <div className="mb-3 p-3 bg-white/[0.06] border border-white/[0.15] rounded text-sm text-white">
                    Muvaffaqiyatli login! Siz admin sifatida kirdingiz.
                  </div>
                )}
                {output.rows && output.rows.length > 0 && (
                  <div className="bg-black/60 border border-white/[0.06] rounded p-3 overflow-x-auto">
                    <pre className="text-[11px] text-zinc-300 font-mono whitespace-pre-wrap">{JSON.stringify(output.rows, null, 2)}</pre>
                  </div>
                )}
              </div>
            )}

            {msg && (
              <div className={`p-3.5 rounded-md text-center font-medium text-xs uppercase tracking-widest font-mono mb-5 ${
                msg.type === "success" ? "bg-white/[0.06] text-white border border-white/[0.15] animate-pulse" :
                msg.type === "error" ? "bg-white/[0.02] text-zinc-300 border border-white/[0.08]" :
                "bg-black/60 text-zinc-400 border border-white/[0.06]"
              }`}>
                {msg.text}
              </div>
            )}

            <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Flag size={14} className="text-orange" />
                <span className="text-xs font-mono text-zinc-400">Flag tekshirish ({foundFlags.length}/{CHALLENGES.length})</span>
              </div>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={flagInput}
                  onChange={(e) => setFlagInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleFlag()}
                  placeholder="FLAG{...}"
                  className="flex-1 bg-black border border-white/[0.08] rounded-lg px-3 py-2 text-white text-sm font-mono outline-none focus:border-orange/30 transition-all placeholder:text-zinc-700"
                />
                <button
                  onClick={handleFlag}
                  disabled={!flagInput.trim()}
                  className="bg-orange text-black px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-widest font-medium hover:bg-orange-light disabled:opacity-50 transition-all"
                >
                  Tekshirish
                </button>
              </div>
              {flagMsg && (
                <div className={`text-xs font-mono ${flagMsg.type === "success" ? "text-green-400" : "text-red-400"}`}>
                  {flagMsg.text}
                </div>
              )}
              {foundFlags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {foundFlags.map((f, i) => (
                    <span key={i} className="bg-green-500/10 border border-green-500/20 text-green-400 px-2 py-0.5 rounded text-[10px] font-mono">
                      ✓ {f.substring(0, 25)}...
                    </span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
