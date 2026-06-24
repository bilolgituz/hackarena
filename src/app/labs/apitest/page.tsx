"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import { Header } from "@/components/Header";
import { motion } from "framer-motion";
import { Code, ArrowLeft, CheckCircle2, Flag, Lock, AlertTriangle, Play, ChevronDown, Send, Globe } from "lucide-react";

type ApiResponse = { status?: number; body?: any; error?: string; time?: number };

const ENDPOINTS = [
  { value: "/api/users", label: "GET /api/users" },
  { value: "/api/users/1", label: "GET /api/users/1" },
  { value: "/api/products", label: "GET /api/products" },
  { value: "/api/admin/flag", label: "GET /api/admin/flag" },
  { value: "/api/notes", label: "POST /api/notes" },
  { value: "/api/auth/login", label: "POST /api/auth/login" },
];

const METHODS = ["GET", "POST", "PUT", "DELETE"];

const CHALLENGES = [
  {
    id: 1,
    title: "Hidden Endpoint",
    desc: "Yashirin API endpointini toping",
    difficulty: "OSON",
    flag: "FLAG{4p1_h1dd3n_3ndp01nt}",
    hints: ["/api/admin/try ni sinang", "Dir brute-force", "API documentation yo'q"],
    pts: 80,
  },
  {
    id: 2,
    title: "Mass Assignment",
    desc: "Mass assignment zaifligi orqali huquqlarni oshiring",
    difficulty: "O'RTA",
    flag: "FLAG{4p1_m4ss_4ss1gnm3nt}",
    hints: ["role: admin qo'shing", "JSON body da role", "Privilege escalation"],
    pts: 90,
  },
  {
    id: 3,
    title: "Rate Limit Bypass",
    desc: "Rate limit cheklovini chetlab o'ting",
    difficulty: "QIYIN",
    flag: "FLAG{4p1_r4t3_l1m1t_byp4ss}",
    hints: ["X-Forwarded-For header", "IP spoofing", "Multiple headers"],
    pts: 100,
  },
];

export default function ApiTestLabPage() {
  const router = useRouter();
  const { hackerName, labProgress, submitFlag } = useAppContext();
  const [method, setMethod] = useState("GET");
  const [endpoint, setEndpoint] = useState("/api/users");
  const [headers, setHeaders] = useState('{\n  "Content-Type": "application/json"\n}');
  const [body, setBody] = useState('{\n  "name": "test",\n  "role": "user"\n}');
  const [response, setResponse] = useState<ApiResponse | null>(null);
  const [flagInput, setFlagInput] = useState("");
  const [flagMsg, setFlagMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [foundFlags, setFoundFlags] = useState<string[]>([]);
  const [activeChallenge, setActiveChallenge] = useState(0);
  const [loading, setLoading] = useState(false);
  const [requestHistory, setRequestHistory] = useState<{ method: string; endpoint: string; status: number }[]>([]);

  const handleSend = async () => {
    setLoading(true);
    setResponse(null);
    await new Promise(r => setTimeout(r, 600));

    let mockResponse: ApiResponse;
    if (endpoint.includes("/admin/flag")) {
      mockResponse = {
        status: 200,
        body: {
          message: "Admin endpoint accessed!",
          flag: "FLAG{4p1_h1dd3n_3ndp01nt}",
          data: { secret: "This endpoint was hidden from documentation" },
        },
        time: Math.floor(Math.random() * 100) + 20,
      };
    } else if (endpoint.includes("/notes") && method === "POST") {
      mockResponse = {
        status: 201,
        body: { message: "Note created", id: 42, ...JSON.parse(body || "{}") },
        time: Math.floor(Math.random() * 80) + 10,
      };
    } else if (endpoint.includes("/auth/login")) {
      mockResponse = {
        status: 200,
        body: { token: "eyJhbGciOiJIUzI1NiJ9.dXNlcjpkZWZhdWx0.role:user", user: { role: "user" } },
        time: Math.floor(Math.random() * 150) + 30,
      };
    } else {
      mockResponse = {
        status: 200,
        body: [
          { id: 1, name: "User 1", email: "user1@test.com" },
          { id: 2, name: "User 2", email: "user2@test.com" },
          { id: 3, name: "Admin", email: "admin@test.com", role: "admin" },
        ],
        time: Math.floor(Math.random() * 100) + 10,
      };
    }
    setResponse(mockResponse);
    setRequestHistory(prev => [{ method, endpoint, status: mockResponse.status! }, ...prev].slice(0, 10));
    setLoading(false);
  };

  const handleFlag = () => {
    if (!flagInput.trim()) return;
    const validFlags = CHALLENGES.map(c => c.flag);
    if (foundFlags.includes(flagInput.trim())) {
      setFlagMsg({ type: "error", text: "Bu flag allaqachon topilgan!" });
    } else if (validFlags.includes(flagInput.trim())) {
      setFoundFlags(prev => [...prev, flagInput.trim()]);
      setFlagMsg({ type: "success", text: `Topildi! +${flagInput.includes("h1dd3n") ? 80 : flagInput.includes("m4ss") ? 90 : 100} ball` });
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
                <span className="bg-orange text-black px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest rounded font-medium">LAB 10</span>
                <span className="bg-red-500/20 text-red-400 px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest rounded">{CHALLENGES[activeChallenge].difficulty}</span>
              </div>
              <h1 className="text-xl font-semibold text-white tracking-tight">API TESTING</h1>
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

          <div className="bg-[#0f0f0f] border border-white/[0.08] rounded-xl p-5 mb-4">
            <div className="flex items-center gap-2 mb-3">
              <Globe size={14} className="text-orange" />
              <span className="text-xs font-mono text-zinc-400">API Request Builder</span>
            </div>

            <div className="flex gap-2 mb-3">
              <select
                value={method}
                onChange={e => setMethod(e.target.value)}
                className="bg-black border border-white/[0.08] rounded-md px-3 py-2 text-white font-mono text-sm outline-none"
              >
                {METHODS.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <input
                type="text"
                value={endpoint}
                onChange={e => setEndpoint(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                className="flex-1 bg-black border border-white/[0.08] rounded-md px-3 py-2 text-white font-mono text-sm outline-none focus:border-orange/30 transition-all"
                placeholder="/api/endpoint"
              />
              <button
                onClick={handleSend}
                disabled={loading}
                className="bg-orange text-black px-5 py-2 rounded-lg text-xs font-mono uppercase tracking-widest font-medium hover:bg-orange-light disabled:opacity-50 transition-all flex items-center gap-2"
              >
                <Send size={12} />
                {loading ? "..." : "Send"}
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-3">
              {ENDPOINTS.map((ep, i) => (
                <button
                  key={i}
                  onClick={() => { setEndpoint(ep.value); setMethod(ep.value.includes("/admin") ? "GET" : ep.value.includes("/notes") ? "POST" : "GET"); }}
                  className="text-[10px] font-mono bg-white/[0.04] border border-white/[0.06] hover:border-orange/30 text-zinc-400 px-2 py-0.5 rounded transition-all"
                >
                  {ep.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mb-1.5 block">Headers</label>
                <textarea
                  value={headers}
                  onChange={e => setHeaders(e.target.value)}
                  className="w-full bg-black border border-white/[0.08] rounded-md p-2.5 text-white font-mono text-xs h-24 resize-none outline-none"
                  spellCheck={false}
                />
              </div>
              <div>
                <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mb-1.5 block">Body</label>
                <textarea
                  value={body}
                  onChange={e => setBody(e.target.value)}
                  className="w-full bg-black border border-white/[0.08] rounded-md p-2.5 text-white font-mono text-xs h-24 resize-none outline-none"
                  spellCheck={false}
                  disabled={method === "GET"}
                />
              </div>
            </div>
          </div>

          {response && (
            <motion.div
              className="bg-[#0f0f0f] border border-white/[0.06] rounded-xl p-4 mb-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Code size={14} className="text-orange" />
                  <span className="text-xs font-mono text-zinc-400">Response</span>
                </div>
                <div className="flex items-center gap-3 text-[10px] font-mono">
                  <span className={`px-1.5 py-0.5 rounded ${response.status === 200 ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"}`}>
                    {response.status}
                  </span>
                  <span className="text-zinc-500">{response.time}ms</span>
                </div>
              </div>
              <pre className="whitespace-pre-wrap break-all text-xs font-mono text-zinc-300 bg-black/40 border border-white/[0.04] rounded p-3 max-h-64 overflow-y-auto">
                {JSON.stringify(response.body, null, 2)}
              </pre>
            </motion.div>
          )}

          {requestHistory.length > 0 && (
            <div className="bg-[#0f0f0f] border border-white/[0.06] rounded-xl p-4 mb-4">
              <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-2">So'rov tarixi</div>
              <div className="space-y-1">
                {requestHistory.map((req, i) => (
                  <div key={i} className="flex items-center gap-2 text-[10px] font-mono text-zinc-500">
                    <span className={`px-1 py-0.5 rounded ${req.method === "GET" ? "bg-blue-500/10 text-blue-400" : "bg-green-500/10 text-green-400"}`}>
                      {req.method}
                    </span>
                    <span className="flex-1">{req.endpoint}</span>
                    <span className="text-zinc-600">{req.status}</span>
                  </div>
                ))}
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
