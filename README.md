# HackArena - Kiberxavfsizlik Musobaqasi Platformasi

Bu loyiha **Next.js** asosida qurilgan CTF (Capture The Flag) va Kiberxavfsizlik xakatoni platformasidir. Platforma o'z ichiga ham nazariy savollarni (Quiz), ham amaliy laboratoriyalarni (Docker asosida) qamrab oladi.

## 🛠 Backend Qanday Ishlaydi?

Bu loyihada alohida "Backend" serveri yo'q. U **Next.js API Routes** (Serverless backend) arxitekturasida ishlaydi. 
Ya'ni, barcha ma'lumotlar bazasi so'rovlari va API mantiq `src/app/api/...` papkasida yozilgan.

### Ma'lumotlar Bazasi (Database)
Oson ishga tushishi va qo'shimcha dasturlar (PostgreSQL/MongoDB) talab qilmasligi uchun **JSON fayl asosidagi baza** qilingan.
- Barcha foydalanuvchilar, ularning ballari, holati va h.k. `database.json` faylida saqlanadi.
- `setup-db.js` fayli tizim ishga tushishidan oldin ishtirokchilar (student1 - student10) va admin acccountlarni `database.json` ichiga yaratib beradi.

## 🐳 Docker Laboratoriyalar Qanday Ishlaydi?

Amaliy vazifalar haqiqiy xakerlik muhitini simulyatsiya qiladi. Buning uchun tizim har bir foydalanuvchiga alohida **Docker konteyner** yaratib beradi.
Bu mantiq `src/app/api/docker/route.ts` faylida yozilgan bo'lib, u foydalanuvchi "Boshlash" tugmasini bosganda kompyuteringizdagi Docker xizmatiga ulanib, orqa fonda konteynerlarni ishga tushiradi.

Platformada 3 ta lab bor:
1. **Lab-1 (SSH)**: Ubuntu server (Port: 22000+) - SSH orqali ulanish va fayl qidirish.
2. **Lab-2 (DVWA)**: Web Server (Port: 8080+) - SQL Injection zaifligi bor sayt.
3. **Lab-3 (PrivEsc)**: Ubuntu server (Port: 22030+) - Sudo xatoliklari yordamida Root huquqini olish.

## 🚀 Tizimni Ishga Tushirish (O'rnatish)

Tizimni ishga tushirish uchun sizda **Node.js** va **Docker Desktop** o'rnatilgan va ishlayotgan bo'lishi shart!

### 1-usul: Avtomatik (Eng oson)
Loyihada tayyor `start.bat` fayli mavjud. Ustiga ikki marta bossangiz o'zi hamma narsani bajaradi:
1. Docker ishlayotganini tekshiradi (yo'q bo'lsa ochadi).
2. `database.json` ni yaratadi (`setup-db.js` orqali).
3. Barcha Docker image'larni quradi (Lab-1, Lab-3) va DVWA ni yuklab oladi.
4. Next.js (Web Server) ni ishga tushiradi.

### 2-usul: Qo'lda (Manually)

Agar `start.bat` ishlamasa yoki o'zingiz qo'lda qolmoqchi bo'lsangiz:

**1. Ma'lumotlar bazasini yaratish:**
\`\`\`bash
node setup-db.js
\`\`\`

**2. Kerakli modullarni o'rnatish:**
\`\`\`bash
npm install
\`\`\`

**3. Docker Image'larni qurish:**
(Diqqat: kompyuteringizda Docker Desktop yoniq bo'lishi kerak!)
\`\`\`bash
docker build -t hackarena-lab1 ./docker/lab1
docker pull vulnerables/web-dvwa
docker build -t hackarena-lab2 ./docker/lab2
docker build -t hackarena-lab3 ./docker/lab3
\`\`\`

**4. Dasturni ishga tushirish:**
\`\`\`bash
npm run dev
\`\`\`

Brauzerda `http://localhost:3000` ni oching.

**Admin akkaunt:** `admin1` / `cyberadmin2026`
**Talaba akkaunt:** `student1` / `student123`
