"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="uz">
      <body className="bg-black text-white min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-2">Xatolik</h1>
          <p className="text-zinc-400 text-sm mb-2">Tizimda kutilmagan xatolik yuz berdi.</p>
          {error.digest && (
            <p className="text-zinc-600 text-[10px] font-mono mb-6">Xatolik ID: {error.digest}</p>
          )}
          <div className="flex items-center gap-3 justify-center">
            <button
              onClick={reset}
              className="bg-white text-black px-6 py-3 rounded-lg text-sm font-medium hover:bg-zinc-200"
            >
              Qayta urinish
            </button>
            <a
              href="/"
              className="bg-white/[0.06] border border-white/[0.1] text-white px-6 py-3 rounded-lg text-sm font-medium hover:bg-white/[0.1]"
            >
              Bosh sahifa
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
