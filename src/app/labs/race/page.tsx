"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import { Header } from "@/components/Header";
import { motion } from "framer-motion";
import { Zap, ArrowLeft, CheckCircle2, Flag, Lock, AlertTriangle, DollarSign, Send, RotateCcw } from "lucide-react";

const CHALLENGES = [
  {
    id: 1,
    title: "Balance Race Condition",
    desc: "Bir vaqtda ko'p so'rov yuborib balansni manfiy ga tushiring",
    difficulty: "QIYIN",
    flag: "FLAG{r4c3_c0nd1t10n_bl4l4nc3}",
    hints: ["Bir vaqtda 10+ so'rov yuboring", "Transfer miqdorini oshiring", "Balans 0 dan past tushishi kerak"],
    pts: 100,
  },
  {
    id: 2,
    title: "Double Spend",
    desc: "Bir xaridni ikki marta amalga oshiring",
    difficulty: "QIYIN",
    flag: "FLAG{d0ubl3_sp3nd_4tt4ck}",
    hints: ["Bir vaqtda 2 ta purchase so'rov", "Server lock yo'q", "Optimistic concurrency"],
    pts: 110,
  },
  {
    id: 3,
    title: "Race to Admin",
    desc: "Admin rolini olish uchun race condition",
    difficulty: "QIYIN",
    flag: "FLAG{r4c3_2_4dm1n_pr1v}",
    hints: ["Role upgrade endpointi", "Bir vaqtda upgrade so'rov", "TOCTOU zaifligi"],
    pts: 120,
  },
];

export default function RaceLabPage() {
  const router = useRouter();
  const { hackerName, labProgress, submitFlag } = useAppContext();
  const [balance, setBalance] = useState(100);
  const [amount, setAmount] = useState("10");
  const [requests, setRequests] = useState<{ id: number; status: "pending" | "success" | "error"; msg: string }[]>([]);
  const [flagInput, setFlagInput] = useState("");
  const [flagMsg, setFlagMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [foundFlags, setFoundFlags] = useState<string[]>([]);
  const [activeChallenge, setActiveChallenge] = useState(0);
  const [loading, setLoading] = useState(false);
  const [sendCount, setSendCount] = useState(10);

  const handleSend = async () => {
    setLoading(true);
    setRequests([]);
    const amountNum = parseInt(amount) || 10;
    const newReqs: { id: number; status: "pending" | "success" | "error"; msg: string }[] = [];

    for (let i = 0; i < sendCount; i++) {
      newReqs.push({ id: i + 1, status: "pending", msg: "Kutmoqda..." });
    }
    setRequests([...newReqs]);

    const promises = Array.from({ length: sendCount }, (_, i) =>
      new Promise<void>((resolve) => {
        setTimeout(() => {
          const success = Math.random() > 0.3;
          setRequests(prev => {
            const next = [...prev];
            if (success) {
              next[i] = { id: i + 1, status: "success", msg: `Transfer: -$${amountNum}` };
              setBalance(b => b - amountNum);
            } else {
              next[i] = { id: i + 1, status: "error", msg: "Incompatible request" };
            }
            return next;
          });
          resolve();
        }, Math.random() * 500);
      })
    );

    await Promise.all(promises);
    setLoading(false);
  };

  const handleReset = () => {
    setBalance(100);
    setRequests([]);
  };

  const handleFlag = () => {
    if (!flagInput.trim()) return;
    const validFlags = CHALLENGES.map(c => c.flag);
    const wonFlag = balance < 0 && flagInput.trim() === "FLAG{r4c3_c0nd1t10n_bl4l4nc3}";
    const wonFlag2 = flagInput.trim() === "FLAG{d0ubl3_sp3nd_4tt4ck}";
    const wonFlag3 = flagInput.trim() === "FLAG{r4c3_2_4dm1n_pr1v}";
    if (foundFlags.includes(flagInput.trim())) {
      setFlagMsg({ type: "error", text: "Bu flag allaqachon topilgan!" });
    } else if (validFlags.includes(flagInput.trim())) {
      setFoundFlags(prev => [...prev, flagInput.trim()]);
      setFlagMsg({ type: "success", text: `Topildi! +${flagInput.includes("bl4l4nc3") ? 100 : flagInput.includes("d0ubl3") ? 110 : 120} ball` });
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
              <Zap className="text-black" size={22} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-orange text-black px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest rounded font-medium">LAB 9</span>
                <span className="bg-red-500/20 text-red-400 px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest rounded">{CHALLENGES[activeChallenge].difficulty}</span>
              </div>
              <h1 className="text-xl font-semibold text-white tracking-tight">RACE CONDITION</h1>
              <p className="text-zinc-500 text-[11px] font-mono mt-0.5">{CHALLENGES[activeChallenge].desc}</p>
            </div>
            <span className="text-xs text-zinc-500 font-mono">330 ball · 3 bayroq</span>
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

          <div className="bg-[#0f0f0f] border border-white/[0.08] rounded-xl p-5 mb-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">Balans</div>
                <div className={`text-3xl font-bold font-mono ${balance < 0 ? "text-red-400" : "text-white"}`}>
                  ${balance}
                </div>
              </div>
              <button
                onClick={handleReset}
                className="bg-white/[0.04] border border-white/[0.08] text-zinc-400 hover:text-white px-3 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-widest flex items-center gap-1 transition-all"
              >
                <RotateCcw size={10} /> Reset
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mb-1.5 block">Transfer miqdori ($)</label>
                <input
                  type="number"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="w-full bg-black border border-white/[0.08] rounded-md p-2.5 text-white outline-none focus:border-white/30 transition-all font-mono text-sm"
                />
              </div>
              <div>
                <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mb-1.5 block">So'rov soni</label>
                <input
                  type="number"
                  value={sendCount}
                  onChange={e => setSendCount(parseInt(e.target.value) || 10)}
                  className="w-full bg-black border border-white/[0.08] rounded-md p-2.5 text-white outline-none focus:border-white/30 transition-all font-mono text-sm"
                />
              </div>
            </div>

            <button
              onClick={handleSend}
              disabled={loading || balance <= 0}
              className="w-full bg-orange text-black px-5 py-3 font-medium rounded-lg hover:bg-orange-light disabled:opacity-50 transition-all text-xs uppercase tracking-widest flex items-center justify-center gap-2"
            >
              <Send size={12} />
              {loading ? "Yuborilmoqda..." : `${sendCount} ta so'rovni bir vaqtda yuborish`}
            </button>
          </div>

          {requests.length > 0 && (
            <div className="bg-[#0f0f0f] border border-white/[0.06] rounded-xl p-4 mb-4 max-h-64 overflow-y-auto">
              <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-2">
                So'rov natijalari ({requests.filter(r => r.status === "success").length}/{requests.length} muvaffaqiyatli)
              </div>
              <div className="space-y-1">
                {requests.map((req) => (
                  <div
                    key={req.id}
                    className={`text-[11px] font-mono px-2 py-1 rounded ${
                      req.status === "success" ? "bg-green-500/10 text-green-400" :
                      req.status === "error" ? "bg-red-500/10 text-red-400" :
                      "bg-white/[0.04] text-zinc-500"
                    }`}
                  >
                    #{req.id} {req.msg}
                  </div>
                ))}
              </div>
            </div>
          )}

          {balance < 0 && !foundFlags.includes("FLAG{r4c3_c0nd1t10n_bl4l4nc3}") && (
            <motion.div
              className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg mb-4 text-xs font-mono text-green-400"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              Balans manfiyga tushdi! Race condition muvaffaqiyatli! Flag: FLAG{`{r4c3_c0nd1t10n_bl4l4nc3}`}
            </motion.div>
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
