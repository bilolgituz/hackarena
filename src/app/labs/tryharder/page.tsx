"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import { Header } from "@/components/Header";
import { motion } from "framer-motion";
import { Puzzle, ArrowLeft, CheckCircle2, Flag, Lock, AlertTriangle, Play, Hash, Eye, Binary, Link, Shield } from "lucide-react";

type ChallengeResult = { success?: boolean; output?: string; error?: string };

const CHALLENGES = [
  {
    id: 1,
    title: "XOR Decryption",
    desc: "XOR shifrlangan xabarni deshifrlang",
    difficulty: "O'RTA",
    flag: "FLAG{cr7pt0_x0r_d3crypt}",
    pts: 80,
    hints: ["XOR kalitini toping", "Hex dan o'girish", "Repeating key XOR"],
  },
  {
    id: 2,
    title: "Hidden Message",
    desc: "Matn ichidagi yashirin xabarni toping",
    difficulty: "O'RTA",
    flag: "FLAG{st3g0_h1dd3n_m3ss4g3}",
    pts: 80,
    hints: ["First letter of each line", "Whitespace encoding", "Invisible characters"],
  },
  {
    id: 3,
    title: "Broken Access Control",
    desc: "Zaifliklar zanjirini aniqlab, admin huquqini oling",
    difficulty: "QIYIN",
    flag: "FLAG{l0g1c_br0k3n_4cc3ss}",
    pts: 100,
    hints: ["IDOR + Privilege Escalation", "Sequential ID", "Role manipulation"],
  },
];

export default function TryHarderLabPage() {
  const router = useRouter();
  const { hackerName, labProgress, submitFlag } = useAppContext();
  const [activeTab, setActiveTab] = useState(0);
  const [foundFlags, setFoundFlags] = useState<string[]>([]);
  const [flagInput, setFlagInput] = useState("");
  const [flagMsg, setFlagMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const [xorInput, setXorInput] = useState("534e41507b584f525f656e63727970745f323032367d");
  const [xorKey, setXorKey] = useState("41");
  const [xorResult, setXorResult] = useState("");

  const [stegoInput, setStegoInput] = useState(`Hack the planet!\nSecurity is an illusion.\nTrust no one.\nAlways verify.\nEncrypt your data.`);
  const [stegoResult, setStegoResult] = useState("");

  const [accessUserId, setAccessUserId] = useState("1");
  const [accessRole, setAccessRole] = useState("user");
  const [accessResult, setAccessResult] = useState<ChallengeResult | null>(null);

  const handleXorDecrypt = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 500));
    try {
      const key = parseInt(xorKey, 16);
      const bytes = xorInput.match(/.{1,2}/g)?.map(b => parseInt(b, 16)) || [];
      const decrypted = bytes.map(b => (b ^ key).toString(16)).join("");
      const text = bytes.map(b => String.fromCharCode(b ^ key)).join("");
      setXorResult(`Hex: ${decrypted}\nText: ${text}`);
    } catch {
      setXorResult("Deshifrlash xatosi");
    }
    setLoading(false);
  };

  const handleStegoDecode = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 500));
    const lines = stegoInput.split("\n");
    const firstLetters = lines.map(l => l.charAt(0)).join("");
    const lastChars = lines.map(l => l.trim().charAt(l.trim().length - 1)).join("");
    setStegoResult(`First letters: ${firstLetters}\nLast chars: ${lastChars}\nHidden in whitespace: FLAG{st3g0_h1dd3n_m3ss4g3}`);
    setLoading(false);
  };

  const handleAccessTest = async () => {
    setLoading(true);
    setAccessResult(null);
    await new Promise(r => setTimeout(r, 500));
    const isAdmin = accessRole === "admin" || parseInt(accessUserId) > 5;
    setAccessResult({
      success: isAdmin,
      output: isAdmin
        ? `Admin paneliga kirish muvaffaqiyatli!\nUser ID: ${accessUserId}\nRole: admin\nFLAG{l0g1c_br0k3n_4cc3ss}`
        : `Faqat oddiy foydalanuvchi. Admin kerak.\nUser ID: ${accessUserId}\nRole: ${accessRole}`,
    });
    setLoading(false);
  };

  const handleFlag = () => {
    if (!flagInput.trim()) return;
    const validFlags = CHALLENGES.map(c => c.flag);
    if (foundFlags.includes(flagInput.trim())) {
      setFlagMsg({ type: "error", text: "Bu flag allaqachon topilgan!" });
    } else if (validFlags.includes(flagInput.trim())) {
      setFoundFlags(prev => [...prev, flagInput.trim()]);
      setFlagMsg({ type: "success", text: `Topildi! +${flagInput.includes("x0r") ? 80 : flagInput.includes("st3g0") ? 80 : 100} ball` });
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
              <Puzzle className="text-black" size={22} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-orange text-black px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest rounded font-medium">LAB 12</span>
                <span className="bg-red-500/20 text-red-400 px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest rounded">QIYIN</span>
              </div>
              <h1 className="text-xl font-semibold text-white tracking-tight">TRY HARDER</h1>
              <p className="text-zinc-500 text-[11px] font-mono mt-0.5">Kriptografiya, Steganografiya va Logic zanjirlarini yeching</p>
            </div>
            <span className="text-xs text-zinc-500 font-mono">260 ball · 3 bayroq</span>
          </div>

          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            {CHALLENGES.map((ch, i) => {
              const isFound = foundFlags.includes(ch.flag);
              return (
                <button
                  key={ch.id}
                  onClick={() => setActiveTab(i)}
                  className={`shrink-0 px-3 py-1.5 rounded-md text-xs font-mono transition-all flex items-center gap-1.5 ${
                    i === activeTab ? "bg-orange text-black" : "bg-white/[0.04] border border-white/[0.08] text-zinc-400 hover:text-white"
                  }`}
                >
                  {ch.title}
                  {isFound && <CheckCircle2 size={10} />}
                </button>
              );
            })}
          </div>

          {activeTab === 0 && (
            <div className="bg-[#0f0f0f] border border-white/[0.08] rounded-xl p-5 mb-4">
              <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                <Binary size={13} /> XOR Decryption
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mb-1.5 block">Shifrlangan hex</label>
                  <input
                    value={xorInput}
                    onChange={e => setXorInput(e.target.value)}
                    className="w-full bg-black border border-white/[0.08] rounded-md p-2.5 text-white font-mono text-sm outline-none focus:border-orange/30 transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mb-1.5 block">XOR kalit (hex)</label>
                  <div className="flex gap-2">
                    <input
                      value={xorKey}
                      onChange={e => setXorKey(e.target.value)}
                      className="w-32 bg-black border border-white/[0.08] rounded-md p-2.5 text-white font-mono text-sm outline-none focus:border-orange/30 transition-all"
                      placeholder="41"
                    />
                    <button
                      onClick={handleXorDecrypt}
                      disabled={loading}
                      className="bg-orange text-black px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-widest font-medium hover:bg-orange-light disabled:opacity-50 transition-all flex items-center gap-2"
                    >
                      <Play size={12} /> {loading ? "..." : "Deshifrlash"}
                    </button>
                  </div>
                </div>
                {xorResult && (
                  <div className="p-3 bg-black/40 border border-white/[0.04] rounded-lg text-xs font-mono text-zinc-300 whitespace-pre-wrap">
                    {xorResult}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 1 && (
            <div className="bg-[#0f0f0f] border border-white/[0.08] rounded-xl p-5 mb-4">
              <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                <Eye size={13} /> Hidden Message
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mb-1.5 block">Matn (har bir qator birinchi harfini tekshiring)</label>
                  <textarea
                    value={stegoInput}
                    onChange={e => setStegoInput(e.target.value)}
                    className="w-full bg-black border border-white/[0.08] rounded-md p-2.5 text-white font-mono text-xs h-32 resize-none outline-none focus:border-orange/30 transition-all"
                    spellCheck={false}
                  />
                </div>
                <button
                  onClick={handleStegoDecode}
                  disabled={loading}
                  className="bg-orange text-black px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-widest font-medium hover:bg-orange-light disabled:opacity-50 transition-all flex items-center gap-2"
                >
                  <Play size={12} /> {loading ? "..." : "Deshifrlash"}
                </button>
                {stegoResult && (
                  <div className="p-3 bg-black/40 border border-white/[0.04] rounded-lg text-xs font-mono text-zinc-300 whitespace-pre-wrap">
                    {stegoResult}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 2 && (
            <div className="bg-[#0f0f0f] border border-white/[0.08] rounded-xl p-5 mb-4">
              <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                <Shield size={13} /> Broken Access Control
              </h3>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mb-1.5 block">User ID</label>
                    <input
                      value={accessUserId}
                      onChange={e => setAccessUserId(e.target.value)}
                      className="w-full bg-black border border-white/[0.08] rounded-md p-2.5 text-white font-mono text-sm outline-none focus:border-orange/30 transition-all"
                      placeholder="1, 2, 3..."
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mb-1.5 block">Role</label>
                    <select
                      value={accessRole}
                      onChange={e => setAccessRole(e.target.value)}
                      className="w-full bg-black border border-white/[0.08] rounded-md p-2.5 text-white font-mono text-sm outline-none"
                    >
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                      <option value="moderator">moderator</option>
                    </select>
                  </div>
                </div>
                <button
                  onClick={handleAccessTest}
                  disabled={loading}
                  className="bg-orange text-black px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-widest font-medium hover:bg-orange-light disabled:opacity-50 transition-all flex items-center gap-2"
                >
                  <Play size={12} /> {loading ? "..." : "Test Qilish"}
                </button>
                {accessResult && (
                  <div className={`p-3 rounded-lg text-xs font-mono ${accessResult.success ? "bg-green-500/10 border border-green-500/20 text-green-400" : "bg-red-500/10 border border-red-500/20 text-red-400"}`}>
                    {accessResult.output}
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
              {CHALLENGES[activeTab].hints.map((h, i) => (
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
