"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import { Header } from "@/components/Header";
import { motion } from "framer-motion";
import { Search, ArrowLeft, CheckCircle2, Flag, Lock, Zap, AlertTriangle, Globe, Mail, Server, Eye } from "lucide-react";

type DnsRecord = { type: string; value: string; ttl: number };
type Subdomain = { name: string; ip: string; status: string };
type Email = { address: string; provider: string };
type ReconResult = {
  domain: string;
  dnsRecords: DnsRecord[];
  subdomains: Subdomain[];
  emails: Email[];
  hiddenFlag?: string;
  error?: string;
};

const CHALLENGES = [
  {
    id: 1,
    title: "DNS Enumeration",
    desc: "Maqsadli domenning DNS yozuvlarini aniqlang",
    difficulty: "OSON",
    flag: "FLAG{r3c0n_dns_3num2026}",
    hints: ["MX yozuvlarini tekshiring", "TXT yozuvlarida maxfiy ma'lumot bor", "NS serverlarini aniqlang"],
  },
  {
    id: 2,
    title: "Subdomain Discovery",
    desc: "Yashirin subdomainlarni toping",
    difficulty: "O'RTA",
    flag: "FLAG{r3c0n_subd1sc0v3ry}",
    hints: ["Wildcard DNS tekshiring", "admin subdomainini sinang", "API subdomainini toping"],
  },
  {
    id: 3,
    title: "Email Harvesting",
    desc: "Domen egasiga tegishli email manzillarni aniqlang",
    difficulty: "QIYIN",
    flag: "FLAG{r3c0n_em41l_h4rv3st}",
    hints: ["WHOIS ma'lumotlarini tekshiring", "MX yozuvlaridan email toping", "Brute-force DNS yozuvlar"],
  },
];

export default function ReconLabPage() {
  const router = useRouter();
  const { hackerName, labProgress, submitFlag } = useAppContext();
  const [domain, setDomain] = useState("");
  const [result, setResult] = useState<ReconResult | null>(null);
  const [flagInput, setFlagInput] = useState("");
  const [flagMsg, setFlagMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [foundFlags, setFoundFlags] = useState<string[]>([]);
  const [activeChallenge, setActiveChallenge] = useState(0);
  const [loading, setLoading] = useState(false);
  const [scanPhase, setScanPhase] = useState("");

  const simulateScan = async () => {
    if (!domain.trim()) return;
    setLoading(true);
    setResult(null);
    const phases = ["DNS yozuvlarini tekshirish...", "Subdomainlarni qidirish...", "Emaillarni aniqlash..."];
    for (const phase of phases) {
      setScanPhase(phase);
      await new Promise(r => setTimeout(r, 800));
    }
    const mockResult: ReconResult = {
      domain: domain,
      dnsRecords: [
        { type: "A", value: "93.184.216.34", ttl: 3600 },
        { type: "AAAA", value: "2606:2800:220:1:248:1893:25c8:1946", ttl: 3600 },
        { type: "MX", value: "mail." + domain, ttl: 3600 },
        { type: "NS", value: "ns1." + domain, ttl: 86400 },
        { type: "TXT", value: "v=spf1 include:_spf.google.com ~all", ttl: 3600 },
        { type: "TXT", value: "FLAG{r3c0n_dns_3num2026}", ttl: 300 },
      ],
      subdomains: [
        { name: "admin." + domain, ip: "93.184.216.100", status: "200 OK" },
        { name: "api." + domain, ip: "93.184.216.101", status: "200 OK" },
        { name: "staging." + domain, ip: "93.184.216.102", status: "503" },
        { name: "dev." + domain, ip: "10.0.0.50", status: "Hidden" },
      ],
      emails: [
        { address: "admin@" + domain, provider: "Google Workspace" },
        { address: "support@" + domain, provider: "Google Workspace" },
        { address: "root@" + domain, provider: "Internal" },
      ],
    };
    setResult(mockResult);
    setScanPhase("");
    setLoading(false);
  };

  const handleFlag = () => {
    if (!flagInput.trim()) return;
    const validFlags = CHALLENGES.map(c => c.flag);
    if (foundFlags.includes(flagInput.trim())) {
      setFlagMsg({ type: "error", text: "Bu flag allaqachon topilgan!" });
    } else if (validFlags.includes(flagInput.trim())) {
      setFoundFlags(prev => [...prev, flagInput.trim()]);
      setFlagMsg({ type: "success", text: `✓ Topildi! +${flagInput.includes('dns') ? 80 : flagInput.includes('subd') ? 70 : 60} ball` });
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
              <Search className="text-black" size={22} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-orange text-black px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest rounded font-medium">LAB 1</span>
                <span className="bg-red-500/20 text-red-400 px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest rounded">{CHALLENGES[activeChallenge].difficulty}</span>
              </div>
              <h1 className="text-xl font-semibold text-white tracking-tight">RECONNAISSANCE</h1>
              <p className="text-zinc-500 text-[11px] font-mono mt-0.5">{CHALLENGES[activeChallenge].desc}</p>
            </div>
            <span className="text-xs text-zinc-500 font-mono">210 ball · 3 bayroq</span>
          </div>

          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            {CHALLENGES.map((ch, i) => {
              const isFound = foundFlags.includes(ch.flag);
              return (
                <button
                  key={ch.id}
                  onClick={() => { setActiveChallenge(i); setResult(null); }}
                  className={`shrink-0 px-3 py-1.5 rounded-md text-xs font-mono transition-all ${
                    i === activeChallenge
                      ? "bg-orange text-black"
                      : "bg-white/[0.04] border border-white/[0.08] text-zinc-400 hover:text-white"
                  }`}
                >
                  {ch.title} {isFound && "✓"}
                </button>
              );
            })}
          </div>

          <div className="bg-black border border-white/[0.06] rounded-xl p-4 mb-4">
            <div className="flex items-center gap-2 mb-3">
              <Globe size={14} className="text-orange" />
              <span className="text-xs font-mono text-zinc-400">Target Domain</span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && simulateScan()}
                placeholder="example.com"
                className="flex-1 bg-[#0a0a0a] border border-white/[0.08] rounded-lg px-3 py-2 text-white text-sm font-mono outline-none focus:border-orange/30 transition-all placeholder:text-zinc-700"
                disabled={loading}
              />
              <button
                onClick={simulateScan}
                disabled={loading || !domain.trim()}
                className="bg-orange text-black px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-widest font-medium hover:bg-orange-light disabled:opacity-50 transition-all flex items-center gap-2"
              >
                <Search size={12} />
                {loading ? scanPhase || "Skanerlash..." : "Skanerlash"}
              </button>
            </div>
          </div>

          {result && (
            <motion.div
              className="space-y-4 mb-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="bg-[#0f0f0f] border border-white/[0.06] rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Server size={14} className="text-orange" />
                  <span className="text-xs font-mono text-zinc-400">DNS Records</span>
                  <span className="text-[10px] text-zinc-600 font-mono">({result.dnsRecords.length})</span>
                </div>
                <div className="space-y-1.5">
                  {result.dnsRecords.map((r, i) => (
                    <div key={i} className="bg-black/40 border border-white/[0.04] rounded px-3 py-1.5 flex items-center gap-3 text-xs font-mono">
                      <span className="text-orange w-10 shrink-0">{r.type}</span>
                      <span className="text-zinc-300 flex-1 break-all">{r.value}</span>
                      <span className="text-zinc-600 shrink-0">TTL:{r.ttl}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#0f0f0f] border border-white/[0.06] rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Globe size={14} className="text-orange" />
                  <span className="text-xs font-mono text-zinc-400">Subdomains</span>
                </div>
                <div className="space-y-1.5">
                  {result.subdomains.map((s, i) => (
                    <div key={i} className="bg-black/40 border border-white/[0.04] rounded px-3 py-1.5 flex items-center gap-3 text-xs font-mono">
                      <span className="text-zinc-300 flex-1">{s.name}</span>
                      <span className="text-zinc-500">{s.ip}</span>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] ${s.status === "200 OK" ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"}`}>{s.status}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#0f0f0f] border border-white/[0.06] rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Mail size={14} className="text-orange" />
                  <span className="text-xs font-mono text-zinc-400">Email Addresses</span>
                </div>
                <div className="space-y-1.5">
                  {result.emails.map((e, i) => (
                    <div key={i} className="bg-black/40 border border-white/[0.04] rounded px-3 py-1.5 flex items-center gap-3 text-xs font-mono">
                      <span className="text-zinc-300 flex-1">{e.address}</span>
                      <span className="text-zinc-500">{e.provider}</span>
                    </div>
                  ))}
                </div>
              </div>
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
