"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight, Code, Trophy, Target, Clock, Server, Flame, Globe, Check, Award, Briefcase, BookOpen, Activity, Menu, X, Shield
} from "lucide-react";
import { CyberGrid, FloatingCode, HexPattern, TypewriterText } from "@/components/ui";

export default function Home() {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>("");
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [eventStarted, setEventStarted] = useState(false);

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

  const goToLabs = () => router.push('/labs');

  return (
    <div className="flex flex-col min-h-screen relative overflow-x-hidden bg-black text-white font-sans">
      <CyberGrid />
      <FloatingCode />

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
            onClick={goToLabs}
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

        {/* Main Content */}
        <main className="flex-1 flex flex-col items-center relative z-20">

          {/* HERO */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="text-center w-full max-w-4xl relative"
          >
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
                onClick={goToLabs}
                className="w-full sm:w-auto group inline-flex items-center justify-center gap-2.5 bg-orange text-black font-medium px-6 py-3.5 rounded-lg text-sm transition-all hover:bg-orange-light btn-shine"
              >
                <span>Sinab korish</span>
                <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
              </button>
            </motion.div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-24 sm:mt-32 w-full max-w-5xl"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/[0.06] border border-white/[0.08] rounded-xl overflow-hidden">
              {[
                { value: "12", label: "Lab muhit" },
                { value: "1000", label: "Maksimal ball" },
                { value: "24/7", label: "Kirish mavjud" },
                { value: "15+", label: "Ishtirokchi" },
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

          {/* Features */}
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

          {/* Tech Stack */}
          <motion.div
            className="mt-16 w-full max-w-6xl"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { name: "SQL Injection", icon: "💉" },
                { name: "XSS", icon: "⚡" },
                { name: "SSRF", icon: "🌐" },
                { name: "XXE", icon: "📄" },
                { name: "SSTI", icon: "🔧" },
                { name: "Command Injection", icon: "💻" },
                { name: "IDOR", icon: "🔓" },
                { name: "LFI", icon: "📂" },
              ].map((tech, i) => (
                <motion.div
                  key={i}
                  className="bg-[#0a0a0a] border border-white/[0.06] rounded-xl p-4 text-center hover:border-orange/30 transition-all"
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="text-2xl mb-2">{tech.icon}</div>
                  <div className="text-[11px] font-mono text-zinc-400 uppercase tracking-widest">{tech.name}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* About UZ HACK */}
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

          {/* Why Cybersecurity */}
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

          {/* Partners */}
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

          {/* CTA */}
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
                  onClick={goToLabs}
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
    </div>
  );
}
