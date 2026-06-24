"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Search,
  Terminal,
  Database,
  FolderTree,
  ShieldAlert,
  Code2,
  Globe,
  FileCode,
  Zap,
  Plug,
  Braces,
  Skull,
  ArrowLeft,
  Flag,
  Star,
} from "lucide-react";
import { useAppContext } from "@/context/AppContext";

type LabId =
  | "recon"
  | "cmdi"
  | "sqli"
  | "lfi"
  | "auth"
  | "xss"
  | "ssrf"
  | "xxe"
  | "race"
  | "apitest"
  | "ssti"
  | "tryharder";

type Difficulty = "Easy" | "Medium" | "Hard" | "Expert";

interface LabInfo {
  id: LabId;
  name: string;
  icon: React.ElementType;
  difficulty: Difficulty;
  description: string;
  flags: number;
  points: number;
}

const LABS: LabInfo[] = [
  {
    id: "recon",
    name: "Recon",
    icon: Search,
    difficulty: "Easy",
    description: "Ma'lumot yig'ish va OSINT",
    flags: 3,
    points: 75,
  },
  {
    id: "cmdi",
    name: "Command Injection",
    icon: Terminal,
    difficulty: "Medium",
    description: "Tizim buyruqlarini inject qilish",
    flags: 2,
    points: 54,
  },
  {
    id: "sqli",
    name: "SQL Injection",
    icon: Database,
    difficulty: "Hard",
    description: "Ma'lumotlar bazasi hujumlari",
    flags: 3,
    points: 250,
  },
  {
    id: "lfi",
    name: "Path Traversal",
    icon: FolderTree,
    difficulty: "Medium",
    description: "Fayl tizimidan ruxsatsiz foydalanish",
    flags: 3,
    points: 81,
  },
  {
    id: "auth",
    name: "Authentication Bypass",
    icon: ShieldAlert,
    difficulty: "Hard",
    description: "Autentifikatsiya tizimlarini buzish",
    flags: 3,
    points: 150,
  },
  {
    id: "xss",
    name: "XSS",
    icon: Code2,
    difficulty: "Medium",
    description: "Cross-Site Scripting hujumlari",
    flags: 3,
    points: 150,
  },
  {
    id: "ssrf",
    name: "SSRF",
    icon: Globe,
    difficulty: "Hard",
    description: "Server-Side Request Forgery",
    flags: 2,
    points: 100,
  },
  {
    id: "xxe",
    name: "XXE",
    icon: FileCode,
    difficulty: "Hard",
    description: "XML External Entity hujumlari",
    flags: 2,
    points: 100,
  },
  {
    id: "race",
    name: "Race Condition",
    icon: Zap,
    difficulty: "Medium",
    description: "Concurrent request exploit",
    flags: 2,
    points: 54,
  },
  {
    id: "apitest",
    name: "API Testing",
    icon: Plug,
    difficulty: "Easy",
    description: "API xavfsizligini tekshirish",
    flags: 3,
    points: 81,
  },
  {
    id: "ssti",
    name: "SSTI",
    icon: Braces,
    difficulty: "Hard",
    description: "Server-Side Template Injection",
    flags: 2,
    points: 100,
  },
  {
    id: "tryharder",
    name: "Try Harder",
    icon: Skull,
    difficulty: "Expert",
    description: "Murakkab aralash topshiriqlar",
    flags: 3,
    points: 250,
  },
];

const DIFFICULTY_COLORS: Record<Difficulty, { bg: string; text: string; border: string }> = {
  Easy: { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/30" },
  Medium: { bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/30" },
  Hard: { bg: "bg-red-500/10", text: "text-red-400", border: "border-red-500/30" },
  Expert: { bg: "bg-purple-500/10", text: "text-purple-400", border: "border-purple-500/30" },
};

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
} as const;

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 260, damping: 24 } },
};

export default function LabsPage() {
  const router = useRouter();
  const { labProgress } = useAppContext();

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(249,115,22,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(249,115,22,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex items-center gap-3 mb-8 sm:mb-12"
          >
            <button
              onClick={() => router.push("/")}
              className="p-2 rounded-lg border border-[var(--border)] hover:border-orange/50 hover:bg-orange/5 transition-all"
            >
              <ArrowLeft className="w-5 h-5 text-orange" />
            </button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                <span className="text-muted">HackArena /</span>{" "}
                <span className="text-orange">Labs</span>
              </h1>
              <p className="text-subtle text-sm mt-1">
                Barcha xavfsizlik lablarini yeching va bayroqlarni yig&apos;ing
              </p>
            </div>
          </motion.div>

          {/* Stats bar */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            className="flex flex-wrap gap-3 sm:gap-4 mb-8 sm:mb-10"
          >
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
              <Flag className="w-4 h-4 text-orange" />
              <span className="text-sm text-muted">
                {Object.values(labProgress).reduce((acc, p) => acc + p.flagsFound.length, 0)} / {LABS.reduce((a, l) => a + l.flags, 0)} bayroqlar
              </span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
              <Star className="w-4 h-4 text-amber-400" />
              <span className="text-sm text-muted">
                {Object.values(labProgress).reduce((acc, p) => acc + p.score, 0)} / {LABS.reduce((a, l) => a + l.points, 0)} ball
              </span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
              <Zap className="w-4 h-4 text-emerald-400" />
              <span className="text-sm text-muted">
                {Object.values(labProgress).filter((p) => p.completed).length} / {LABS.length} lab tugallangan
              </span>
            </div>
          </motion.div>

          {/* Lab grid */}
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5"
          >
            {LABS.map((lab) => {
              const Icon = lab.icon;
              const diff = DIFFICULTY_COLORS[lab.difficulty];
              const progress = labProgress[lab.id];
              const flagsFound = progress?.flagsFound.length ?? 0;
              const allDone = progress?.completed ?? false;

              return (
                <motion.div
                  key={lab.id}
                  variants={item}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className={`group relative rounded-xl border bg-[var(--surface)] hover:bg-[var(--surface-elevated)] transition-all duration-300 cursor-pointer overflow-hidden ${
                    allDone
                      ? "border-emerald-500/40 shadow-[0_0_20px_rgba(34,197,94,0.08)]"
                      : "border-[var(--border)] hover:border-orange/40 hover:shadow-[0_0_24px_rgba(249,115,22,0.08)]"
                  }`}
                  onClick={() => router.push(`/labs/${lab.id}`)}
                >
                  {/* Glow accent top */}
                  <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-orange/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                  <div className="p-5">
                    {/* Top row: icon + difficulty */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="p-2.5 rounded-lg bg-orange/10 border border-orange/20 group-hover:bg-orange/15 transition-colors">
                        <Icon className="w-5 h-5 text-orange" />
                      </div>
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full border ${diff.bg} ${diff.text} ${diff.border}`}
                      >
                        {lab.difficulty}
                      </span>
                    </div>

                    {/* Name + description */}
                    <h3 className="text-base font-semibold text-white mb-1 group-hover:text-orange transition-colors">
                      {lab.name}
                    </h3>
                    <p className="text-sm text-subtle leading-relaxed mb-4">
                      {lab.description}
                    </p>

                    {/* Meta row */}
                    <div className="flex items-center gap-3 text-xs text-muted mb-4">
                      <span className="flex items-center gap-1">
                        <Flag className="w-3 h-3" />
                        {flagsFound}/{lab.flags} bayroq
                      </span>
                      <span className="flex items-center gap-1">
                        <Star className="w-3 h-3" />
                        {lab.points} pts
                      </span>
                    </div>

                    {/* Progress bar */}
                    <div className="w-full h-1 rounded-full bg-white/5 mb-4 overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full ${
                          allDone ? "bg-emerald-500" : "bg-orange"
                        }`}
                        initial={{ width: 0 }}
                        animate={{
                          width: `${lab.flags > 0 ? (flagsFound / lab.flags) * 100 : 0}%`,
                        }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                      />
                    </div>

                    {/* Button */}
                    <button
                      className={`w-full py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        allDone
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20"
                          : "bg-orange/10 text-orange border border-orange/30 hover:bg-orange/20 hover:border-orange/50"
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/labs/${lab.id}`);
                      }}
                    >
                      {allDone ? "Tugallangan ✓" : "Boshlash →"}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
