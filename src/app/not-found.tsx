"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Shield, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(249,115,22,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(249,115,22,0.04)_1px,transparent_1px)] bg-[size:48px_48px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 text-center"
      >
        <div className="w-16 h-16 mx-auto mb-6 bg-orange/10 border border-orange/20 rounded-2xl flex items-center justify-center">
          <Shield className="text-orange" size={28} />
        </div>

        <h1 className="text-6xl md:text-7xl font-bold text-orange font-mono mb-4">404</h1>

        <h2 className="text-xl font-semibold text-white mb-2">Sahifa topilmadi</h2>
        <p className="text-zinc-400 text-sm mb-8 max-w-md">
          Siz qidirgan sahifa mavjud emas yoki ko'chirilgan. Iltimos, manzilni tekshiring.
        </p>

        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-orange text-black font-medium px-6 py-3 rounded-lg text-sm transition-all hover:bg-orange-light"
        >
          <ArrowLeft size={16} />
          Bosh sahifaga qaytish
        </Link>
      </motion.div>
    </div>
  );
}
