"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAppContext, getLevel } from "@/context/AppContext";
import { Header } from "@/components/Header";
import { Clock, CheckCircle2, XCircle, Zap, Target, Trophy, ArrowRight, Timer } from "lucide-react";

const QUIZ_QUESTIONS = [
    {
        q: "SQL Injection hujumchiga nima qilishga imkon beradi?",
        opts: ["OS buyruqlarini bajarish", "Ma'lumotlar bazasi so'rovlarini manipulyatsiya qilish", "Brauzer cookie-fayllarini o'g'irlash", "Tarmoq paketlarini ushlash"],
        ans: 1,
        cat: "SQL"
    },
    {
        q: "Qaysi HTTP status kodi 'Forbidden' (Taqiqlangan) degan ma'noni anglatadi?",
        opts: ["401", "403", "404", "500"],
        ans: 1,
        cat: "Web"
    },
    {
        q: "Tarmoq portlarini skanerlash uchun asosan qaysi vositadan foydalaniladi?",
        opts: ["Wireshark", "Metasploit", "Nmap", "Burp Suite"],
        ans: 2,
        cat: "Network"
    },
    {
        q: "XSS nimani anglatadi?",
        opts: ["Cross-Site Scripting", "Cross-Server Security", "Extended Style Sheets", "Cross-System Exploit"],
        ans: 0,
        cat: "XSS"
    },
    {
        q: "OWASP Top 10 ro'yxatidagi qaysi toifa SQL Injection-ni o'z ichiga oladi?",
        opts: ["Broken Authentication", "Security Misconfiguration", "Injection", "Sensitive Data Exposure"],
        ans: 2,
        cat: "Web"
    },
    {
        q: "Firewall (xavfsizlik devori) nima vazifani bajaradi?",
        opts: ["Viruslarni tozalaydi", "Tarmoq trafigini nazorat qilib, ruxsatsiz ulanishlarni bloklaydi", "Parollarni saqlaydi", "Fayllarni shifrlaydi"],
        ans: 1,
        cat: "Network"
    },
    {
        q: "Brute Force hujumi qanday ishlaydi?",
        opts: ["Serverni ortiqcha trafik bilan bosadi", "Barcha mumkin bo'lgan parol kombinatsiyalarini ketma-ket sinab ko'radi", "Tarmoq kabelini uzadi", "Foydalanuvchini soxta sahifaga yo'naltiradi"],
        ans: 1,
        cat: "Kripto"
    },
    {
        q: "SSH odatda qaysi portda ishlaydi?",
        opts: ["21", "22", "23", "25"],
        ans: 1,
        cat: "Network"
    },
    {
        q: "Penetratsion testning BIRINCHI bosqichi nima?",
        opts: ["Ekspluatatsiya", "Hisobot berish", "Razvedka (Reconnaissance)", "Post-ekspluatatsiya"],
        ans: 2,
        cat: "Metodologiya"
    },
    {
        q: "Trojan (Troyan oti) virusining xususiyati nima?",
        opts: ["O'zini-o'zi ko'paytiradi", "Foydali dastur sifatida ko'rinib, ichida zararli kod yashiradi", "Faqat tarmoq orqali tarqaladi", "Faqat Linux tizimlarini zararlaydi"],
        ans: 1,
        cat: "Malware"
    },
    {
        q: "Malware turlaridan qaysi biri o'zini-o'zi ko'paytirish xususiyatiga ega?",
        opts: ["Trojan", "Worm (Qurt)", "Spyware", "Adware"],
        ans: 1,
        cat: "Malware"
    },
    {
        q: "Phishing hujumi qanday amalga oshiriladi?",
        opts: ["Parollarni parchalash orqali", "Tarmoq trafigini ushlash orqali", "Soxta xabarlar orqali foydalanuvchini aldash", "Serverni DDOS qilish orqali"],
        ans: 2,
        cat: "Social Eng"
    },
    {
        q: "Linux tizimida 'sudo' buyrug'i nima uchun ishlatiladi?",
        opts: ["Fayllarni o'chirish uchun", "Boshqa foydalanuvchi (odatda root) huquqlari bilan buyruqni bajarish uchun", "Tarmoqqa ulanish uchun", "Kompyuterni o'chirish uchun"],
        ans: 1,
        cat: "Linux"
    },
    {
        q: "Wireshark dasturi nima maqsadda ishlatiladi?",
        opts: ["Veb-saytlarni yaratish", "Tarmoq paketlarini ushlash va tahlil qilish", "Viruslarni yo'q qilish", "Parollarni buzish"],
        ans: 1,
        cat: "Network"
    },
    {
        q: "VPN qanday himoya qatlamini taqdim etadi?",
        opts: ["Faqat IP ni yashiradi", "Ma'lumotlar trafigini to'liq shifrlaydi", "Antivirus funksiyasini bajaradi", "Parollarni saqlaydi"],
        ans: 1,
        cat: "Network"
    },
    {
        q: "DDoS hujumining maqsadi nima?",
        opts: ["Ma'lumotlarni o'g'irlash", "Parollarni buzish", "Server xizmatlarini to'xtatish", "Admin huquqini olish"],
        ans: 2,
        cat: "Network"
    },
    {
        q: "SQL Injection-da ' OR '1'='1 ifodasi nima qiladi?",
        opts: ["Ma'lumotlar bazasini o'chiradi", "So'rov shartini har doim TRUE qilib, barcha yozuvlarni qaytaradi", "Serverni qayta ishga tushiradi", "Parolni o'zgartiradi"],
        ans: 1,
        cat: "SQL"
    },
    {
        q: "Port Forwarding (port yo'naltirish) nima uchun ishlatiladi?",
        opts: ["Viruslarni tarqatish uchun", "Tashqi tarmoqdan ichki tarmoqdagi xizmatga murojaat qilish uchun", "Parollarni saqlash uchun", "Kompyuterni tezlashtirish uchun"],
        ans: 1,
        cat: "Network"
    },
    {
        q: "Qaysi port HTTPS protokoli uchun standart hisoblanadi?",
        opts: ["80", "443", "21", "25"],
        ans: 1,
        cat: "Network"
    },
    {
        q: "Social Engineering (Ijtimoiy muhandislik) nimaga asoslangan?",
        opts: ["Dasturiy xatoliklarga", "Tarmoq zaifliklariga", "Inson psixologiyasi va ishonchiga", "Kriptografik xatolarga"],
        ans: 2,
        cat: "Social Eng"
    },
    {
        q: "Base64 kodlash nima uchun ishlatiladi?",
        opts: ["Ma'lumotlarni shifrlash", "Ikkilik ma'lumotni matnga aylantirish", "Parollarni yashirish", "Tarmoqni tezlashtirish"],
        ans: 1,
        cat: "Kripto"
    },
    {
        q: "SQL so'rovida UNION operatori nima qiladi?",
        opts: ["Faqat birinchi natijani qaytaradi", "Ikki yoki undan ortiq SELECT natijalarini birlashtiradi", "Ma'lumotni o'chiradi", "Jadval yaratadi"],
        ans: 1,
        cat: "SQL"
    },
    {
        q: "Stored XSS va Reflected XSS o'rtasidagi farq nima?",
        opts: ["Reflected XSS serverda saqlanadi", "Stored XSS serverda saqlanadi va har bir tashrifda bajariladi", "Ikkalasi bir xil", "Stored XSS faqat cookie o'g'irlaydi"],
        ans: 1,
        cat: "XSS"
    },
    {
        q: "ROT13 shifrida 'A' harfi qaysi harfga aylanadi?",
        opts: ["M", "N", "O", "P"],
        ans: 1,
        cat: "Kripto"
    },
    {
        q: "Man-In-The-Middle (MITM) hujumi nima?",
        opts: ["Server buzilishi", "Tarmoq orasida turib, trafikni o'qish yoki o'zgartirish", "Parol buzish", "Virus tarqatish"],
        ans: 1,
        cat: "Network"
    },
    {
        q: "Caesar Cipher qanday ishlaydi?",
        opts: ["Teskari matn yozish", "Har bir harfni ma'lum songa surish", "Matnni ikkilikka aylantirish", "Matnni rasmga aylantirish"],
        ans: 1,
        cat: "Kripto"
    },
    {
        q: "Hashing (xeshlash) va Encryption (shifrlash) o'rtasidagi asosiy farq?",
        opts: ["Ikkalasi bir xil", "Hashing bir tomonlama, Encryption ikki tomonlama", "Hashing ikki tomonlama", "Encryption tezroq"],
        ans: 1,
        cat: "Kripto"
    },
    {
        q: "CSRF (Cross-Site Request Forgery) hujumi nima qiladi?",
        opts: ["Cookie o'g'irlaydi", "Foydalanuvchi nomidan ruxsatsiz so'rov yuboradi", "Server buziladi", "Parol buziladi"],
        ans: 1,
        cat: "Web"
    },
    {
        q: "Two-Factor Authentication (2FA) nima uchun kerak?",
        opts: ["Tezroq kirish uchun", "Qo'shimcha xavfsizlik qatlami qo'shish uchun", "Parolni eslab qolish uchun", "Tarmoqni tezlashtirish uchun"],
        ans: 1,
        cat: "Web"
    },
    {
        q: "DNS Spoofing hujumi nima?",
        opts: ["DNS serverini buzish", "DNS javoblarini soxtalashtirib, foydalanuvchini boshqa saytga yo'naltirish", "Parol o'g'irlash", "Tarmoqni o'chirish"],
        ans: 1,
        cat: "Network"
    },
    {
        q: "Command Injection hujumida hujumchi nima qiladi?",
        opts: ["Fayllarni o'chiradi", "Server buyruqlarini bajargan holda maxsus komandalar kiritadi", "Tarmoqni to'xtatadi", "Parollarni shifrlaydi"],
        ans: 1,
        cat: "Injection"
    },
    {
        q: "LFI (Local File Inclusion) zaifligi nima imkon beradi?",
        opts: ["Tashqi saytlarni ochish", "Serverdagi ichki fayllarni o'qish yoki yuklab olish", "Ma'lumotlarni shifrlash", "Tarmoqni skanerlash"],
        ans: 1,
        cat: "Web"
    },
    {
        q: "IDOR (Insecure Direct Object Reference) zaifligi qanday ishlaydi?",
        opts: ["Parolni buzadi", "URL yoki parametrdagi obyekt identifikatorini o'zgartirib, boshqa foydalanuvchi ma'lumotlariga kirish", "Serverni qayta ishga tushiradi", "Cookie'larni o'g'irlaydi"],
        ans: 1,
        cat: "Web"
    },
    {
        q: "Session Hijacking nima?",
        opts: ["Yangi hisob yaratish", "Foydalanuvchi sessiya identifikatorini o'g'irlab, uning o'rniga kirish", "Parolni o'zgartirish", "Hisobni o'chirish"],
        ans: 1,
        cat: "Web"
    },
    {
        q: "Buffer Overflow hujumida nima sodir bo'ladi?",
        opts: ["Server tezligi pasayadi", "Katta ma'lumot hajmi yozuv xotirasiga tushib, xavfsizlik zaifligi paydo bo'ladi", "Tarmoq uziladi", "Fayllar shifrlanadi"],
        ans: 1,
        cat: "System"
    },
    {
        q: "Race Condition zaifligi nima?",
        opts: ["Tarmoq tezligini oshirish", "Bir vaqtda ikki yoki undan ortiq jarayon birgalikda ishlaganda xatolik paydo bo'lishi", "Parolni buzish", "Serverni to'xtatish"],
        ans: 1,
        cat: "System"
    },
    {
        q: "Insecure Deserialization nima?",
        opts: ["Ma'lumotlarni shifrlash", "Serializatsiya qilingan obyektlarni xavfsiz tekshirmasdan qayta ishlash", "Ma'lumotlarni saqlash", "Tarmoqni skanerlash"],
        ans: 1,
        cat: "Web"
    },
    {
        q: "XML External Entity (XXE) hujumi nima?",
        opts: ["XML fayllarni yaratish", "XML hujjatida tashqi obyektlarni aniqlab, server resurslariga kirish", "XML ni shifrlash", "XML ni o'qish"],
        ans: 1,
        cat: "Web"
    },
    {
        q: "Server-Side Request Forgery (SSRF) zaifligi nima?",
        opts: ["Server so'rovlarini to'xtatish", "Serverni ichki tarmoqqa yoki boshqa xizmatlarga ruxsatsiz so'rov yuborishga majbur qilish", "Serverni qayta ishga tushirish", "Serverni yangilash"],
        ans: 1,
        cat: "Web"
    },
    {
        q: "Broken Access Control nima?",
        opts: ["Tarmoqni bloklash", "Foydalanuvchilarga ruxsatsiz resurslarga kirish imkonini beruvchi zaiflik", "Parolni saqlash", "Serverni to'xtatish"],
        ans: 1,
        cat: "Web"
    },
];

const QUIZ_TOTAL_PTS = 300;
const ptsPerCorrect = Math.round((QUIZ_TOTAL_PTS / QUIZ_QUESTIONS.length) * 10) / 10;

function seededShuffle(arr: any[], seed: string) {
  const shuffled = [...arr.map((item, idx) => ({ ...item, originalIndex: idx }))];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash |= 0;
  }
  for (let i = shuffled.length - 1; i > 0; i--) {
    hash = ((hash << 5) - hash) + i;
    hash |= 0;
    const j = Math.abs(hash) % (i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  // Also shuffle options within each question
  return shuffled.map(q => {
    const correctText = q.opts[q.ans];
    const optsWithIndex = q.opts.map((opt: string, i: number) => ({ opt, origIdx: i }));
    // Shuffle options using question hash
    let qHash = 0;
    for (let i = 0; i < q.q.length; i++) {
      qHash = ((qHash << 5) - qHash) + q.q.charCodeAt(i);
      qHash |= 0;
    }
    for (let i = optsWithIndex.length - 1; i > 0; i--) {
      qHash = ((qHash << 5) - qHash) + i;
      qHash |= 0;
      const j = Math.abs(qHash) % (i + 1);
      [optsWithIndex[i], optsWithIndex[j]] = [optsWithIndex[j], optsWithIndex[i]];
    }
    const newOpts = optsWithIndex.map((o: any) => o.opt);
    const newAns = newOpts.indexOf(correctText);
    return { ...q, opts: newOpts, ans: newAns };
  });
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function QuizPage() {
  const router = useRouter();
  const { currentUser, updateQuizProgress, hackathonConfig, isLoaded, setCurrentActivity } = useAppContext();

  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [animState, setAnimState] = useState<'correct' | 'wrong' | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [correctIdx, setCorrectIdx] = useState<number | null>(null);
  const [showNext, setShowNext] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const tickRef = useRef<NodeJS.Timeout | null>(null);

  const shuffledQuestions = useMemo(() => {
    if (!currentUser) return QUIZ_QUESTIONS.map((q, i) => ({ ...q, originalIndex: i }));
    return seededShuffle(QUIZ_QUESTIONS, currentUser.username);
  }, [currentUser?.username]);

  // Vaqt taymeri
  useEffect(() => {
    if (!isLoaded || !currentUser) return;
    if (currentUser.role !== 'admin' && hackathonConfig.status !== 'active') return;
    if (currentUser.isFinished) return;
    const totalAnswered = Object.keys(currentUser.quizAnswers).length;
    if (totalAnswered >= QUIZ_QUESTIONS.length) return;
    tickRef.current = setInterval(() => {
      setElapsed(prev => prev + 1);
    }, 1000);
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
  }, [isLoaded, currentUser, hackathonConfig.status]);

  useEffect(() => {
    if (!isLoaded) return;
    if (!currentUser || (currentUser.role !== 'admin' && hackathonConfig.status !== 'active')) {
      router.push("/");
      return;
    }
    // Birinchi marta: eng birinchi javobsiz savolga o'tish
    const answers = currentUser.quizAnswers;
    let firstUnanswered = 0;
    for (let i = 0; i < shuffledQuestions.length; i++) {
      if (answers[shuffledQuestions[i].originalIndex] === undefined) {
        firstUnanswered = i;
        break;
      }
      // Hammasi javoblangan
      if (i === shuffledQuestions.length - 1) {
        firstUnanswered = shuffledQuestions.length;
      }
    }
    setCurrentQIndex(firstUnanswered);
    setCurrentActivity('Quiz');
  }, [currentUser?.username, isLoaded]);

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="w-8 h-8 border-2 border-white/[0.1] border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (!currentUser || (currentUser.role !== 'admin' && hackathonConfig.status !== 'active')) {
    return null;
  }

  const answeredCount = Object.keys(currentUser.quizAnswers).length;
  const correctCount = Object.values(currentUser.quizAnswers).filter(Boolean).length;
  const wrongCount = answeredCount - correctCount;
  const isCompleted = answeredCount >= QUIZ_QUESTIONS.length || currentUser.isFinished;
  const earnedPts = Math.floor(correctCount * ptsPerCorrect);

  if (isCompleted) {
    const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
    return (
      <div className="max-w-4xl mx-auto p-3 md:p-8 w-full min-h-screen">
        <Header />
        <button
          onClick={() => router.push("/dashboard")}
          className="text-xs text-zinc-500 hover:text-white font-mono uppercase tracking-widest flex items-center gap-2 mt-2"
        >
          ← Boshqaruv paneliga
        </button>

        <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-6 md:p-10 text-center mt-4 shadow-2xl">
          <div className="inline-flex items-center gap-2 bg-white/[0.04] border border-white/[0.08] rounded-full px-3 py-1 text-[10px] font-mono uppercase tracking-widest text-zinc-400 mb-6">
            <Trophy size={11} /> Quiz yakunlandi
          </div>
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-white mb-2">
            {correctCount} / {QUIZ_QUESTIONS.length}
          </h2>
          <div className="text-zinc-500 text-xs font-mono uppercase tracking-widest mb-8">
            to'g'ri javob · {earnedPts} / {QUIZ_TOTAL_PTS} ball
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
            <div className="bg-black/40 border border-white/[0.06] rounded-xl p-4">
              <div className="text-2xl font-semibold text-white font-mono">{accuracy}%</div>
              <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-1">ANIQLIK</div>
            </div>
            <div className="bg-black/40 border border-white/[0.06] rounded-xl p-4">
              <div className="text-2xl font-semibold text-white font-mono flex items-center justify-center gap-1">
                <CheckCircle2 size={20} className="text-white" />{correctCount}
              </div>
              <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-1">TO'G'RI</div>
            </div>
            <div className="bg-black/40 border border-white/[0.06] rounded-xl p-4">
              <div className="text-2xl font-semibold text-white font-mono flex items-center justify-center gap-1">
                <XCircle size={20} className="text-zinc-500" />{wrongCount}
              </div>
              <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-1">XATO</div>
            </div>
            <div className="bg-black/40 border border-white/[0.06] rounded-xl p-4">
              <div className="text-2xl font-semibold text-white font-mono flex items-center justify-center gap-1">
                <Timer size={18} />{formatTime(elapsed)}
              </div>
              <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-1">VAQT</div>
            </div>
          </div>

          <div className="text-5xl md:text-6xl font-semibold mb-3 text-white font-mono">
            {currentUser.score} <span className="text-zinc-600 text-3xl">/ 1000</span>
          </div>
          <p className="mb-8 text-zinc-400 text-sm">
            Darajangiz: <span className="text-white font-medium">{getLevel(currentUser.score).name}</span>
          </p>

          <button
            onClick={() => router.push("/dashboard")}
            className="bg-orange text-black px-8 py-3 rounded-md text-xs font-mono uppercase tracking-widest font-medium hover:bg-orange-light"
          >
            Boshqaruv paneliga qaytish →
          </button>
        </div>
      </div>
    );
  }

  const q = shuffledQuestions[currentQIndex];
  if (!q) return null;

  const handleAnswer = (idx: number) => {
    if (animState !== null || currentUser.isFinished || showNext) return;
    const isCorrect = idx === q.ans;
    setSelectedIdx(idx);
    setAnimState(isCorrect ? 'correct' : 'wrong');
    setCorrectIdx(q.ans);
    setShowNext(true);
    updateQuizProgress(q.originalIndex, isCorrect);
  };

  const handleNext = () => {
    setAnimState(null);
    setSelectedIdx(null);
    setCorrectIdx(null);
    setShowNext(false);
    setCurrentQIndex(prev => prev + 1);
  };

  const categories = Array.from(new Set(QUIZ_QUESTIONS.map(qq => qq.cat)));
  const currentCat = q.cat;

  return (
    <div className="max-w-4xl mx-auto p-3 md:p-6 w-full min-h-screen">
      <Header />
      <div className="mt-4 flex items-center justify-between gap-3 flex-wrap">
        <button
          onClick={() => router.push("/dashboard")}
          className="text-xs text-zinc-500 hover:text-white font-mono uppercase tracking-widest flex items-center gap-2"
        >
          ← Boshqaruv paneliga
        </button>
        <div className="flex items-center gap-3 text-[10px] font-mono uppercase tracking-widest text-zinc-500">
          <span className="flex items-center gap-1">
            <Timer size={11} /> {formatTime(elapsed)}
          </span>
          <span className="text-zinc-700">·</span>
          <span className="flex items-center gap-1">
            <Target size={11} /> {ptsPerCorrect} ball/savol
          </span>
        </div>
      </div>

      <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-5 md:p-7 mt-4 shadow-2xl">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="bg-orange text-black px-2 py-0.5 text-[10px] sm:text-[11px] font-mono uppercase tracking-widest rounded font-medium">QUIZ</span>
            <span className="text-[10px] sm:text-[11px] font-mono text-zinc-500 uppercase tracking-widest">
              {currentCat} · {QUIZ_QUESTIONS.length} ta savol · {QUIZ_TOTAL_PTS} ball
            </span>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono">
            <span className="text-zinc-500">{answeredCount} / {QUIZ_QUESTIONS.length}</span>
            <span className="text-zinc-700">·</span>
            <span className="text-white">{correctCount} ✓</span>
            <span className="text-zinc-700">·</span>
            <span className="text-zinc-500">{wrongCount} ✗</span>
          </div>
        </div>

        <div className="mb-5">
          <div className="h-1 bg-white/[0.04] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-orange to-orange-light transition-all duration-500"
              style={{ width: `${(answeredCount / QUIZ_QUESTIONS.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-2">
          {shuffledQuestions.map((qq, i) => {
            const answered = currentUser.quizAnswers[qq.originalIndex] !== undefined;
            const correct = currentUser.quizAnswers[qq.originalIndex];
            const isCurrent = i === currentQIndex;
            return (
              <div
                key={i}
                className={`shrink-0 w-7 h-7 rounded-md flex items-center justify-center text-[10px] font-mono border transition-all ${
                  isCurrent
                    ? 'bg-orange text-black border-orange'
                    : answered
                    ? correct
                      ? 'bg-white/[0.08] border-white/[0.2] text-white'
                      : 'bg-black/40 border-white/[0.08] text-zinc-600'
                    : 'bg-black/40 border-white/[0.04] text-zinc-700'
                }`}
                title={answered ? (correct ? "To'g'ri" : 'Xato') : 'Javob berilmagan'}
              >
                {answered ? (correct ? '✓' : '✗') : i + 1}
              </div>
            );
          })}
        </div>

        <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-2">
          SAVOL {currentQIndex + 1} / {QUIZ_QUESTIONS.length}
        </div>
        <h2 className="text-lg md:text-xl font-medium text-white mb-5 leading-snug">
          {q.q}
        </h2>

        <div className="space-y-2.5">
          {q.opts.map((opt: string, i: number) => {
            let style = 'border-white/[0.08] hover:border-white/[0.2] bg-black/40 hover:bg-white/[0.02]';
            if (showNext) {
              if (i === correctIdx) style = 'border-white bg-white/[0.08]';
              else if (i === selectedIdx) style = 'border-white/[0.3] bg-white/[0.04] opacity-60';
            }
            return (
              <button
                key={i}
                onClick={() => handleAnswer(i)}
                disabled={animState !== null || currentUser.isFinished || showNext}
                className={`w-full text-left p-4 rounded-lg border transition-all disabled:cursor-not-allowed ${style}`}
              >
                <div className="flex items-center gap-3">
                  <span className={`w-7 h-7 rounded-md flex items-center justify-center text-[10px] font-mono shrink-0 transition-all ${
                    showNext && i === correctIdx ? 'bg-orange text-black' : 'bg-white/[0.04] border border-white/[0.1] text-zinc-500'
                  }`}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="text-sm text-zinc-200">{opt}</span>
                  {showNext && i === correctIdx && <CheckCircle2 size={16} className="ml-auto text-white shrink-0" />}
                </div>
              </button>
            );
          })}
        </div>

        {showNext && (
          <div className="mt-6 flex flex-col items-center gap-4">
            <div className={`inline-block px-4 py-2 rounded-md text-xs font-mono uppercase tracking-widest ${
              animState === 'correct' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
            }`}>
              {animState === 'correct' ? `✓ To'g'ri! +${ptsPerCorrect} ball` : '✗ Noto\'g\'ri'}
            </div>
            <button
              onClick={handleNext}
              className="bg-orange text-black px-6 py-2.5 rounded-md text-xs font-mono uppercase tracking-widest font-medium hover:bg-orange-light flex items-center gap-2"
            >
              Keyingi savol <ArrowRight size={12} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
