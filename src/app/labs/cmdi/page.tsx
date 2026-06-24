"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import { Header } from "@/components/Header";
import { motion } from "framer-motion";
import { Terminal, ArrowLeft, CheckCircle2, Flag, Lock, Zap, AlertTriangle } from "lucide-react";

type ApiResult = { output?: string; error?: string; success?: boolean };

const CHALLENGES = [
  {
    id: 1,
    title: "OS Command Injection",
    desc: "Ping buyrug'iga command injection orqali kirib, flag ni toping",
    difficulty: "O'RTA",
    flag: "FLAG{cmd1_1nj3ct10n_mast3r}",
    hints: ["; buyruqdan foydalaning", "OR operatorini sinab ko'ring", "Backtick ` ishlating"],
  },
  {
    id: 2,
    title: "Blind Command Injection",
    desc: "Server javob ko'rsatmasdan ham command injection mumkinligini isbotlang",
    difficulty: "QIYIN",
    flag: "FLAG{bl1nd_cmd_1s_d4ng3r0us}",
    hints: ["Out-of-band usuli", "Timeout orqali tekshiring", "DNS lookup ishlating"],
  },
];

export default function CmdiLabPage() {
  const router = useRouter();
  const { hackerName, labProgress, submitFlag } = useAppContext();
  const [input, setInput] = useState("");
  const [result, setResult] = useState<ApiResult | null>(null);
  const [flagInput, setFlagInput] = useState("");
  const [flagMsg, setFlagMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [foundFlags, setFoundFlags] = useState<string[]>([]);
  const [activeChallenge, setActiveChallenge] = useState(0);
  const [loading, setLoading] = useState(false);
  const termRef = useRef<HTMLDivElement>(null);

  const handleSubmit = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/lab-cmdi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: input.trim() }),
      });
      const data = await res.json();
      setResult(data);
      if (termRef.current) termRef.current.scrollTop = termRef.current.scrollHeight;
    } catch {
      setResult({ error: "Server xatosi" });
    }
    setLoading(false);
  };

  const handleFlag = async () => {
    if (!flagInput.trim()) return;
    const res = await submitFlag("cmdi", flagInput.trim());
    if (res.correct) {
      if (!foundFlags.includes(flagInput.trim())) {
        setFoundFlags(prev => [...prev, flagInput.trim()]);
      }
      setFlagMsg({ type: "success", text: `✓ Topildi! +${res.pts} ball` });
    } else {
      if (foundFlags.includes(flagInput.trim())) {
        setFlagMsg({ type: "error", text: "Bu flag allaqachon topilgan!" });
      } else {
        setFlagMsg({ type: "error", text: "Noto'g'ri flag! Qayta urinib ko'ring." });
      }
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
              <Terminal className="text-black" size={22} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-orange text-black px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest rounded font-medium">LAB 2</span>
                <span className="bg-red-500/20 text-red-400 px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest rounded">{CHALLENGES[activeChallenge].difficulty}</span>
              </div>
              <h1 className="text-xl font-semibold text-white tracking-tight">COMMAND INJECTION</h1>
              <p className="text-zinc-500 text-[11px] font-mono mt-0.5">{CHALLENGES[activeChallenge].desc}</p>
            </div>
            <span className="text-xs text-zinc-500 font-mono">54 ball · 2 bayroq</span>
          </div>

          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            {CHALLENGES.map((ch, i) => {
              const isFound = foundFlags.includes(ch.flag);
              return (
                <button
                  key={ch.id}
                  onClick={() => setActiveChallenge(i)}
                  className={`shrink-0 px-3 py-1.5 rounded-md text-xs font-mono transition-all flex items-center gap-1.5 ${
                    i === activeChallenge
                      ? "bg-orange text-black"
                      : "bg-white/[0.04] border border-white/[0.08] text-zinc-400 hover:text-white"
                  }`}
                >
                  {ch.title}
                  {isFound && <CheckCircle2 size={10} />}
                </button>
              );
            })}
          </div>

          <div className="bg-black border border-white/[0.06] rounded-xl p-4 mb-4">
            <div className="flex items-center gap-2 mb-3">
              <Terminal size={14} className="text-orange" />
              <span className="text-xs font-mono text-zinc-400">Terminal</span>
            </div>
            <div ref={termRef} className="bg-[#0a0a0a] border border-white/[0.04] rounded-lg p-3 mb-3 max-h-48 overflow-y-auto">
              <div className="text-[11px] font-mono text-green-500 mb-1">$ ping -c 1 [target]</div>
              <div className="text-[11px] font-mono text-zinc-500 mb-2">Serverga ping yuborilmoqda...</div>
              {result && (
                <pre className="whitespace-pre-wrap break-all text-[11px] font-mono text-zinc-300">
                  {result.output || result.error}
                </pre>
              )}
            </div>
            <div className="flex gap-2">
              <div className="flex-1 flex items-center bg-[#0a0a0a] border border-white/[0.08] rounded-lg px-3 py-2 focus-within:border-orange/30 transition-all">
                <span className="text-orange font-mono text-sm mr-2">$</span>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                  placeholder="ping 127.0.0.1"
                  className="flex-1 bg-transparent text-white text-sm font-mono outline-none placeholder:text-zinc-700"
                  disabled={loading}
                />
              </div>
              <button
                onClick={handleSubmit}
                disabled={loading || !input.trim()}
                className="bg-orange text-black px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-widest font-medium hover:bg-orange-light disabled:opacity-50 transition-all"
              >
                {loading ? "..." : "Bajarish"}
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {["ping 127.0.0.1", "ping 127.0.0.1; ls", "ping 127.0.0.1; cat flag.txt", "127.0.0.1 || cat /flag"].map((cmd, i) => (
                <button
                  key={i}
                  onClick={() => setInput(cmd)}
                  className="text-[10px] font-mono bg-white/[0.04] border border-white/[0.06] hover:border-orange/30 text-zinc-400 px-2 py-0.5 rounded transition-all"
                >
                  {cmd.length > 30 ? cmd.slice(0, 30) + "..." : cmd}
                </button>
              ))}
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
