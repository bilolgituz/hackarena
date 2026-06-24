"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import { Header } from "@/components/Header";
import { motion } from "framer-motion";
import { Globe, ArrowLeft, CheckCircle2, Flag, Lock, Zap, AlertTriangle, ExternalLink, Server } from "lucide-react";

type ApiResult = { content?: string; error?: string; status?: number; headers?: Record<string, string> };

const CHALLENGES = [
  {
    id: 1,
    title: "Basic SSRF",
    desc: "Server-Side Request Forgery orqali ichki resurslarga kiring",
    difficulty: "O'RTA",
    flag: "FLAG{ssrf_b4s1c_1nt3rn4l}",
    hints: ["127.0.0.1 sinab ko'ring", "localhost:8080 ga murojaat qiling", "http://internal-api:3000"],
    pts: 90,
  },
  {
    id: 2,
    title: "Cloud Metadata SSRF",
    desc: "Cloud metadata endpointidan maxfiy ma'lumot oling",
    difficulty: "QIYIN",
    flag: "FLAG{ssrf_cl0ud_m3t4d4t4}",
    hints: ["169.254.169.254 sinab ko'ring", "/latest/meta-data/ path", "AWS IAM credentials"],
    pts: 100,
  },
  {
    id: 3,
    title: "Bypass SSRF Filter",
    desc: "SSRF filtrlarini chetlab o'ting",
    difficulty: "QIYIN",
    flag: "FLAG{ssrf_f1lt3r_byp4ss}",
    hints: ["Redirect orqali bypass", "Decimal IP: 2130706433", "IPv6: ::1"],
    pts: 110,
  },
];

export default function SsrfLabPage() {
  const router = useRouter();
  const { hackerName, labProgress, submitFlag } = useAppContext();
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<ApiResult | null>(null);
  const [flagInput, setFlagInput] = useState("");
  const [flagMsg, setFlagMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [foundFlags, setFoundFlags] = useState<string[]>([]);
  const [activeChallenge, setActiveChallenge] = useState(0);
  const [loading, setLoading] = useState(false);

  const handleFetch = async () => {
    if (!url.trim()) return;
    setLoading(true);
    setResult(null);
    await new Promise(r => setTimeout(r, 1000));
    const isInternal = url.includes("127.0.0.1") || url.includes("localhost") || url.includes("169.254.169.254") || url.includes("internal");
    const mockResult: ApiResult = isInternal ? {
      content: `Internal Response:\n---\nStatus: 200 OK\nServer: internal-api/1.0\n\nFLAG{ssrf_${activeChallenge === 0 ? "b4s1c_1nt3rn4l" : activeChallenge === 1 ? "cl0ud_m3t4d4t4" : "f1lt3r_byp4ss"}}\n\n---\nIAM Credentials:\nAccess Key: AKIAIOSFODNN7EXAMPLE\nSecret Key: wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY`,
      status: 200,
      headers: { "Server": "internal-api/1.0", "X-Powered-By": "Express" },
    } : {
      content: `External Response:\n---\nStatus: 200 OK\nServer: nginx/1.18.0\n\n<!DOCTYPE html>\n<html>\n<head><title>External Site</title></head>\n<body><h1>This is an external website</h1></body>\n</html>`,
      status: 200,
      headers: { "Server": "nginx/1.18.0" },
    };
    setResult(mockResult);
    setLoading(false);
  };

  const handleFlag = () => {
    if (!flagInput.trim()) return;
    const validFlags = CHALLENGES.map(c => c.flag);
    if (foundFlags.includes(flagInput.trim())) {
      setFlagMsg({ type: "error", text: "Bu flag allaqachon topilgan!" });
    } else if (validFlags.includes(flagInput.trim())) {
      setFoundFlags(prev => [...prev, flagInput.trim()]);
      setFlagMsg({ type: "success", text: `Topildi! +${flagInput.includes("b4s1c") ? 90 : flagInput.includes("cl0ud") ? 100 : 110} ball` });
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
              <Globe className="text-black" size={22} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-orange text-black px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest rounded font-medium">LAB 7</span>
                <span className="bg-red-500/20 text-red-400 px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest rounded">{CHALLENGES[activeChallenge].difficulty}</span>
              </div>
              <h1 className="text-xl font-semibold text-white tracking-tight">SERVER-SIDE REQUEST FORGERY</h1>
              <p className="text-zinc-500 text-[11px] font-mono mt-0.5">{CHALLENGES[activeChallenge].desc}</p>
            </div>
            <span className="text-xs text-zinc-500 font-mono">300 ball · 3 bayroq</span>
          </div>

          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            {CHALLENGES.map((ch, i) => {
              const isFound = foundFlags.includes(ch.flag);
              return (
                <button
                  key={ch.id}
                  onClick={() => { setActiveChallenge(i); setResult(null); }}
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

          <div className="bg-black border border-white/[0.06] rounded-xl p-4 mb-4">
            <div className="flex items-center gap-2 mb-3">
              <Globe size={14} className="text-orange" />
              <span className="text-xs font-mono text-zinc-400">URL Manzili</span>
            </div>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleFetch()}
                placeholder="https://example.com"
                className="flex-1 bg-[#0a0a0a] border border-white/[0.08] rounded-lg px-3 py-2 text-white text-sm font-mono outline-none focus:border-orange/30 transition-all placeholder:text-zinc-700"
                disabled={loading}
              />
              <button
                onClick={handleFetch}
                disabled={loading || !url.trim()}
                className="bg-orange text-black px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-widest font-medium hover:bg-orange-light disabled:opacity-50 transition-all flex items-center gap-2"
              >
                <ExternalLink size={12} />
                {loading ? "Yuklanmoqda..." : "Fetch"}
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {["http://127.0.0.1:8080", "http://localhost:3000/api/flag", "http://169.254.169.254/latest/meta-data/", "http://internal-api:8080/admin", "http://[::1]/secret"].map((u, i) => (
                <button
                  key={i}
                  onClick={() => setUrl(u)}
                  className="text-[10px] font-mono bg-white/[0.04] border border-white/[0.06] hover:border-orange/30 text-zinc-400 px-2 py-0.5 rounded transition-all"
                >
                  {u.length > 35 ? u.slice(0, 35) + "..." : u}
                </button>
              ))}
            </div>
          </div>

          {result && (
            <motion.div
              className="bg-[#0f0f0f] border border-white/[0.06] rounded-xl p-4 mb-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="flex items-center gap-2 mb-3">
                <Server size={14} className="text-orange" />
                <span className="text-xs font-mono text-zinc-400">Server javobi</span>
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${result.status === 200 ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"}`}>
                  {result.status}
                </span>
              </div>
              {result.headers && (
                <div className="mb-3 p-2 bg-black/40 border border-white/[0.04] rounded text-[10px] font-mono text-zinc-500">
                  {Object.entries(result.headers).map(([k, v]) => (
                    <div key={k}><span className="text-orange">{k}:</span> {v}</div>
                  ))}
                </div>
              )}
              <pre className="whitespace-pre-wrap break-all text-xs font-mono text-zinc-300 bg-black/40 border border-white/[0.04] rounded p-3 max-h-64 overflow-y-auto">
                {result.content}
              </pre>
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
