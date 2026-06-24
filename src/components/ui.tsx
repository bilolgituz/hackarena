"use client";

import React from "react";
import { motion } from "framer-motion";

export function GlitchText({ text, className = "" }: { text: string; className?: string }) {
  return <span className={`font-bold ${className}`}>{text}</span>;
}

export function TypewriterText({ text, delay = 50, className = "" }: { text: string, delay?: number, className?: string }) {
  const [currentText, setCurrentText] = React.useState("");
  const [currentIndex, setCurrentIndex] = React.useState(0);

  React.useEffect(() => {
    if (currentIndex < text.length) {
      const timeout = setTimeout(() => {
        setCurrentText(prevText => prevText + text[currentIndex]);
        setCurrentIndex(prevIndex => prevIndex + 1);
      }, delay);
      return () => clearTimeout(timeout);
    }
  }, [currentIndex, delay, text]);

  return <span className={className}>{currentText}</span>;
}

export function TerminalBox({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`p-6 md:p-8 bg-[#0a0a0a] backdrop-blur-xl shadow-2xl rounded-2xl border border-white/[0.08] relative overflow-hidden z-10 ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function Button({
  children,
  onClick,
  type = "button",
  disabled = false,
  variant = "primary",
  className = ""
}: {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  type?: "button" | "submit";
  disabled?: boolean;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  className?: string;
}) {
  const variants: Record<string, string> = {
    primary: "bg-orange text-black border border-orange hover:bg-orange-light hover:border-orange-light",
    secondary: "bg-transparent text-white border border-white/20 hover:bg-white/5 hover:border-white/30",
    ghost: "bg-transparent text-zinc-400 border border-transparent hover:text-white hover:bg-white/5",
    danger: "bg-transparent text-red-400 border border-red-500/30 hover:bg-red-500/10 hover:border-red-500/50"
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${variants[variant]} font-medium rounded-lg px-5 py-2.5 uppercase tracking-widest transition-all disabled:opacity-40 disabled:cursor-not-allowed text-xs ${className}`}
    >
      {children}
    </button>
  );
}

export function Input({
  value,
  onChange,
  type = "text",
  placeholder = "",
  label,
  prefix,
  autoFocus = false,
  required = false,
  disabled = false,
  onFocus,
  onBlur,
}: {
  value: string;
  onChange: (val: string) => void;
  type?: string;
  placeholder?: string;
  label?: string;
  prefix?: string;
  autoFocus?: boolean;
  required?: boolean;
  disabled?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
}) {
  return (
    <div className="w-full">
      {label && (
        <label className="block mb-2 text-[10px] font-medium text-zinc-500 tracking-widest uppercase">
          {label}
        </label>
      )}
      <div className="flex bg-[#0a0a0a] border border-white/[0.08] rounded-lg focus-within:border-white/30 focus-within:bg-[#0f0f0f] transition-all overflow-hidden">
        {prefix && (
          <span className="px-4 py-3 bg-black/50 text-zinc-500 font-medium whitespace-nowrap border-r border-white/[0.08] font-mono text-sm">
            {prefix}
          </span>
        )}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholder={placeholder}
          className="flex-1 bg-transparent px-4 py-3 outline-none text-white w-full disabled:opacity-50 placeholder:text-zinc-700 font-mono text-sm tracking-wide"
          autoFocus={autoFocus}
          required={required}
          disabled={disabled}
        />
      </div>
    </div>
  );
}

export function CyberGrid() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(249,115,22,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(249,115,22,0.04)_1px,transparent_1px)] bg-[size:48px_48px]" />
      <motion.div
        className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-orange/30 to-transparent"
        animate={{ y: ['0%', '100%'] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
      />
    </div>
  );
}

export function HexPattern() {
  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.03]" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <pattern id="hex" x="0" y="0" width="60" height="52" patternUnits="userSpaceOnUse">
          <polygon points="30,2 56,17 56,43 30,58 4,43 4,17" fill="none" stroke="white" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#hex)" />
    </svg>
  );
}

export function FloatingCode() {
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
}
