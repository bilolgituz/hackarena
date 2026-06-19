"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

type LabFlags = {
  sql: string[];
  xss: string[];
  crypto: string[];
  cmdi: string[];
  lfi: string[];
  idor: string[];
};

type UserData = {
  username: string;
  password?: string;
  role: 'admin' | 'user';
  score: number;
  quizScore: number;
  quizAnswers: Record<number, boolean>;
  labsSolved: {
    sql: boolean;
    xss: boolean;
    crypto: boolean;
    cmdi: boolean;
    lfi: boolean;
    idor: boolean;
  };
  labFlags: LabFlags;
  startTime?: number | null;
  finishTime?: number | null;
  isFinished?: boolean;
  isSurrendered?: boolean;
  isBlocked?: boolean;
  currentActivity?: string;
  lastActive?: number;
  quizStartTime?: number | null;
  labStartTimes?: { sql: number | null; xss: number | null; crypto: number | null; cmdi: number | null; lfi: number | null; idor: number | null };
  labFinishTimes?: { sql: number | null; xss: number | null; crypto: number | null; cmdi: number | null; lfi: number | null; idor: number | null };
  attempts?: { sql: number; xss: number; crypto: number; cmdi: number; lfi: number; idor: number };
  flagTimes?: { sql: Record<string, number>; xss: Record<string, number>; crypto: Record<string, number>; cmdi: Record<string, number>; lfi: Record<string, number>; idor: Record<string, number> };
};

type AppConfig = {
  status: 'waiting' | 'active' | 'stopped';
};

type AppContextType = {
  currentUser: UserData | null;
  usersDb: Record<string, UserData>;
  timeLeft: number;
  hackathonConfig: AppConfig;
  isLoaded: boolean;
  login: (username: string, password?: string) => { success: boolean; error?: string };
  logout: () => void;
  updateQuizProgress: (questionIndex: number, isCorrect: boolean) => void;
  submitLabFlag: (labId: 'sql' | 'xss' | 'crypto' | 'cmdi' | 'lfi' | 'idor', flag: string, pts: number) => { success: boolean; alreadyFound: boolean; newTotal: number };
  markLabSolved: (labId: 'sql' | 'xss' | 'crypto' | 'cmdi' | 'lfi' | 'idor') => void;
  startLabAttempt: (labId: 'sql' | 'xss' | 'crypto' | 'cmdi' | 'lfi' | 'idor') => void;
  setCurrentActivity: (activity: string) => void;
  finishHackathon: () => void;
  surrenderHackathon: () => void;
  startHackathon: () => void;
  stopHackathon: () => void;
  blockUser: (username: string) => void;
  unblockUser: (username: string) => void;
  addUser: (username: string, password: string) => { success: boolean; error?: string };
  deleteUser: (username: string) => { success: boolean; error?: string };
  generateUsers: (count: number) => { success: boolean; error?: string; count?: number };
};

// Score distribution (max 1000):
// Quiz: 300 (40 savol × 7.5)
// Lab SQL: 250 (3 flag × 100/80/70)
// Lab XSS: 250 (2 flag × 150/100)
// Lab Crypto: 200 (4 flag × 50/50/50/50)
const MAX_SCORE = 1000;
const LAB_BONUS = 50; // bonus for completing all flags in a lab

export const LEVELS = [
  { min: 0, max: 199, name: "YANGI ASKAR", en: "Recruit", color: "zinc" },
  { min: 200, max: 399, name: "O'RGANUVCHI", en: "Script Kiddie", color: "zinc" },
  { min: 400, max: 599, name: "TAJRIBALI", en: "Pentester", color: "white" },
  { min: 600, max: 799, name: "EKSPERT", en: "Pro Hacker", color: "white" },
  { min: 800, max: 1000, name: "USTOZ", en: "Elite Master", color: "white" },
];

export function getLevel(score: number) {
  return LEVELS.find(l => score >= l.min && score <= l.max) || LEVELS[0];
}

export function getProgressToNext(score: number) {
  const current = getLevel(score);
  const next = LEVELS.find(l => l.min > current.max);
  if (!next) return { current, next: null, percent: 100 };
  const span = next.min - current.min;
  const progress = score - current.min;
  return { current, next, percent: Math.min(100, (progress / span) * 100) };
}

const ADMIN_USER: UserData = {
  username: 'admin',
  password: 'cyberadmin2026',
  role: 'admin',
  score: 0,
  quizScore: 0,
  quizAnswers: {},
  labsSolved: { sql: false, xss: false, crypto: false, cmdi: false, lfi: false, idor: false },
  labFlags: { sql: [], xss: [], crypto: [], cmdi: [], lfi: [], idor: [] },
  currentActivity: 'idle',
  labStartTimes: { sql: null, xss: null, crypto: null, cmdi: null, lfi: null, idor: null },
  labFinishTimes: { sql: null, xss: null, crypto: null, cmdi: null, lfi: null, idor: null },
  attempts: { sql: 0, xss: 0, crypto: 0, cmdi: 0, lfi: 0, idor: 0 },
  flagTimes: { sql: {}, xss: {}, crypto: {}, cmdi: {}, lfi: {}, idor: {} },
};

const PRESET_USERS: Record<string, UserData> = {
  'admin': ADMIN_USER,
  'bilol123': {
    username: 'bilol123',
    password: 'bilol123#',
    role: 'user',
    score: 0,
    quizScore: 0,
    quizAnswers: {},
    labsSolved: { sql: false, xss: false, crypto: false, cmdi: false, lfi: false, idor: false },
    labFlags: { sql: [], xss: [], crypto: [], cmdi: [], lfi: [], idor: [] },
    currentActivity: 'kutmoqda',
    labStartTimes: { sql: null, xss: null, crypto: null, cmdi: null, lfi: null, idor: null },
    labFinishTimes: { sql: null, xss: null, crypto: null, cmdi: null, lfi: null, idor: null },
    attempts: { sql: 0, xss: 0, crypto: 0, cmdi: 0, lfi: 0, idor: 0 },
    flagTimes: { sql: {}, xss: {}, crypto: {}, cmdi: {}, lfi: {}, idor: {} },
  },
  'ali_valiyev': {
    username: 'ali_valiyev',
    password: 'ali2026',
    role: 'user',
    score: 0,
    quizScore: 0,
    quizAnswers: {},
    labsSolved: { sql: false, xss: false, crypto: false, cmdi: false, lfi: false, idor: false },
    labFlags: { sql: [], xss: [], crypto: [], cmdi: [], lfi: [], idor: [] },
    currentActivity: 'kutmoqda',
    labStartTimes: { sql: null, xss: null, crypto: null, cmdi: null, lfi: null, idor: null },
    labFinishTimes: { sql: null, xss: null, crypto: null, cmdi: null, lfi: null, idor: null },
    attempts: { sql: 0, xss: 0, crypto: 0, cmdi: 0, lfi: 0, idor: 0 },
    flagTimes: { sql: {}, xss: {}, crypto: {}, cmdi: {}, lfi: {}, idor: {} },
  },
};

const AppContext = createContext<AppContextType | undefined>(undefined);

const sanitizeInput = (input: string): string => {
  if (typeof input !== 'string') return '';
  return input.replace(/[<>"']/g, '').trim().slice(0, 50);
};

function logActivity(username: string, action: string, details: any = {}) {
  // Fire and forget — don't block UI
  fetch('/api/activity', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, action, details }),
  }).catch(() => { /* ignore */ });
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [usersDb, setUsersDb] = useState<Record<string, UserData>>(PRESET_USERS);
  const [hackathonConfig, setHackathonConfig] = useState<AppConfig>({ status: 'active' });
  const [currentUsername, setCurrentUsername] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(3600);
  const [isLoaded, setIsLoaded] = useState(false);
  const lastLocalUpdate = React.useRef<number>(0);

  const performLocalUsersUpdate = (updater: React.SetStateAction<Record<string, UserData>>) => {
    lastLocalUpdate.current = Date.now();
    setUsersDb(updater);
  };

  const performLocalConfigUpdate = (updater: (prev: AppConfig) => AppConfig) => {
    lastLocalUpdate.current = Date.now();
    setHackathonConfig(prev => updater(prev));
  };

  useEffect(() => {
    const fetchDB = async () => {
      if (Date.now() - lastLocalUpdate.current < 5000) return;
      try {
        const res = await fetch(`/api/db?_t=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (Date.now() - lastLocalUpdate.current < 5000) return;

          if (data.__config__) {
            setHackathonConfig(data.__config__);
            delete data.__config__;
          }

          // Migration: ensure all users have new fields
          Object.keys(data).forEach(key => {
            const u: any = data[key];
            if (!u) {
              delete data[key];
              return;
            }
            if (!u.labsSolved || typeof u.labsSolved !== 'object') {
              u.labsSolved = { sql: false, xss: false, crypto: false, cmdi: false, lfi: false, idor: false };
            }
            if (!u.labFlags) {
              u.labFlags = { sql: [], xss: [], crypto: [], cmdi: [], lfi: [], idor: [] };
            }
            if (!u.labStartTimes) {
              u.labStartTimes = { sql: null, xss: null, crypto: null, cmdi: null, lfi: null, idor: null };
            }
            if (!u.labFinishTimes) {
              u.labFinishTimes = { sql: null, xss: null, crypto: null, cmdi: null, lfi: null, idor: null };
            }
            if (!u.attempts) {
              u.attempts = { sql: 0, xss: 0, crypto: 0, cmdi: 0, lfi: 0, idor: 0 };
            }
            if (!u.flagTimes) {
              u.flagTimes = { sql: {}, xss: {}, crypto: {}, cmdi: {}, lfi: {}, idor: {} };
            }
            // Migrate old vulnshop -> sql/xss/crypto (none solved by default)
            if (u.labsSolved.vulnshop !== undefined) {
              delete u.labsSolved.vulnshop;
            }
            ['sql', 'xss', 'crypto', 'cmdi', 'lfi', 'idor'].forEach(lab => {
              if (u.labsSolved[lab] === undefined) u.labsSolved[lab] = false;
              if (!u.labFlags[lab]) u.labFlags[lab] = [];
              if (u.labStartTimes && u.labStartTimes[lab] === undefined) u.labStartTimes[lab] = null;
              if (u.labFinishTimes && u.labFinishTimes[lab] === undefined) u.labFinishTimes[lab] = null;
              if (u.attempts && u.attempts[lab] === undefined) u.attempts[lab] = 0;
              if (u.flagTimes && !u.flagTimes[lab]) u.flagTimes[lab] = {};
            });
            if (u.score === undefined) u.score = 0;
            if (u.quizScore === undefined) u.quizScore = 0;
            if (!u.quizAnswers) u.quizAnswers = {};
            // Yangi vaqt kuzatuvi maydonchalari
            if (!u.labStartTimes) u.labStartTimes = { sql: null, xss: null, crypto: null, cmdi: null, lfi: null, idor: null };
            if (!u.labFinishTimes) u.labFinishTimes = { sql: null, xss: null, crypto: null, cmdi: null, lfi: null, idor: null };
            if (!u.attempts) u.attempts = { sql: 0, xss: 0, crypto: 0, cmdi: 0, lfi: 0, idor: 0 };
            if (!u.flagTimes) u.flagTimes = { sql: {}, xss: {}, crypto: {}, cmdi: {}, lfi: {}, idor: {} };
          });

          const newDb: Record<string, UserData> = { ...PRESET_USERS, ...data };
          newDb['admin'] = ADMIN_USER;
          delete newDb['admin1'];

          setUsersDb(prevDb => {
            if (JSON.stringify(prevDb) !== JSON.stringify(newDb)) return newDb;
            return prevDb;
          });
          setIsLoaded(true);
        }
      } catch (err) {
        console.error("DB fetch xatosi:", err);
        setIsLoaded(true);
      }
    };
    fetchDB();
    const interval = setInterval(fetchDB, 3000);
    const savedSession = localStorage.getItem("hackArenaSessionV6");
    if (savedSession) setCurrentUsername(savedSession);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const saveDB = async () => {
      if (!isLoaded) return;
      try {
        const dbToSave: Record<string, any> = {};
        Object.keys(usersDb).forEach(key => {
          if (key !== 'admin' && key !== 'admin1' && key !== 'bilol123' && key !== 'ali_valiyev') {
            dbToSave[key] = usersDb[key];
          }
        });
        dbToSave.__config__ = hackathonConfig;
        await fetch(`/api/db`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-token': 'cyberadmin2026'
          },
          body: JSON.stringify(dbToSave)
        });
      } catch (err) {
        console.error("DB saqlash xatosi:", err);
      }
    };
    const timeoutId = setTimeout(saveDB, 500);
    return () => clearTimeout(timeoutId);
  }, [usersDb, hackathonConfig, isLoaded]);

  const currentUser = currentUsername ? (usersDb[currentUsername] || null) : null;

  useEffect(() => {
    if (!currentUser || currentUser.role === 'admin') {
      setTimeLeft(3600);
      return;
    }
    if (currentUser.isFinished || currentUser.isSurrendered) {
      setTimeLeft(0);
      return;
    }
    if (!currentUser.startTime) return;

    const calculateTimeLeft = () => {
      const endTime = currentUser.startTime! + 3600 * 1000;
      const remaining = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining === 0 && !currentUser.isFinished) {
        finishHackathon();
      }
    };
    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [currentUser?.startTime, currentUser?.isFinished, currentUser?.isSurrendered, currentUser?.role]);

  const login = (username: string, password?: string) => {
    const sanitizedUsername = sanitizeInput(username);
    const rawPassword = (password || '').trim();

    if (!sanitizedUsername || !rawPassword) {
      return { success: false, error: "Foydalanuvchi nomi va parol bo'sh bo'lishi mumkin emas!" };
    }

    const user = sanitizedUsername === 'admin' ? ADMIN_USER : usersDb[sanitizedUsername];

    if (!user) {
      return { success: false, error: "❌ Bunday foydalanuvchi topilmadi!" };
    }

    if (user.isBlocked) {
      return { success: false, error: "🚫 SIZNING HISOBINGIZ BLOKLANGAN." };
    }

    if (user.password !== rawPassword) {
      return { success: false, error: "❌ Noto'g'ri parol!" };
    }

    if (user.role === 'user' && !user.startTime) {
      const now = Date.now();
      performLocalUsersUpdate(prev => ({
        ...prev,
        [sanitizedUsername]: { ...user, startTime: now }
      }));
      logActivity(sanitizedUsername, 'login', { role: 'user' });
    } else if (user.role === 'admin') {
      logActivity(sanitizedUsername, 'login', { role: 'admin' });
    }

    setCurrentUsername(sanitizedUsername);
    localStorage.setItem("hackArenaSessionV6", sanitizedUsername);
    return { success: true };
  };

  const logout = () => {
    if (currentUsername) logActivity(currentUsername, 'logout', {});
    setCurrentUsername(null);
    localStorage.removeItem("hackArenaSessionV6");
  };

  const finishHackathon = () => {
    if (!currentUsername || usersDb[currentUsername]?.role === 'admin') return;
    logActivity(currentUsername, 'finished', { score: usersDb[currentUsername]?.score || 0 });
    performLocalUsersUpdate((prev) => ({
      ...prev,
      [currentUsername]: {
        ...prev[currentUsername],
        isFinished: true,
        finishTime: prev[currentUsername].finishTime || Date.now(),
        currentActivity: 'tugatdi',
      },
    }));
  };

  const surrenderHackathon = () => {
    if (!currentUsername || usersDb[currentUsername]?.role === 'admin') return;
    logActivity(currentUsername, 'surrendered', {});
    performLocalUsersUpdate((prev) => ({
      ...prev,
      [currentUsername]: {
        ...prev[currentUsername],
        isFinished: true,
        isSurrendered: true,
        finishTime: prev[currentUsername].finishTime || Date.now(),
        currentActivity: 'taslim bo\'ldi',
      },
    }));
  };

  const startHackathon = () => {
    if (!currentUser || currentUser.role !== 'admin') return;
    performLocalConfigUpdate(() => ({ status: 'active' }));
    logActivity(currentUser.username, 'hackathon_started', {});
  };

  const stopHackathon = () => {
    if (!currentUser || currentUser.role !== 'admin') return;
    performLocalConfigUpdate(() => ({ status: 'stopped' }));
    // Mark all unfinished users as finished
    performLocalUsersUpdate(prev => {
      const next = { ...prev };
      Object.keys(next).forEach(k => {
        if (next[k] && next[k].role === 'user' && !next[k].isFinished) {
          next[k] = { ...next[k], isFinished: true, finishTime: Date.now(), currentActivity: 'tugatdi (admin)' };
        }
      });
      return next;
    });
    logActivity(currentUser.username, 'hackathon_stopped', {});
  };

  const blockUser = (username: string) => {
    if (!currentUser || currentUser.role !== 'admin') return;
    logActivity(username, 'blocked', { by: currentUser.username });
    performLocalUsersUpdate(prev => ({
      ...prev,
      [username]: { ...prev[username], isBlocked: true, isFinished: true, currentActivity: 'bloklangan' }
    }));
  };

  const unblockUser = (username: string) => {
    if (!currentUser || currentUser.role !== 'admin') return;
    performLocalUsersUpdate(prev => ({
      ...prev,
      [username]: { ...prev[username], isBlocked: false, isFinished: false, currentActivity: 'kutmoqda' }
    }));
  };

  const addUser = (username: string, password: string) => {
    if (!currentUser || currentUser.role !== 'admin') return { success: false, error: "Ruxsat yo'q" };
    if (usersDb[username]) return { success: false, error: "Bu foydalanuvchi allaqachon mavjud!" };
    if (username === 'admin') return { success: false, error: "Bu nom taqiqlangan!" };

    performLocalUsersUpdate(prev => ({
      ...prev,
      [username]: {
        username,
        password,
        role: 'user',
        score: 0,
        quizScore: 0,
        quizAnswers: {},
        labsSolved: { sql: false, xss: false, crypto: false, cmdi: false, lfi: false, idor: false },
        labFlags: { sql: [], xss: [], crypto: [], cmdi: [], lfi: [], idor: [] },
        labStartTimes: { sql: null, xss: null, crypto: null, cmdi: null, lfi: null, idor: null },
        labFinishTimes: { sql: null, xss: null, crypto: null, cmdi: null, lfi: null, idor: null },
        attempts: { sql: 0, xss: 0, crypto: 0, cmdi: 0, lfi: 0, idor: 0 },
        flagTimes: { sql: {}, xss: {}, crypto: {}, cmdi: {}, lfi: {}, idor: {} },
        startTime: null,
        isFinished: false,
        isSurrendered: false,
        isBlocked: false,
        currentActivity: 'kutmoqda',
      }
    }));
    logActivity(username, 'created', { by: currentUser.username });
    return { success: true };
  };

  const deleteUser = (username: string) => {
    if (!currentUser || currentUser.role !== 'admin') return { success: false, error: "Ruxsat yo'q" };
    if (!usersDb[username]) return { success: false, error: "Foydalanuvchi topilmadi" };
    if (username === 'admin') return { success: false, error: "Admin o'chirib bo'lmaydi!" };

    performLocalUsersUpdate(prev => {
      const next = { ...prev };
      delete next[username];
      return next;
    });
    return { success: true };
  };

  const updateQuizProgress = (questionIndex: number, isCorrect: boolean) => {
    if (!currentUsername) return;
    const user = usersDb[currentUsername];
    if (!user || user.isFinished || user.role === 'admin') return;
    if (user.quizAnswers[questionIndex] !== undefined) return;

    logActivity(currentUsername, isCorrect ? 'quiz_correct' : 'quiz_wrong', { q: questionIndex + 1 });

    performLocalUsersUpdate((prev) => {
      const u = prev[currentUsername];
      if (!u) return prev;
      if (u.quizAnswers[questionIndex] !== undefined) return prev;
      const increment = isCorrect ? Math.round(MAX_SCORE * 0.30 / 40 * 10) / 10 : 0;
      const score = Math.min(MAX_SCORE, u.score + increment);
      const quizScore = u.quizScore + (isCorrect ? 5 : 0);
      return {
        ...prev,
        [currentUsername]: {
          ...u,
          score,
          quizScore,
          quizAnswers: { ...u.quizAnswers, [questionIndex]: isCorrect },
          currentActivity: `Quiz savol ${questionIndex + 1}`,
          lastActive: Date.now(),
        },
      };
    });
  };

  const startLabAttempt = (labId: 'sql' | 'xss' | 'crypto' | 'cmdi' | 'lfi' | 'idor') => {
    if (!currentUsername) return;
    const u = usersDb[currentUsername];
    if (!u || u.isFinished || u.role === 'admin') return;
    performLocalUsersUpdate((prev) => {
      const cur = prev[currentUsername];
      if (!cur) return prev;
      const curStartTimes = cur.labStartTimes || { sql: null, xss: null, crypto: null, cmdi: null, lfi: null, idor: null };
      const startTime = curStartTimes[labId] || Date.now();
      return {
        ...prev,
        [currentUsername]: {
          ...cur,
          labStartTimes: { ...curStartTimes, [labId]: startTime },
          lastActive: Date.now(),
        },
      };
    });
  };

  const VALID_FLAGS: Record<string, string[]> = {
    sql: ['FLAG{sql_1nj3ction_l0g1n_byp4ss_2026}', 'FLAG{un10n_b4s3d_sqli_2026}', 'FLAG{hidden_t4bl3_dump_2026}'],
    xss: ['FLAG{xss_st0r3d_c00kie_st34l_2026}', 'FLAG{xss_refl3ct3d_byp4ss_2026}'],
    crypto: ['FLAG{base64_decoded_2026}', 'FLAG{hex_decode_2026}', 'FLAG{rot13_decoded_2026}', 'FLAG{caesar_decoded_2026}'],
    cmdi: ['FLAG{cmd1_1nj3ct10n_mast3r}', 'FLAG{bl1nd_cmd_1s_d4ng3r0us}'],
    lfi: ['FLAG{lfi_b4s1c_p4th_tr4v3rs4l}', 'FLAG{lfi2rce_1s_p0w3rful}', 'FLAG{bl1nd_lfi_1s_tr1cky}'],
    idor: ['FLAG{1d0r_pr0f1l_4cc3ss}', 'FLAG{1d0r_f1l3_d0wnl04d}', 'FLAG{1d0r_d4t4_br34ch}'],
  };

  const submitLabFlag = (labId: 'sql' | 'xss' | 'crypto' | 'cmdi' | 'lfi' | 'idor', flag: string, pts: number) => {
    if (!currentUsername) return { success: false, alreadyFound: false, newTotal: 0 };
    const user = usersDb[currentUsername];
    if (!user || user.isFinished || user.role === 'admin') return { success: false, alreadyFound: false, newTotal: 0 };

    const validFlags = VALID_FLAGS[labId] || [];
    if (!validFlags.includes(flag)) {
      return { success: false, alreadyFound: false, newTotal: user.score };
    }

    let result: { success: boolean; alreadyFound: boolean; newTotal: number } = { success: false, alreadyFound: false, newTotal: user.score };
    const now = Date.now();

    performLocalUsersUpdate((prev) => {
      const u = prev[currentUsername];
      if (!u) return prev;
      if (u.labFlags[labId].includes(flag)) {
        result = { success: false, alreadyFound: true, newTotal: u.score };
        return prev;
      }
      const newFlags = [...u.labFlags[labId], flag];
      const flagsCount = newFlags.length;
      const maxFlags = labId === 'sql' ? 3 : labId === 'xss' ? 2 : labId === 'crypto' ? 4 : labId === 'cmdi' ? 2 : labId === 'lfi' ? 3 : 3;
      let bonus = 0;
      const isNowSolved = flagsCount === maxFlags && !u.labsSolved[labId];
      const curStartTimes = u.labStartTimes || { sql: null, xss: null, crypto: null, cmdi: null, lfi: null, idor: null };
      const curFinishTimes = u.labFinishTimes || { sql: null, xss: null, crypto: null, cmdi: null, lfi: null, idor: null };
      const curFlagTimes = u.flagTimes || { sql: {}, xss: {}, crypto: {}, cmdi: {}, lfi: {}, idor: {} };
      if (isNowSolved) {
        bonus = LAB_BONUS;
        logActivity(currentUsername, 'lab_completed', { lab: labId, durationMs: now - (curStartTimes[labId] || now) });
      }
      const totalScore = Math.min(MAX_SCORE, u.score + pts + bonus);
      logActivity(currentUsername, 'flag_found', { lab: labId, flag, pts, t: now - (curStartTimes[labId] || now) });
      result = { success: true, alreadyFound: false, newTotal: totalScore };
      return {
        ...prev,
        [currentUsername]: {
          ...u,
          score: totalScore,
          labFlags: { ...u.labFlags, [labId]: newFlags },
          labsSolved: { ...u.labsSolved, [labId]: flagsCount === maxFlags },
          labFinishTimes: isNowSolved
            ? { ...curFinishTimes, [labId]: now }
            : curFinishTimes,
          flagTimes: { ...curFlagTimes, [labId]: { ...(curFlagTimes[labId] || {}), [flag]: now } },
          currentActivity: `${labId.toUpperCase()} lab: ${flagsCount}/${maxFlags} bayroq`,
          lastActive: Date.now(),
        },
      };
    });

    return result;
  };

  const markLabSolved = (labId: 'sql' | 'xss' | 'crypto' | 'cmdi' | 'lfi' | 'idor') => {
    if (!currentUsername) return;
    performLocalUsersUpdate((prev) => ({
      ...prev,
      [currentUsername]: {
        ...prev[currentUsername],
        labsSolved: { ...prev[currentUsername].labsSolved, [labId]: true },
      },
    }));
  };

  const setCurrentActivity = (activity: string) => {
    if (!currentUsername) return;
    performLocalUsersUpdate((prev) => {
      const u = prev[currentUsername];
      if (!u) return prev;
      if (u.currentActivity === activity) return prev;
      return {
        ...prev,
        [currentUsername]: { ...u, currentActivity: activity, lastActive: Date.now() },
      };
    });
  };

  const generateUsers = (count: number) => {
    if (!currentUser || currentUser.role !== 'admin') return { success: false, error: "Ruxsat yo'q" };

    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    const newUsers: Record<string, UserData> = {};

    for (let i = 0; i < count; i++) {
      const randomId = Math.floor(1000 + Math.random() * 9000);
      const username = `Student-${randomId}`;
      let password = '';
      for (let j = 0; j < 8; j++) {
        password += chars.charAt(Math.floor(Math.random() * chars.length));
      }

      if (!usersDb[username] && !newUsers[username]) {
        newUsers[username] = {
          username,
          password,
          role: 'user',
          score: 0,
          quizScore: 0,
          quizAnswers: {},
          labsSolved: { sql: false, xss: false, crypto: false, cmdi: false, lfi: false, idor: false },
          labFlags: { sql: [], xss: [], crypto: [], cmdi: [], lfi: [], idor: [] },
          startTime: null,
          currentActivity: 'kutmoqda',
          labStartTimes: { sql: null, xss: null, crypto: null, cmdi: null, lfi: null, idor: null },
          labFinishTimes: { sql: null, xss: null, crypto: null, cmdi: null, lfi: null, idor: null },
          attempts: { sql: 0, xss: 0, crypto: 0, cmdi: 0, lfi: 0, idor: 0 },
          flagTimes: { sql: {}, xss: {}, crypto: {}, cmdi: {}, lfi: {}, idor: {} },
        };
      }
    }

    performLocalUsersUpdate(prev => ({ ...prev, ...newUsers }));
    return { success: true, count: Object.keys(newUsers).length };
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        usersDb,
        timeLeft,
        hackathonConfig,
        isLoaded,
        login,
        logout,
        updateQuizProgress,
        submitLabFlag,
        markLabSolved,
        startLabAttempt,
        setCurrentActivity,
        finishHackathon,
        surrenderHackathon,
        startHackathon,
        stopHackathon,
        blockUser,
        unblockUser,
        addUser,
        deleteUser,
        generateUsers
      }}
    >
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
