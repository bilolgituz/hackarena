"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAppContext } from "@/context/AppContext";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { currentUser } = useAppContext();
  const router = useRouter();
  const pathname = usePathname();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const isPublic = pathname === "/";
    if (!currentUser && !isPublic) {
      setIsReady(false);
      router.replace("/");
    } else if (currentUser && isPublic) {
      setIsReady(false);
      router.replace("/dashboard");
    } else {
      setIsReady(true);
    }
  }, [currentUser, pathname, router]);

  if (!isReady) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-6">
        <div className="w-8 h-8 border-2 border-orange/10 border-t-orange rounded-full animate-spin" />
        <div className="text-[10px] font-mono uppercase tracking-[0.4em] text-zinc-500">
          Tekshirilmoqda
        </div>
      </div>
    );
  }

  if (!currentUser && pathname !== "/") {
    return null;
  }

  return <>{children}</>;
}
