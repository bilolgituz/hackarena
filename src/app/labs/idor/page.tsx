"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import { Header } from "@/components/Header";
import { motion } from "framer-motion";
import { Key, ArrowLeft, CheckCircle2, Flag, Lock, Zap, AlertTriangle, Search } from "lucide-react";

type ApiResult = {
  data?: any;
  error?: string;
  success?: boolean;
};

const CHALLENGES = [
  {
    id: 1,
    title: "IDOR - Profil",
    desc: "ID orqali boshqa foydalanuvchi profilini ko'ring",
    difficulty: "OSON",
    flag: "FLAG{1d0r_pr0f1l_4cc3ss}",
    hints: ["ID parametrini o'zgartiring", "URLdagi raqamni sinab ko'ring", "Boshqa IDlarni sinang"],
  },
  {
    id: 2,
    title: "IDOR - Fayl",
    desc: "ID orqali boshqa foydalanuvchi fayllarini yuklab oling",
    difficulty: "O'RTA",
    flag: "FLAG{1d0r_f1l3_d0wnl04d}",
    hints: ["Fayl ID sini o'zgartiring", "Parametrdagi qiymatlarni sinang", "Boshqa foydalanuvchi IDlarini sinab ko'ring"],
  },
  {
    id: 3,
    title: "IDOR - Ma'lumotlar",
    desc: "IDOR orqali boshqa foydalanuvchi maxfiy ma'lumotlariga kiring",
    difficulty: "QIYIN",
    flag: "FLAG{1d0r_d4t4_br34ch}",
    hints: ["API endpointlarini tekshiring", "ID larni sequential sinang", "Boshqa usullarni sinab ko'ring"],
  },
];

const MOCK_USERS = [
  { id: 1, name: "Admin", email: "admin@hackarena.uz", role: "admin", secret: "SECRET{admin_data}" },
  { id: 2, name: "Student", email: "student@hackarena.uz", role: "user", secret: "SECRET{student_data}" },
  { id: 3, name: "Ali Valiyev", email: "ali@hackarena.uz", role: "user", secret: "SECRET{ali_data}" },
  { id: 4, name: "Olim Karimov", email: "olim@hackarena.uz", role: "user", secret: "SECRET{olim_data}" },
  { id: 5, name: "Zilola Ahmadova", email: "zilola@hackarena.uz", role: "user", secret: "SECRET{zilola_data}" },
];

export default function IdorLabPage() {
  const router = useRouter();
  const { currentUser, submitLabFlag, markLabSolved, startLabAttempt, setCurrentActivity, isLoaded } = useAppContext();
  const [userId, setUserId] = useState("1");
  const [result, setResult] = useState<ApiResult | null>(null);
  const [flagInput, setFlagInput] = useState("");
  const [flagMsg, setFlagMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [foundFlags, setFoundFlags] = useState<string[]>([]);
  const [activeChallenge, setActiveChallenge] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isLoaded || !currentUser) return;
    setFoundFlags(currentUser.labFlags?.idor || []);
    setCurrentActivity("Lab: IDOR");
    startLabAttempt("idor");
  }, [currentUser?.username, isLoaded]);

  if (!isLoaded || !currentUser) return (
    <div className="min-h-screen flex items-center justify-center bg-black">
      <div className="w-8 h-8 border-2 border-white/[0.1] border-t-white rounded-full animate-spin" />
    </div>
  );

  const handleSubmit = async () => {
    if (!userId.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/lab-idor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: parseInt(userId), challenge: activeChallenge }),
      });
      const data = await res.json();
      setResult(data);
    } catch {
      setResult({ error: "Server xatosi" });
    }
    setLoading(false);
  };

  const handleFlag = () => {
    if (!flagInput.trim()) return;
    const res = submitLabFlag("idor", flagInput.trim(), 27);
    if (res.success) {
      const newFlags = [...foundFlags, flagInput.trim()];
      setFlagMsg({ type: "success", text: "✓ Topildi! +27 ball" });
      setFoundFlags(newFlags);
      if (newFlags.length >= CHALLENGES.length) {
        markLabSolved("idor");
      }
    } else if (res.alreadyFound) {
      setFlagMsg({ type: "error", text: "Bu flag allaqachon topilgan!" });
    } else {
      setFlagMsg({ type: "error", text: "Noto'g'ri flag! Qayta urinib ko'ring." });
    }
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
              <Key className="text-black" size={22} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-orange text-black px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest rounded font-medium">LAB 6</span>
                <span className="bg-red-500/20 text-red-400 px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest rounded">{CHALLENGES[activeChallenge].difficulty}</span>
              </div>
              <h1 className="text-xl font-semibold text-white tracking-tight">INSECURE DIRECT OBJECT REFERENCE</h1>
              <p className="text-zinc-500 text-[11px] font-mono mt-0.5">{CHALLENGES[activeChallenge].desc}</p>
            </div>
          </div>

          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            {CHALLENGES.map((ch, i) => (
              <button
                key={ch.id}
                onClick={() => { setActiveChallenge(i); setResult(null); }}
                className={`shrink-0 px-3 py-1.5 rounded-md text-xs font-mono transition-all ${
                  i === activeChallenge
                    ? "bg-orange text-black"
                    : "bg-white/[0.04] border border-white/[0.08] text-zinc-400 hover:text-white"
                }`}
              >
                {ch.title}
              </button>
            ))}
          </div>

          <div className="bg-black border border-white/[0.06] rounded-xl p-4 mb-4">
            <div className="flex items-center gap-2 mb-3">
              <Search size={14} className="text-orange" />
              <span className="text-xs font-mono text-zinc-400">API so'rov</span>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-1.5" htmlFor="idor-input">
                  Foydalanuvchi ID kiriting
                </label>
                <div className="flex gap-2">
                  <input
                    id="idor-input"
                    type="number"
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                    placeholder="1, 2, 3, 4, 5..."
                    className="flex-1 bg-[#0a0a0a] border border-white/[0.08] rounded-lg px-3 py-2 text-white text-sm font-mono outline-none focus:border-orange/30 transition-all placeholder:text-zinc-700"
                    disabled={loading}
                  />
                  <button
                    onClick={handleSubmit}
                    disabled={loading || !userId.trim()}
                    className="bg-orange text-black px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-widest font-medium hover:bg-orange-light disabled:opacity-50 transition-all"
                  >
                    {loading ? "..." : "So'rov yuborish"}
                  </button>
                </div>
              </div>

              {result && (
                <div className={`p-3 rounded-lg text-xs font-mono ${result.error ? "bg-red-500/10 border border-red-500/20 text-red-400" : "bg-white/[0.04] border border-white/[0.08] text-zinc-300"}`}>
                  {result.data ? (
                    <div className="space-y-1">
                      <div className="text-orange mb-2">ID: {result.data.id}</div>
                      <div>Ism: {result.data.name}</div>
                      <div>Email: {result.data.email}</div>
                      <div>Rol: {result.data.role}</div>
                      <div className="text-yellow-400">Maxfiy: {result.data.secret}</div>
                    </div>
                  ) : (
                    <pre className="whitespace-pre-wrap break-all">{result.error || "Noma'lum xatolik"}</pre>
                  )}
                </div>
              )}

              <div className="bg-[#0a0a0a] border border-white/[0.04] rounded-lg p-3">
                <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-2">Mavjud foydalanuvchilar</div>
                <div className="flex flex-wrap gap-2">
                  {MOCK_USERS.map(u => (
                    <button
                      key={u.id}
                      onClick={() => setUserId(String(u.id))}
                      className="bg-white/[0.04] border border-white/[0.06] px-2 py-1 rounded text-[10px] font-mono text-zinc-400 hover:text-white hover:border-orange/30 transition-all"
                    >
                      ID:{u.id} - {u.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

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

          <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Flag size={14} className="text-orange" />
              <span className="text-xs font-mono text-zinc-400">Flag tekshirish</span>
            </div>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={flagInput}
                onChange={(e) => setFlagInput(e.target.value)}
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
                    ✓ {f.substring(0, 20)}...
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
