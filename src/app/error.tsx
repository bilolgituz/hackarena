"use client";

import { useEffect } from "react";
import { Shield, RefreshCw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(239,68,68,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(239,68,68,0.04)_1px,transparent_1px)] bg-[size:48px_48px]" />
      </div>

      <div className="relative z-10 text-center">
        <div className="w-16 h-16 mx-auto mb-6 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center">
          <Shield className="text-red-400" size={28} />
        </div>

        <h1 className="text-4xl font-bold text-white mb-2">Xatolik yuz berdi</h1>
        <p className="text-zinc-400 text-sm mb-2 max-w-md">
          Kutilmagan xatolik yuz berdi. Iltimos, qayta urinib ko'ring yoki bosh sahifaga qayting.
        </p>
        {error.digest && (
          <p className="text-zinc-600 text-[10px] font-mono mb-6">Xatolik ID: {error.digest}</p>
        )}

        <div className="flex items-center gap-3 justify-center">
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 bg-white text-black font-medium px-6 py-3 rounded-lg text-sm transition-all hover:bg-zinc-200"
          >
            <RefreshCw size={16} />
            Qayta urinish
          </button>
          <a
            href="/"
            className="inline-flex items-center gap-2 bg-white/[0.06] border border-white/[0.1] text-white font-medium px-6 py-3 rounded-lg text-sm transition-all hover:bg-white/[0.1]"
          >
            Bosh sahifa
          </a>
        </div>
      </div>
    </div>
  );
}
