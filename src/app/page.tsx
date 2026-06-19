"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import { motion } from "framer-motion";
import {
  Lock, LogIn, AlertTriangle, Shield, ArrowRight, Code, Trophy, Target, Clock, Server, Flame, Globe, Check, Award, Briefcase, BookOpen, Activity, Menu, X
} from "lucide-react";

const MatrixRain = () => {
  const [drops, setDrops] = useState<Array<{ id: number; left: number; char: string; delay: number; duration: number }>>([]);
  useEffect(() => {
    const chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
    const arr = Array.from({ length: 24 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      char: chars[Math.floor(Math.random() * chars.length)],
      delay: Math.random() * 5,
      duration: 6 + Math.random() * 8
    }));
    setDrops(arr);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-[0.04]" aria-hidden="true">
      {drops.map((d) => (
        <motion.div
          key={d.id}
          className="absolute top-0 font-mono text-[10px] text-white"
          style={{ left: `${d.left}%` }}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: '100vh', opacity: [0, 1, 0] }}
          transition={{ duration: d.duration, delay: d.delay, repeat: Infinity, ease: 'linear' }}
        >
          {d.char}
        </motion.div>
      ))}
    </div>
  );
};

const CyberGrid = () => (
  <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
                <div className="absolute inset-0 bg-[linear-gradient(rgba(249,115,22,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(249,115,22,0.04)_1px,transparent_1px)] bg-[size:48px_48px]" />
    <motion.div
      className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-orange/30 to-transparent"
      animate={{ y: ['0%', '100%'] }}
      transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
    />
  </div>
);

const HexPattern = () => (
  <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.03]" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <pattern id="hex" x="0" y="0" width="60" height="52" patternUnits="userSpaceOnUse">
        <polygon points="30,2 56,17 56,43 30,58 4,43 4,17" fill="none" stroke="white" strokeWidth="0.5" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#hex)" />
  </svg>
);

const FloatingCode = () => {
  const snippets = [
    '0x4A2F', 'AES-256', 'RSA-4096', 'SHA-512', 'pentest', 'pwn3d!', '0xDEAD', 'r00t#', '0xCAFE',
    'CVE-2024', 'CTF{', '0xBEEF', 'base64', 'nmap -sV', 'burp', 'metasploit'
  ];
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {snippets.map((s, i) => (
        <motion.div
          key={i}
          className="absolute font-mono text-[10px] text-white/[0.05] whitespace-nowrap"
          style={{
            left: `${(i * 7) % 95}%`,
            top: `${(i * 13) % 90}%`,
          }}
          animate={{ opacity: [0.02, 0.08, 0.02], y: [0, -10, 0] }}
          transition={{ duration: 8 + i, repeat: Infinity, delay: i * 0.5 }}
        >
          {s}
        </motion.div>
      ))}
    </div>
  );
};

export default function Home() {
  const router = useRouter();
  const { login, currentUser, isLoaded } = useAppContext();

  const [showLogin, setShowLogin] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [currentTime, setCurrentTime] = useState<string>("");
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [eventStarted, setEventStarted] = useState(false);

  useEffect(() => {
    if (isLoaded && currentUser) {
      router.push("/dashboard");
    }
  }, [currentUser, isLoaded, router]);

  useEffect(() => {
    const targetDate = new Date("2026-08-01T08:00:00+05:00");

    const updateTimers = () => {
      const timeOptions: Intl.DateTimeFormatOptions = {
        timeZone: 'Asia/Tashkent',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      };
      setCurrentTime(new Date().toLocaleTimeString('uz-UZ', timeOptions));

      const now = new Date().getTime();
      const difference = targetDate.getTime() - now;

      if (difference > 0) {
        setEventStarted(false);
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      } else {
        setEventStarted(true);
      }
    };

    updateTimers();
    const intervalId = setInterval(updateTimers, 1000);
    return () => clearInterval(intervalId);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!username.trim() || !password.trim()) {
      setErrorMsg("Barcha maydonlarni to'ldiring");
      return;
    }

    setIsLoggingIn(true);

    setTimeout(() => {
      const res = login(username, password);
      if (!res.success) {
        setErrorMsg(res.error || "Xatolik yuz berdi");
        setIsLoggingIn(false);
      }
    }, 600);
  };

  if (!isLoaded) return (
    <div className="min-h-screen flex items-center justify-center bg-black">
      <div className="w-8 h-8 border-2 border-orange/10 border-t-orange rounded-full animate-spin" />
    </div>
  );
  if (currentUser) return null;

  return (
    <div className="flex flex-col min-h-screen relative overflow-x-hidden bg-black text-white font-sans">
      <CyberGrid />
      <FloatingCode />

      {!showLogin ? (
        <div className="flex flex-col flex-1 z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">

          {/* Navbar */}
          <nav className="flex justify-between items-center mb-16 md:mb-24 relative z-20">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex items-center gap-2.5"
            >
              <div className="w-7 h-7 bg-white rounded-md flex items-center justify-center">
                <span className="text-black font-black text-sm tracking-tighter">H</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-semibold text-base tracking-tight text-white">HackArena</span>
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest hidden sm:inline">v2.0</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="hidden md:flex items-center gap-1"
            >
              <div className="flex items-center gap-2 bg-[#0a0a0a] border border-white/[0.08] px-3.5 py-1.5 rounded-md mr-2">
                <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></div>
                <span className="text-[11px] font-mono text-zinc-300 tracking-wider">{currentTime} UZT</span>
              </div>
              <button onClick={() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })} className="text-[11px] font-medium text-zinc-400 hover:text-white transition-colors uppercase tracking-widest px-4 py-2 rounded-md">Loyiha</button>
              <button onClick={() => document.getElementById('partners')?.scrollIntoView({ behavior: 'smooth' })} className="text-[11px] font-medium text-zinc-400 hover:text-white transition-colors uppercase tracking-widest px-4 py-2 rounded-md">Hamkorlar</button>
              <button onClick={() => document.getElementById('footer')?.scrollIntoView({ behavior: 'smooth' })} className="text-[11px] font-medium text-zinc-400 hover:text-white transition-colors uppercase tracking-widest px-4 py-2 rounded-md">Kontakt</button>
            </motion.div>

            <motion.button
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              onClick={() => setShowLogin(true)}
              className="bg-orange hover:bg-orange-light text-black px-4 md:px-5 py-2 rounded-md font-medium transition-all flex items-center gap-2 text-xs uppercase tracking-widest"
            >
              Kirish <ArrowRight size={14} />
            </motion.button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden flex items-center justify-center w-9 h-9 rounded-md border border-white/[0.08] bg-[#0a0a0a] text-zinc-400 hover:text-white hover:border-white/20 transition-all"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </nav>

          {/* Mobile Menu */}
          <motion.div
            initial={false}
            animate={mobileMenuOpen ? { height: 'auto', opacity: 1 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="md:hidden overflow-hidden -mt-12 mb-4"
          >
            <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-xl p-4 space-y-1">
              {[
                { label: 'Loyiha', id: 'about' },
                { label: 'Hamkorlar', id: 'partners' },
              ].map((link) => (
                <button
                  key={link.label}
                  onClick={() => {
                    document.getElementById(link.id)?.scrollIntoView({ behavior: 'smooth' });
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-colors px-3 py-2.5 rounded-lg"
                >
                  {link.label}
                </button>
              ))}
              <button
                onClick={() => {
                  document.getElementById('footer')?.scrollIntoView({ behavior: 'smooth' });
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-colors px-3 py-2.5 rounded-lg"
              >
                Kontakt
              </button>
            </div>
          </motion.div>

          {/* Main Content Area */}
          <main className="flex-1 flex flex-col items-center relative z-20">

            {/* HERO SECTION */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="text-center w-full max-w-4xl relative"
            >
              {/* Status pill */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#0a0a0a] border border-white/[0.08] mb-8"
                aria-live="polite"
              >
                  <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-orange"></span>
                </span>
                <span className="uppercase text-[10px] sm:text-[11px] font-semibold tracking-[0.2em] text-zinc-300 font-mono">
                  {eventStarted ? (
                    <span className="text-orange">Musobaqa boshlandi!</span>
                  ) : (
                    <>Boshlanishiga · {timeLeft.days > 0 && `${timeLeft.days}d `}
                    {String(timeLeft.hours).padStart(2, '0')}:
                    {String(timeLeft.minutes).padStart(2, '0')}:
                    {String(timeLeft.seconds).padStart(2, '0')}</>
                  )}
                </span>
              </motion.div>

              <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-semibold mb-6 leading-[1.05] tracking-[-0.04em]">
                O'zbekistondagi<br />
                <span className="text-gradient">eng yaxshi hackathon</span>
              </h1>

              <p className="text-base sm:text-lg text-zinc-400 mb-10 max-w-2xl mx-auto leading-relaxed font-normal px-2 sm:px-0">
                Kiberxavfsizlik va penetration testing bo'yicha professional darajadagi musobaqa. Real amaliyot orttiring, g'olib bo'ling.
              </p>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-12 w-full sm:w-auto px-4 sm:px-0"
              >
                <button
                  onClick={() => setShowLogin(true)}
                  className="w-full sm:w-auto group inline-flex items-center justify-center gap-2.5 bg-orange text-black font-medium px-6 py-3.5 rounded-lg text-sm transition-all hover:bg-orange-light btn-shine"
                >
                  <span>Qatnashish</span>
                  <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                </button>
              </motion.div>

              {/* Pricing card */}
            </motion.div>

            {/* Stats strip */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-24 sm:mt-32 w-full max-w-5xl"
            >
              <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/[0.06] border border-white/[0.08] rounded-xl overflow-hidden">
                {[
                  { value: "15+", label: "Ishtirokchi" },
                  { value: "6", label: "Lab muhit" },
                  { value: "1000", label: "Maksimal ball" },
                  { value: "24/7", label: "Kirish mavjud" }
                ].map((stat) => (
                  <div key={stat.label} className="bg-black p-6 md:p-8 text-left">
                    <div className="text-3xl md:text-4xl font-semibold text-white tracking-tight mb-1">
                      {stat.value}
                    </div>
                    <div className="text-[10px] sm:text-[11px] font-mono text-zinc-500 uppercase tracking-widest">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* LOGIN FORM SECTION */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="mt-24 sm:mt-32 w-full max-w-md"
            >
              <div className="relative bg-gradient-to-br from-[#0a0a0a]/95 to-black/95 backdrop-blur-xl border border-white/[0.1] rounded-2xl p-6 sm:p-8 shadow-[0_0_60px_rgba(255,255,255,0.04)] overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-orange/40 to-transparent" />
                <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-orange/30 rounded-tl-2xl" />
                <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-orange/30 rounded-tr-2xl" />
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-orange/30 rounded-bl-2xl" />
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-orange/30 rounded-br-2xl" />

                <form onSubmit={handleSubmit} className="flex flex-col gap-5 relative z-10">
                  <div className="text-center mb-2">
                    <div className="inline-flex items-center gap-2 bg-white/[0.04] border border-white/[0.1] rounded-full px-3 py-1 mb-3">
                      <span className="w-1.5 h-1.5 bg-orange rounded-full animate-pulse" />
                      <span className="text-[9px] font-mono text-zinc-300 uppercase tracking-widest">Secure session</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white mb-1.5">Tizimga kirish</h2>
                    <p className="text-zinc-500 text-[10px] font-mono uppercase tracking-widest">Authorized access</p>
                  </div>

                  {errorMsg && (
                    <motion.div
                      className="bg-white/[0.04] border border-white/[0.15] text-white rounded-lg p-3 text-center text-xs font-medium flex items-center gap-2 justify-center"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                    >
                      <AlertTriangle size={14} className="flex-shrink-0" />
                      <span>{errorMsg}</span>
                    </motion.div>
                  )}

                  <div className="space-y-4">
                    <div>
                      <label htmlFor="landing-username" className="block text-[10px] font-medium text-zinc-400 mb-2 uppercase tracking-widest font-mono">
                        Username
                      </label>
                      <div className="relative group">
                        <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-600 group-focus-within:text-white transition-colors" />
                        <input
                          id="landing-username"
                          type="text"
                          value={username}
                          onChange={(e) => { setUsername(e.target.value); setErrorMsg(""); }}
                          disabled={isLoggingIn}
                          placeholder="hacker_001"
                          className="w-full bg-black/60 border border-white/[0.08] rounded-lg pl-10 pr-4 py-3 text-white text-sm placeholder:text-zinc-700 outline-none transition-all focus:border-white/30 focus:bg-[#0a0a0a] focus:shadow-[0_0_20px_rgba(255,255,255,0.04)] font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="landing-password" className="block text-[10px] font-medium text-zinc-400 mb-2 uppercase tracking-widest font-mono">
                        Password
                      </label>
                      <div className="relative group">
                        <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-600 group-focus-within:text-white transition-colors" />
                        <input
                          id="landing-password"
                          type="password"
                          value={password}
                          onChange={(e) => { setPassword(e.target.value); setErrorMsg(""); }}
                          disabled={isLoggingIn}
                          placeholder="••••••••••••"
                          className="w-full bg-black/60 border border-white/[0.08] rounded-lg pl-10 pr-4 py-3 text-white text-sm placeholder:text-zinc-700 outline-none transition-all focus:border-white/30 focus:bg-[#0a0a0a] focus:shadow-[0_0_20px_rgba(255,255,255,0.04)] font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoggingIn}
                    aria-label="Kirish"
                    className="relative w-full bg-orange hover:bg-orange-light text-black font-medium py-3.5 px-6 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-xs uppercase tracking-widest mt-2 shadow-[0_0_20px_rgba(249,115,22,0.15)] hover:shadow-[0_0_30px_rgba(249,115,22,0.25)] overflow-hidden group"
                  >
                    <div className="absolute inset-0 bg-black/5 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                    {isLoggingIn ? (
                      <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin relative z-10"></div>
                    ) : (
                      <LogIn size={14} className="relative z-10" />
                    )}
                    <span className="relative z-10">{isLoggingIn ? "Ulanmoqda..." : "Kirish"}</span>
                  </button>
                </form>
              </div>
            </motion.div>

            {/* CYBERSECURITY FEATURES SECTION */}
            <motion.div
              className="mt-24 sm:mt-32 w-full max-w-6xl"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.7 }}
            >
              <div className="text-center mb-12">
                <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-3 flex items-center justify-center gap-2">
                  <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                  01 / Capabilities
                </div>
                <h2 className="text-4xl md:text-5xl font-semibold text-white tracking-tight max-w-3xl mx-auto leading-[1.1]">
                  Sizni nimalar kutmoqda
                </h2>
                <p className="text-zinc-400 mt-4 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
                  Real veb zaifliklarga ega Docker konteynerlar orqali amaliy hujum va himoya ko'nikmalarini o'rganing.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  { icon: Target, title: "Black Box Test", desc: "Aniq nishonlarga real hujum usullarini qo'llash", badge: "Pentest" },
                  { icon: Code, title: "Web Exploitation", desc: "SQLi, XSS, CSRF, RCE kabi zaifliklarni amalda sinash", badge: "OWASP" },
                  { icon: Shield, title: "Himoya strategiyalari", desc: "Aniqlangan zaifliklarni yopish va qaytarish usullari", badge: "Defense" }
                ].map((item, i) => (
                  <div key={i} className="bg-[#0a0a0a] border border-white/[0.08] p-6 md:p-8 rounded-xl hover:border-white/[0.15] transition-all group relative overflow-hidden">
                    <div className="absolute top-3 right-3 text-[9px] font-mono text-zinc-600 uppercase tracking-widest border border-white/[0.06] px-2 py-0.5 rounded">{item.badge}</div>
                    <item.icon className="text-white mb-5" size={24} strokeWidth={1.5} />
                    <div className="font-medium text-white mb-2 text-base">{item.title}</div>
                    <p className="text-zinc-400 text-xs md:text-sm leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* ABOUT UZHACK SECTION - Enhanced */}
            <motion.div
              id="about"
              className="mt-24 sm:mt-32 w-full max-w-6xl"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.7 }}
            >
              <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-8 sm:p-12 md:p-16 relative overflow-hidden">
                <HexPattern />
                <div className="absolute -top-20 -right-20 w-72 h-72 bg-orange/[0.04] rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 grid lg:grid-cols-5 gap-12 lg:gap-16 items-center">
                  <div className="lg:col-span-3">
                    <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-3">02 / Tashkilotchi</div>
                    <h2 className="text-4xl md:text-5xl font-semibold mb-6 leading-[1.1] tracking-tight text-white">
                      UZ HACK Project
                    </h2>

                    <div className="inline-flex items-center gap-2 bg-[#0f0f0f] border border-white/[0.08] rounded-md px-3 py-1.5 mb-6">
                      <Shield className="text-white" size={14} strokeWidth={1.5} />
                      <span className="text-[11px] text-zinc-300 font-mono">Rasmiy platforma · <a href="https://uzhackersw.uz/" target="_blank" rel="noopener noreferrer" className="text-white font-medium hover:underline">uzhackersw.uz</a></span>
                    </div>

                    <div className="space-y-4 text-zinc-400 leading-relaxed text-sm sm:text-base">
                      <p>
                        <span className="text-white font-medium">UZ HACK Project</span> — O'zbekistonda kiberxavfsizlik sohasida faoliyat yurituvchi rasmiy ta'lim va musobaqa platformasi. Bizning maqsadimiz — yosh avlodni xalqaro darajadagi <span className="text-white font-medium">PenTester</span> va <span className="text-white font-medium">Cybersecurity Specialist</span>lar qilib tayyorlash.
                      </p>
                      <p>
                        Platformamiz orqali siz nazariy bilimlarni mustahkamlab, real hujum simulyatsiyalarida qo'llaysiz. G'oliblar soha mutaxassislaridan mentorlik imkoniyatini qo'lga kiritadi.
                      </p>
                    </div>

                    {/* Trust indicators */}
                    <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { value: "500+", label: "Telegram a'zolar" },
                        { value: "12", label: "O'tkazilgan tadbir" },
                        { value: "8", label: "Hamkor tashkilot" },
                        { value: "4.9★", label: "Reyting" }
                      ].map((s) => (
                        <div key={s.label} className="bg-black/40 border border-white/[0.06] rounded-lg p-3">
                          <div className="text-lg font-semibold text-white font-mono">{s.value}</div>
                          <div className="text-[9px] text-zinc-500 font-mono uppercase tracking-widest mt-0.5">{s.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-2 space-y-3">
                    {[
                      { icon: Briefcase, title: "Mentorlik dasturi", desc: "Soha mutaxassislari bilan" },
                      { icon: BookOpen, title: "O'quv materiallari", desc: "PDF, video laboratoriyalar" }
                    ].map((item, i) => (
                      <div key={i} className="bg-[#0f0f0f] border border-white/[0.06] p-4 rounded-lg hover:border-white/[0.15] transition-all group flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/[0.04] border border-white/[0.08] rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-white/[0.06] transition-colors">
                          <item.icon className="text-white" size={18} strokeWidth={1.5} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-white text-sm">{item.title}</div>
                          <div className="text-[11px] text-zinc-500 font-mono mt-0.5">{item.desc}</div>
                        </div>
                        <Check className="text-white/40 group-hover:text-white flex-shrink-0 transition-colors" size={14} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* WHY CYBERSECURITY - Verified Industry Data */}
            <motion.div
              className="mt-24 w-full max-w-6xl"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              <div className="text-center mb-12">
                <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-3">03 / Industry</div>
                <h3 className="text-3xl md:text-4xl font-semibold text-white tracking-tight max-w-3xl mx-auto leading-[1.1]">
                  Nega aynan kiberxavfsizlik?
                </h3>
                <p className="text-zinc-500 text-xs mt-3 font-mono uppercase tracking-widest">Manba: IBM Cost of a Data Breach Report 2023, ISC² Cybersecurity Workforce Study</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  { icon: Activity, stat: "$4.45M", desc: "IBM hisobotiga ko'ra, 2023-yilda ma'lumotlar sizib chiqishining o'rtacha tannarxi." },
                  { icon: Flame, stat: "+12s", desc: "Check Point ma'lumotiga ko'ra, har 12 soniyada yangi hujum vektori aniqlanmoqda." },
                  { icon: Globe, stat: "3.4M", desc: "ISC² hisobotiga ko'ra, dunyo bo'ylab 3.4 million kiberxavfsizlik mutaxassisi yetishmaydi." }
                ].map((item, i) => (
                  <div key={i} className="bg-[#0a0a0a] border border-white/[0.08] p-6 md:p-8 rounded-xl hover:border-white/[0.15] transition-all group relative overflow-hidden">
                    <div className="absolute -top-12 -right-12 w-32 h-32 bg-orange/[0.03] rounded-full blur-2xl group-hover:bg-orange/[0.06] transition-all" />
                    <item.icon className="text-white mb-5 relative z-10" size={24} strokeWidth={1.5} />
                    <div className="text-4xl md:text-5xl font-semibold text-white mb-3 tracking-tight relative z-10 font-mono">{item.stat}</div>
                    <p className="text-zinc-400 text-xs md:text-sm leading-relaxed relative z-10">{item.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* PARTNERS */}
            <motion.div
              id="partners"
              className="mt-20 sm:mt-24 w-full"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <div className="text-center mb-10">
                <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Ishonchli hamkorlar</div>
                <p className="text-zinc-600 text-[11px] mt-2 font-mono">Verified & trusted organizations</p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-px bg-white/[0.06] border border-white/[0.08] rounded-xl overflow-hidden">
                <a href="https://uzhackersw.uz/" target="_blank" rel="noopener noreferrer" className="bg-black p-6 flex flex-col items-center justify-center gap-2 hover:bg-white/[0.04] transition-all group min-h-[110px]">
                  <Shield className="text-zinc-500 group-hover:text-orange transition-colors" size={20} strokeWidth={1.5} />
                  <span className="text-[11px] font-mono font-semibold tracking-widest text-zinc-400 group-hover:text-orange uppercase text-center">UZ HACK</span>
                  <span className="text-[9px] text-zinc-600 font-mono">uzhackersw.uz</span>
                </a>
                <div className="bg-black p-6 flex flex-col items-center justify-center gap-2 hover:bg-white/[0.04] transition-all group min-h-[110px]">
                  <Server className="text-zinc-500 group-hover:text-orange transition-colors" size={20} strokeWidth={1.5} />
                  <span className="text-[11px] font-mono font-semibold tracking-widest text-zinc-400 group-hover:text-orange uppercase text-center">IT Park</span>
                  <span className="text-[9px] text-zinc-600 font-mono">Resident</span>
                </div>
                <div className="bg-black p-6 flex flex-col items-center justify-center gap-2 hover:bg-white/[0.04] transition-all group min-h-[110px]">
                  <Award className="text-zinc-500 group-hover:text-orange transition-colors" size={20} strokeWidth={1.5} />
                  <span className="text-[11px] font-mono font-semibold tracking-widest text-zinc-400 group-hover:text-orange uppercase text-center">IT Park</span>
                  <span className="text-[9px] text-zinc-600 font-mono">Resident</span>
                </div>
                <div className="bg-black p-6 flex flex-col items-center justify-center gap-2 hover:bg-white/[0.04] transition-all group min-h-[110px]">
                  <Briefcase className="text-zinc-500 group-hover:text-orange transition-colors" size={20} strokeWidth={1.5} />
                  <span className="text-[11px] font-mono font-semibold tracking-widest text-zinc-400 group-hover:text-orange uppercase text-center">MITC</span>
                  <span className="text-[9px] text-zinc-600 font-mono">Ministry</span>
                </div>
                <a href="https://tramplin-online.exode.biz/" target="_blank" rel="noopener noreferrer" className="bg-black p-6 flex flex-col items-center justify-center gap-2 hover:bg-white/[0.04] transition-all group min-h-[110px]">
                  <Globe className="text-zinc-500 group-hover:text-orange transition-colors" size={20} strokeWidth={1.5} />
                  <span className="text-[11px] font-mono font-semibold tracking-widest text-zinc-400 group-hover:text-orange uppercase text-center">Tramplin.online</span>
                  <span className="text-[9px] text-zinc-600 font-mono">tramplin-online.exode.biz</span>
                </a>
              </div>

              <p className="text-center text-[10px] text-zinc-700 font-mono mt-6 uppercase tracking-widest">
                © 2026 UZ HACK PROJECT · All rights reserved
              </p>
            </motion.div>

            {/* CALL TO ACTION */}
            <motion.div
              className="mt-24 mb-20 w-full max-w-4xl"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-10 md:p-16 text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-grid opacity-50 pointer-events-none"></div>
                <div className="relative z-10">
                  <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-4">05 / Start</div>
                  <h3 className="text-3xl md:text-5xl font-semibold text-white mb-5 tracking-tight">O'z qobiliyatingizni isbotlang</h3>
                  <p className="text-zinc-400 mb-8 max-w-xl mx-auto text-sm sm:text-base">
                    Platformamizga kiring va musobaqa vazifalarini bajarib g'oliblar qatoridan joy oling.
                  </p>
                  <button
                    onClick={() => setShowLogin(true)}
                    className="inline-flex items-center justify-center gap-2.5 bg-orange text-black font-medium px-7 py-3.5 rounded-lg text-sm transition-all hover:bg-orange-light btn-shine"
                  >
                    Boshlash <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Footer */}
              <footer id="footer" className="w-full border-t border-white/[0.08] py-8 mt-auto">
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] font-mono text-zinc-600 uppercase tracking-widest">
                <div>© 2026 HackArena · UZ HACK Project</div>
                <div className="flex items-center gap-6">
                  <span>v2.0.0</span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>
                    Operational
                  </span>
                </div>
              </div>
            </footer>

          </main>
        </div>

      ) : (

        // LOGIN PAGE - Professional Black & White with cyber effects
        <div className="flex-1 flex flex-col items-center justify-center z-20 w-full relative p-4 lg:p-8 min-h-screen bg-black overflow-hidden">

          {/* Cybersecurity background effects */}
          <div className="absolute inset-0 pointer-events-none">
            <CyberGrid />
            <HexPattern />
            <FloatingCode />
            {/* Radial gradient glows - monochrome */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-white/[0.02] rounded-full blur-[120px]" />
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/[0.015] rounded-full blur-[100px]" />
          </div>

          {/* Scanning line */}
          <motion.div
            className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none z-10"
            animate={{ y: ['0%', '100%'] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
          />

          <motion.div
            className="mb-8 sm:mb-10 relative z-10"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <div className="absolute inset-0 bg-orange/10 blur-2xl rounded-full" />
                <div className="relative w-14 h-14 bg-orange rounded-xl flex items-center justify-center shadow-[0_0_30px_rgba(249,115,22,0.2)]">
                  <Shield className="text-black" size={26} strokeWidth={2} />
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="w-full max-w-[440px] z-20 px-2 sm:px-0"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <div className="relative bg-gradient-to-br from-[#0a0a0a]/95 to-black/95 backdrop-blur-xl border border-white/[0.1] rounded-2xl p-6 sm:p-8 shadow-[0_0_60px_rgba(255,255,255,0.04)] overflow-hidden">
              {/* Top accent line */}
                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-orange/40 to-transparent" />
              {/* Corner accents */}
              <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-orange/30 rounded-tl-2xl" />
              <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-orange/30 rounded-tr-2xl" />
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-orange/30 rounded-bl-2xl" />
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-orange/30 rounded-br-2xl" />

              <form onSubmit={handleSubmit} className="flex flex-col gap-5 relative z-10">

                <div className="text-center mb-2">
                  <div className="inline-flex items-center gap-2 bg-white/[0.04] border border-white/[0.1] rounded-full px-3 py-1 mb-3">
                    <span className="w-1.5 h-1.5 bg-orange rounded-full animate-pulse" />
                    <span className="text-[9px] font-mono text-zinc-300 uppercase tracking-widest">Secure session</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white mb-1.5">Tizimga kirish</h2>
                  <p className="text-zinc-500 text-[10px] font-mono uppercase tracking-widest">Authorized access · SSL encrypted</p>
                </div>

                {errorMsg && (
                  <motion.div
                    className="bg-white/[0.04] border border-white/[0.15] text-white rounded-lg p-3 text-center text-xs font-medium flex items-center gap-2 justify-center"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <AlertTriangle size={14} className="flex-shrink-0" />
                    <span>{errorMsg}</span>
                  </motion.div>
                )}

                <div className="space-y-4">
                  <div>
                    <label htmlFor="username" className="block text-[10px] font-medium text-zinc-400 mb-2 uppercase tracking-widest font-mono">
                      Username
                    </label>
                    <div className="relative group">
                      <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-600 group-focus-within:text-white transition-colors" />
                      <input
                        id="username"
                        type="text"
                        value={username}
                        onChange={(e) => { setUsername(e.target.value); setErrorMsg(""); }}
                        disabled={isLoggingIn}
                        placeholder="hacker_001"
                        className="w-full bg-black/60 border border-white/[0.08] rounded-lg pl-10 pr-4 py-3 text-white text-sm placeholder:text-zinc-700 outline-none transition-all focus:border-white/30 focus:bg-[#0a0a0a] focus:shadow-[0_0_20px_rgba(255,255,255,0.04)] font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="password" className="block text-[10px] font-medium text-zinc-400 mb-2 uppercase tracking-widest font-mono">
                      Password
                    </label>
                    <div className="relative group">
                      <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-600 group-focus-within:text-white transition-colors" />
                      <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => { setPassword(e.target.value); setErrorMsg(""); }}
                        disabled={isLoggingIn}
                        placeholder="••••••••••••"
                        className="w-full bg-black/60 border border-white/[0.08] rounded-lg pl-10 pr-4 py-3 text-white text-sm placeholder:text-zinc-700 outline-none transition-all focus:border-white/30 focus:bg-[#0a0a0a] focus:shadow-[0_0_20px_rgba(255,255,255,0.04)] font-mono"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoggingIn}
                  aria-label="Kirish"
                  className="relative w-full bg-orange hover:bg-orange-light text-black font-medium py-3.5 px-6 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-xs uppercase tracking-widest mt-2 shadow-[0_0_20px_rgba(249,115,22,0.15)] hover:shadow-[0_0_30px_rgba(249,115,22,0.25)] overflow-hidden group"
                >
                  <div className="absolute inset-0 bg-black/5 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                  {isLoggingIn ? (
                    <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin relative z-10"></div>
                  ) : (
                    <LogIn size={14} className="relative z-10" />
                  )}
                  <span className="relative z-10">{isLoggingIn ? "Ulanmoqda..." : "Kirish"}</span>
                </button>
              </form>
            </div>
          </motion.div>

          <div className="mt-8 flex items-center gap-3 text-[10px] font-mono text-zinc-600 uppercase tracking-widest">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-orange rounded-full animate-pulse" />
              <span>SSL · TLS 1.3</span>
            </div>
            <span>·</span>
            <span>v2.0</span>
          </div>
        </div>
      )}
    </div>
  );
}
