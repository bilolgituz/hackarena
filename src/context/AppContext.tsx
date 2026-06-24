"use client";

import React, { createContext, useContext, useState, useMemo, useCallback } from "react";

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

type LabProgress = {
  flagsFound: string[];
  completed: boolean;
  score: number;
};

type AppContextType = {
  hackerName: string;
  labProgress: Record<LabId, LabProgress>;
  totalScore: number;
  submitFlag: (labId: LabId, flag: string) => Promise<{ correct: boolean; pts: number }>;
};

const VALID_FLAGS: Record<LabId, Record<string, number>> = {
  recon: {
    "FLAG{r3c0n_dns_3num_2026}": 25,
    "FLAG{0s1nt_s0c14l_m3d14_2026}": 25,
    "FLAG{h1dd3n_s3rv3r_2026}": 25,
  },
  cmdi: {
    "FLAG{cmd1_1nj3ct10n_mast3r}": 27,
    "FLAG{bl1nd_cmd_1s_d4ng3r0us}": 27,
  },
  sqli: {
    "FLAG{sqli_l0g1n_byp4ss_2026}": 100,
    "FLAG{sqli_un10n_s3l3ct_2026}": 80,
    "FLAG{sqli_bl1nd_1nj3ct_2026}": 70,
  },
  lfi: {
    "FLAG{lfi_p4th_tr4v3rs4l_2026}": 27,
    "FLAG{lfi_pr0c_s3lf_2026}": 27,
    "FLAG{lfi_b4s3_64_f1lt3r_2026}": 27,
  },
  auth: {
    "FLAG{auth_jwt_s3cr3t_2026}": 50,
    "FLAG{auth_s3ss10n_h1jack_2026}": 50,
    "FLAG{auth_br34ch_2026}": 50,
  },
  xss: {
    "FLAG{xss_st0r3d_c00kie_st34l_2026}": 50,
    "FLAG{xss_refl3ct3d_byp4ss_2026}": 50,
    "FLAG{xss_d0m_b4s3d_2026}": 50,
  },
  ssrf: {
    "FLAG{ssrf_1nt3rn4l_r34d_2026}": 50,
    "FLAG{ssrf_c1ud_m3t4d4t4_2026}": 50,
  },
  xxe: {
    "FLAG{xxe_f1l3_r34d_2026}": 50,
    "FLAG{xxe_bl1nd_1nj3ct_2026}": 50,
  },
  race: {
    "FLAG{r4c3_d0ubl3_spend_2026}": 27,
    "FLAG{r4c3_c0ncurr3nt_2026}": 27,
  },
  apitest: {
    "FLAG{4p1_1d0r_pr1v_2026}": 27,
    "FLAG{4p1_m3th0d_t4mper_2026}": 27,
    "FLAG{4p1_s3cr3t_3ndp01nt_2026}": 27,
  },
  ssti: {
    "FLAG{sst1_m4st3r_sh3ll_2026}": 50,
    "FLAG{sst1_bl1nd_rce_2026}": 50,
  },
  tryharder: {
    "FLAG{tryh4rd3r_ch41n_2026}": 84,
    "FLAG{tryh4rd3r_pr0_2026}": 83,
    "FLAG{tryh4rd3r_m4st3r_2026}": 83,
  },
};

function generateHackerName(): string {
  const prefixes = ["h4ck3r", "n3t", "cr4z", "ph4nt0m", "sh4d0w", "c0d3", "n1nja", "g0st", "sn1p3r", "v1p3r"];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const hex = Math.floor(Math.random() * 0xffff)
    .toString(16)
    .padStart(4, "0");
  return `${prefix}_0x${hex}`;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hackerName] = useState<string>(() => generateHackerName());

  const [labProgress, setLabProgress] = useState<Record<LabId, LabProgress>>({
    recon: { flagsFound: [], completed: false, score: 0 },
    cmdi: { flagsFound: [], completed: false, score: 0 },
    sqli: { flagsFound: [], completed: false, score: 0 },
    lfi: { flagsFound: [], completed: false, score: 0 },
    auth: { flagsFound: [], completed: false, score: 0 },
    xss: { flagsFound: [], completed: false, score: 0 },
    ssrf: { flagsFound: [], completed: false, score: 0 },
    xxe: { flagsFound: [], completed: false, score: 0 },
    race: { flagsFound: [], completed: false, score: 0 },
    apitest: { flagsFound: [], completed: false, score: 0 },
    ssti: { flagsFound: [], completed: false, score: 0 },
    tryharder: { flagsFound: [], completed: false, score: 0 },
  });

  const totalScore = useMemo(() => {
    return Object.values(labProgress).reduce((sum, p) => sum + p.score, 0);
  }, [labProgress]);

  const submitFlag = useCallback(
    async (labId: LabId, flag: string): Promise<{ correct: boolean; pts: number }> => {
      const trimmed = flag.trim();
      const labFlags = VALID_FLAGS[labId];
      if (!labFlags) return { correct: false, pts: 0 };

      // Client-side quick check
      const pts = labFlags[trimmed];
      if (pts === undefined) return { correct: false, pts: 0 };

      // Also verify with server
      try {
        const res = await fetch("/api/check-flag", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ labId, flagInput: trimmed }),
        });
        if (res.ok) {
          const data = await res.json();
          if (!data.correct) return { correct: false, pts: 0 };
        }
      } catch {
        // Fall through to client-side validation if server is unreachable
      }

      let result = { correct: false, pts: 0 };

      setLabProgress((prev) => {
        const lab = prev[labId];
        if (lab.flagsFound.includes(trimmed)) {
          result = { correct: false, pts: 0 };
          return prev;
        }

        const newFlags = [...lab.flagsFound, trimmed];
        const allFlags = Object.keys(VALID_FLAGS[labId]);
        const completed = newFlags.length >= allFlags.length;
        const newScore = lab.score + pts;

        result = { correct: true, pts };

        return {
          ...prev,
          [labId]: {
            flagsFound: newFlags,
            completed,
            score: newScore,
          },
        };
      });

      return result;
    },
    []
  );

  return (
    <AppContext.Provider value={{ hackerName, labProgress, totalScore, submitFlag }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
}
