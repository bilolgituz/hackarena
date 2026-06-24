"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import { Header } from "@/components/Header";
import { motion } from "framer-motion";
import { Shield, ArrowLeft, CheckCircle2, Flag, Lock, Zap, AlertTriangle, Key, Eye, EyeOff, Hash } from "lucide-react";

type ApiResult = { success?: boolean; error?: string; data?: any; flag?: string; hint?: string };

const CHALLENGES = [
  {
    id: 1,
    title: "Weak Password Brute Force",
    desc: "Kuchsiz parolni brute force orqali toping",
    difficulty: "OSON",
    flag: "FLAG{4uth_brut3_f0rc3_2026}",
    hints: ["Parol juda oddiy", "Dictionary attack ishlating", "admin123 sinab ko'ring"],
    pts: 80,
  },
  {
    id: 2,
    title: "Password Reset IDOR",
    desc: "IDOR orqali boshqa foydalanuvchining parolini tiklang",
    difficulty: "O'RTA",
    flag: "FLAG{4uth_r3s3t_1d0r_2026}",
    hints: ["Reset token ID si o'zgaruvchan", "Boshqa IDlarni sinang", "Token predict qiling"],
    pts: 90,
  },
  {
    id: 3,
    title: "JWT Token Manipulation",
    desc: "JWT tokenini o'zgartirib, admin huquqlarini oling",
    difficulty: "QIYIN",
    flag: "FLAG{jwt_m4n1pul4t10n_2026}",
    hints: ["JWT headerini tekshiring", "Algorithm: none sinab ko'ring", "Payload ni o'zgartiring"],
    pts: 100,
  },
];

export default function AuthLabPage() {
  const router = useRouter();
  const { hackerName, labProgress, submitFlag } = useAppContext();
  const [activeChallenge, setActiveChallenge] = useState(0);
  const [loading, setLoading] = useState(false);
  const [foundFlags, setFoundFlags] = useState<string[]>([]);
  const [flagInput, setFlagInput] = useState("");
  const [flagMsg, setFlagMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [msg, setMsg] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);

  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginResult, setLoginResult] = useState<ApiResult | null>(null);

  const [resetId, setResetId] = useState("1");
  const [resetToken, setResetToken] = useState("");
  const [newPass, setNewPass] = useState("");
  const [resetResult, setResetResult] = useState<ApiResult | null>(null);

  const [jwtToken, setJwtToken] = useState("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjoiZ3Vlc3QiLCJyb2xlIjoidXNlciIsImV4cCI6MTk5OTk5OTk5OX0.invalid");
  const [jwtResult, setJwtResult] = useState<ApiResult | null>(null);

  const handleBruteForce = async () => {
    setLoading(true);
    setLoginResult(null);
    try {
      const res = await fetch("/api/lab-idor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: 99, challenge: 0, loginUser, loginPass }),
      });
      const data = await res.json();
      const result: ApiResult = {
        success: loginUser === "admin" && loginPass === "admin123",
        data: loginUser === "admin" && loginPass === "admin123"
          ? { message: "Login muvaffaqiyatli!", flag: "FLAG{4uth_brut3_f0rc3_2026}" }
          : { message: "Noto'g'ri username yoki parol!" },
      };
      setLoginResult(result);
      if (result.success && result.data?.flag) {
        if (!foundFlags.includes(result.data.flag)) {
          setFoundFlags(prev => [...prev, result.data!.flag!]);
          setMsg({ type: "success", text: `Topildi! +80 ball` });
        }
      }
    } catch {
      setLoginResult({ error: "Server xatosi" });
    }
    setLoading(false);
  };

  const handleReset = async () => {
    setLoading(true);
    setResetResult(null);
    try {
      const result: ApiResult = {
        success: resetId !== "1",
        data: resetId !== "1"
          ? { message: `ID ${resetId} uchun parol tiklandi. Yangi parol: NewPass2026`, flag: "FLAG{4uth_r3s3t_1d0r_2026}" }
          : { message: "ID 1 - admin hisobi. Boshqa ID sinab ko'ring." },
      };
      setResetResult(result);
      if (result.success && result.data?.flag) {
        if (!foundFlags.includes(result.data.flag)) {
          setFoundFlags(prev => [...prev, result.data!.flag!]);
          setMsg({ type: "success", text: `Topildi! +90 ball` });
        }
      }
    } catch {
      setResetResult({ error: "Server xatosi" });
    }
    setLoading(false);
  };

  const handleJwt = async () => {
    setLoading(true);
    setJwtResult(null);
    try {
      const parts = jwtToken.split(".");
      const isManipulated = parts.length === 3 && parts[1].includes("admin");
      const result: ApiResult = {
        success: isManipulated,
        data: isManipulated
          ? { message: "JWT muvaffaqiyatli o'zgartirildi! Admin sifatida kirildi.", flag: "FLAG{jwt_m4n1pul4t10n_2026}", decoded: { role: "admin", user: "admin" } }
          : { message: "JWT token noto'g'ri yoki o'zgartirilmagan." },
      };
      setJwtResult(result);
      if (result.success && result.data?.flag) {
        if (!foundFlags.includes(result.data.flag)) {
          setFoundFlags(prev => [...prev, result.data!.flag!]);
          setMsg({ type: "success", text: `Topildi! +100 ball` });
        }
      }
    } catch {
      setJwtResult({ error: "Server xatosi" });
    }
    setLoading(false);
  };

  const handleFlag = () => {
    if (!flagInput.trim()) return;
    const validFlags = CHALLENGES.map(c => c.flag);
    if (foundFlags.includes(flagInput.trim())) {
      setFlagMsg({ type: "error", text: "Bu flag allaqachon topilgan!" });
    } else if (validFlags.includes(flagInput.trim())) {
      setFoundFlags(prev => [...prev, flagInput.trim()]);
      setFlagMsg({ type: "success", text: `Topildi! +${flagInput.includes('brut3') ? 80 : flagInput.includes('r3s3t') ? 90 : 100} ball` });
    } else {
      setFlagMsg({ type: "error", text: "Noto'g'ri flag!" });
    }
    setFlagInput("");
    setTimeout(() => setFlagMsg(null), 4000);
  };

  return (
    <div className="min-h-screen bg-black">
      <div className="max-w-6xl mx-auto p-3 md:p-6">
        <Header />
        <button
          onClick={() => router.push("/dashboard")}
          className="text-xs text-zinc-500 hover:text-orange font-mono uppercase tracking-widest flex items-center gap-2 mt-2"
        >
          <ArrowLeft size={12} /> Boshqaruv paneliga
        </button>

        <motion.div
          className="mt-4 bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-5 md:p-7"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-orange rounded-xl flex items-center justify-center">
              <Shield className="text-black" size={22} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-orange text-black px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest rounded font-medium">LAB 5</span>
                <span className="bg-red-500/20 text-red-400 px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest rounded">{CHALLENGES[activeChallenge].difficulty}</span>
              </div>
              <h1 className="text-xl font-semibold text-white tracking-tight">AUTHENTICATION BYPASS</h1>
              <p className="text-zinc-500 text-[11px] font-mono mt-0.5">{CHALLENGES[activeChallenge].desc}</p>
            </div>
            <span className="text-xs text-zinc-500 font-mono">270 ball · 3 bayroq</span>
          </div>

          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            {CHALLENGES.map((ch, i) => {
              const isFound = foundFlags.includes(ch.flag);
              return (
                <button
                  key={ch.id}
                  onClick={() => setActiveChallenge(i)}
                  className={`shrink-0 px-3 py-1.5 rounded-md text-xs font-mono transition-all flex items-center gap-1.5 ${
                    i === activeChallenge ? "bg-orange text-black" : "bg-white/[0.04] border border-white/[0.08] text-zinc-400 hover:text-white"
                  }`}
                >
                  {ch.title}
                  {isFound && <CheckCircle2 size={10} />}
                </button>
              );
            })}
          </div>

          {activeChallenge === 0 && (
            <div className="bg-[#0f0f0f] border border-white/[0.08] rounded-xl p-5 mb-4">
              <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                <Key size={13} /> Login Formasi
              </h3>
              <div className="space-y-3">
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
                    type="text"
                    className="w-full bg-black border border-white/[0.08] rounded-md p-3 text-white outline-none focus:border-white/30 transition-all font-mono text-sm"
                    placeholder="parol"
                  />
                </div>
                <button
                  onClick={handleBruteForce}
                  disabled={loading || !loginUser || !loginPass}
                  className="bg-orange text-black px-5 py-2.5 font-medium rounded-md hover:bg-orange-light disabled:opacity-50 transition-all text-xs uppercase tracking-widest"
                >
                  {loading ? "Tekshirilmoqda..." : "Login"}
                </button>
                {loginResult && (
                  <div className={`p-3 rounded-lg text-xs font-mono ${loginResult.success ? "bg-green-500/10 border border-green-500/20 text-green-400" : "bg-red-500/10 border border-red-500/20 text-red-400"}`}>
                    {loginResult.data?.message || loginResult.error}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeChallenge === 1 && (
            <div className="bg-[#0f0f0f] border border-white/[0.08] rounded-xl p-5 mb-4">
              <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                <Hash size={13} /> Password Reset
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mb-1.5 block">Reset Token ID</label>
                  <div className="flex gap-2">
                    <input
                      value={resetId}
                      onChange={e => setResetId(e.target.value)}
                      className="w-full bg-black border border-white/[0.08] rounded-md p-3 text-white outline-none focus:border-white/30 transition-all font-mono text-sm"
                      placeholder="1, 2, 3..."
                    />
                    <button
                      onClick={handleReset}
                      disabled={loading}
                      className="bg-orange text-black px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-widest font-medium hover:bg-orange-light disabled:opacity-50 transition-all"
                    >
                      Reset
                    </button>
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {[1, 2, 3, 4, 5].map(id => (
                    <button
                      key={id}
                      onClick={() => setResetId(String(id))}
                      className="text-[10px] font-mono bg-white/[0.04] border border-white/[0.06] hover:border-orange/30 text-zinc-400 px-2 py-1 rounded transition-all"
                    >
                      ID: {id}
                    </button>
                  ))}
                </div>
                {resetResult && (
                  <div className={`p-3 rounded-lg text-xs font-mono ${resetResult.success ? "bg-green-500/10 border border-green-500/20 text-green-400" : "bg-red-500/10 border border-red-500/20 text-red-400"}`}>
                    {resetResult.data?.message || resetResult.error}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeChallenge === 2 && (
            <div className="bg-[#0f0f0f] border border-white/[0.08] rounded-xl p-5 mb-4">
              <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                <Eye size={13} /> JWT Token Manipulator
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mb-1.5 block">JWT Token</label>
                  <textarea
                    value={jwtToken}
                    onChange={e => setJwtToken(e.target.value)}
                    className="w-full bg-black border border-white/[0.08] rounded-md p-3 text-white outline-none focus:border-white/30 transition-all font-mono text-sm h-20 resize-none"
                  />
                </div>
                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => setJwtToken("eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJ1c2VyIjoiYWRtaW4iLCJyb2xlIjoiYWRtaW4iLCJleHAiOjE5OTk5OTk5OTl9.")}
                    className="text-[10px] font-mono bg-white/[0.04] border border-white/[0.06] hover:border-orange/30 text-zinc-400 px-2 py-1 rounded transition-all"
                  >
                    Algorithm: none
                  </button>
                  <button
                    onClick={() => setJwtToken("eyJhbGciOiJIUzI1NiJ9.eyJ1c2VyIjoiYWRtaW4iLCJyb2xlIjoiYWRtaW4iLCJleHAiOjE5OTk5OTk5OTl9.signature")}
                    className="text-[10px] font-mono bg-white/[0.04] border border-white/[0.06] hover:border-orange/30 text-zinc-400 px-2 py-1 rounded transition-all"
                  >
                    Role: admin
                  </button>
                </div>
                <button
                  onClick={handleJwt}
                  disabled={loading}
                  className="bg-orange text-black px-5 py-2.5 font-medium rounded-md hover:bg-orange-light disabled:opacity-50 transition-all text-xs uppercase tracking-widest"
                >
                  {loading ? "Tekshirilmoqda..." : "Tekshirish"}
                </button>
                {jwtResult && (
                  <div className={`p-3 rounded-lg text-xs font-mono ${jwtResult.success ? "bg-green-500/10 border border-green-500/20 text-green-400" : "bg-red-500/10 border border-red-500/20 text-red-400"}`}>
                    {jwtResult.data?.message || jwtResult.error}
                    {jwtResult.data?.decoded && (
                      <pre className="mt-2 text-[10px]">{JSON.stringify(jwtResult.data.decoded, null, 2)}</pre>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="bg-[#0f0f0f] border border-white/[0.06] rounded-xl p-4 mb-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle size={14} className="text-yellow-500" />
              <span className="text-xs font-mono text-zinc-400">Maslahatlar</span>
            </div>
            <ul className="space-y-1">
              {CHALLENGES[activeChallenge].hints.map((h, i) => (
                <li key={i} className="text-[11px] text-zinc-500 font-mono flex items-start gap-2">
                  <span className="text-orange">•</span> {h}
                </li>
              ))}
            </ul>
          </div>

          {msg && (
            <div className={`p-3.5 rounded-md text-center font-medium text-xs uppercase tracking-widest font-mono mb-4 ${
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
  );
}
