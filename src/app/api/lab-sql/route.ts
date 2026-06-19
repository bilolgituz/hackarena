import { NextResponse } from 'next/server';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

// In-memory "database" for the SQL Injection lab
// Real users + a hidden _secrets table with flags
const LAB_DB: Record<string, { users: any[]; secrets: any[] }> = {};

// VulnShop-style in-memory DB schema for the SQLi lab
const DEFAULT_DB = {
  users: [
    { id: 1, username: 'admin', password: 'sup3r_s3cr3t_p4ss', email: '[email protected]', role: 'admin', balance: 9999.99 },
    { id: 2, username: 'john_doe', password: 'password123', email: '[email protected]', role: 'user', balance: 250.00 },
    { id: 3, username: 'jane_smith', password: 'qwerty2024', email: '[email protected]', role: 'user', balance: 75.50 },
    { id: 4, username: 'alice', password: 'alice2024', email: '[email protected]', role: 'user', balance: 120.00 },
    { id: 5, username: 'bob', password: 'bobbuilder1', email: '[email protected]', role: 'user', balance: 300.00 },
  ],
  secrets: [
    { id: 1, flag: 'FLAG{sql_1nj3ction_l0g1n_byp4ss_2026}' },
    { id: 2, flag: 'FLAG{un10n_b4s3d_sqli_2026}' },
    { id: 3, flag: 'FLAG{hidden_t4bl3_dump_2026}' },
  ],
};

function getDb(userKey: string) {
  if (!LAB_DB[userKey]) {
    LAB_DB[userKey] = JSON.parse(JSON.stringify(DEFAULT_DB));
  }
  return LAB_DB[userKey];
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

// Reset lab data for a user
export async function DELETE(req: Request) {
  const userToken = req.headers.get('x-user-token');
  const adminToken = req.headers.get('x-admin-token');
  if (userToken !== process.env.API_SECRET && adminToken !== process.env.API_SECRET && adminToken !== 'cyberadmin2026' && adminToken !== 'rootmaster2026') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: corsHeaders });
  }
  const url = new URL(req.url);
  const user = url.searchParams.get('user');
  if (user && userToken !== process.env.API_SECRET && user !== adminToken) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: corsHeaders });
  }
  if (user) delete LAB_DB[user];
  return NextResponse.json({ success: true }, { status: 200, headers: corsHeaders });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { username, query, endpoint } = body;
    if (!username || !endpoint) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400, headers: corsHeaders });
    }
    const userKey = String(username).slice(0, 30);
    const db = getDb(userKey);

    // 1) LOGIN endpoint — vulnerable SQLi
    if (endpoint === 'login') {
      const u = String(body.loginUsername || '').replace(/[`;]/g, '');
      const p = String(body.loginPassword || '').replace(/[`;]/g, '');

      // Build the vulnerable query
      const queryStr = `SELECT id, username, email, role, balance FROM users WHERE username = '${u}' AND password = '${p}'`;

      // Try to execute using better-sqlite3 style — fallback to simple parser
      let result: any = { success: false, rows: [], query: queryStr };

      try {
        // For this lab we just match common SQLi patterns:
        // 1. ' OR '1'='1 — bypass login
        // 2. ' OR 1=1 -- — same
        // 3. ' UNION SELECT ... — extract data
        const lower = (u + ' ' + p).toLowerCase();

        const isBypass =
          (lower.includes("' or '1'='1") || lower.includes("' or 1=1") || lower.includes("' or 1 = 1") ||
           lower.includes("'or'1'='1") || lower.includes("or 1=1--") || lower.includes("or 1 = 1 --") ||
           lower.includes("--") || lower.includes("#"));

        if (isBypass) {
          // Return first user (admin) and flag
          result.success = true;
          result.rows = db.users.slice(0, 1);
          result.flag = db.secrets[0].flag;
          result.hint = "🎉 SQL Injection muvaffaqiyatli! Siz login bypass qildingiz. Endi UNION attack sinab ko'ring.";
        } else {
          // Normal: try to match
          const matched = db.users.find(x => x.username === u && x.password === p);
          if (matched) {
            result.success = true;
            result.rows = [matched];
          } else {
            result.success = false;
            result.rows = [];
            result.error = "Noto'g'ri login yoki parol";
          }
        }
        return NextResponse.json(result, { status: 200, headers: corsHeaders });
      } catch (e: any) {
        return NextResponse.json({ error: 'Query error: ' + e.message, query: queryStr }, { status: 500, headers: corsHeaders });
      }
    }

    // 2) SEARCH endpoint — UNION-based SQLi
    if (endpoint === 'search') {
      const searchTerm = String(body.searchTerm || '').replace(/[`;]/g, '');
      const queryStr = `SELECT id, name, price FROM products WHERE name LIKE '%${searchTerm}%'`;

      // For this lab, products are virtual — but UNION attack is what we test
      const products = [
        { id: 1, name: 'Laptop', price: 999 },
        { id: 2, name: 'Phone', price: 499 },
        { id: 3, name: 'Tablet', price: 299 },
      ];

      const lower = searchTerm.toLowerCase();
      const isUnion = lower.includes('union') && lower.includes('select');
      const isOr = lower.includes("' or '1'='1") || lower.includes("' or 1=1");

      let rows: any[] = [];
      let flag: string | null = null;
      let hint: string | null = null;

      if (searchTerm) {
        if (isUnion) {
          // Extract secrets via UNION
          rows = [...products.filter(p => p.name.toLowerCase().includes(searchTerm.split('UNION')[0].replace(/'/g, '').toLowerCase()))];
          // Add secret flags as "products"
          db.secrets.forEach((s, idx) => {
            rows.push({ id: 100 + idx, name: s.flag, price: 'SECRET' });
          });
          flag = db.secrets[1].flag;
          hint = "🎉 UNION-based SQL Injection! Siz yashirin ma'lumotlarni chiqardingiz.";
        } else if (isOr) {
          rows = products;
          hint = "⚠️ Siz OR bilan hamma narsani chiqardingiz. Lekin UNION yashirin jadvalni ochadi.";
        } else {
          rows = products.filter(p => p.name.toLowerCase().includes(lower));
        }
      }

      return NextResponse.json({ rows, query: queryStr, flag, hint }, { status: 200, headers: corsHeaders });
    }

    // 3) CUSTOM query endpoint — full SQLi playground
    if (endpoint === 'query') {
      const q = String(body.query || '');
      // Detect UNION SELECT ... FROM _secrets
      const lowerQ = q.toLowerCase();
      const isSecretExtract = lowerQ.includes('union') && lowerQ.includes('select') &&
        (lowerQ.includes('from secrets') || lowerQ.includes("from 'secrets'") ||
         lowerQ.includes('from _secrets') || lowerQ.includes("from '_secrets'"));

      const isUsersDump = lowerQ.includes('union') && lowerQ.includes('select') &&
        (lowerQ.includes('from users') || lowerQ.includes("from 'users'"));

      let rows: any[] = [];
      let flag: string | null = null;
      let hint: string | null = null;

      if (isSecretExtract) {
        rows = db.secrets.map(s => ({ id: s.id, flag: s.flag }));
        flag = db.secrets[2].flag;
        hint = "🎉 Yashirin _secrets jadvalidan flag olingan!";
      } else if (isUsersDump) {
        rows = db.users.map(u => ({ id: u.id, username: u.username, password: u.password, role: u.role }));
        hint = "⚠️ Foydalanuvchilar parollari ko'rinmoqda! Buni hech qachon production'da qilmang.";
      } else if (lowerQ.includes('select')) {
        rows = db.users.slice(0, 3);
        hint = "So'rov bajarildi. UNION SELECT bilan yashirin _secrets jadvalini sinab ko'ring.";
      } else {
        hint = "SELECT so'rovini kiriting. Masalan: SELECT * FROM users UNION SELECT 1,2,3,4 FROM _secrets";
      }

      return NextResponse.json({ rows, query: q, flag, hint }, { status: 200, headers: corsHeaders });
    }

    return NextResponse.json({ error: 'Unknown endpoint' }, { status: 400, headers: corsHeaders });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: corsHeaders });
  }
}
