import { NextRequest, NextResponse } from "next/server";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const LAB_DB = {
  users: [
    { id: 1, username: "admin", password: "sup3r_s3cr3t_p4ss", email: "[email protected]", role: "admin", balance: 9999.99 },
    { id: 2, username: "john_doe", password: "password123", email: "[email protected]", role: "user", balance: 250.0 },
    { id: 3, username: "jane_smith", password: "qwerty2024", email: "[email protected]", role: "user", balance: 75.5 },
    { id: 4, username: "alice", password: "alice2024", email: "[email protected]", role: "user", balance: 120.0 },
    { id: 5, username: "bob", password: "bobbuilder1", email: "[email protected]", role: "user", balance: 300.0 },
  ],
  products: [
    { id: 1, name: "Laptop", price: 999 },
    { id: 2, name: "Phone", price: 499 },
    { id: 3, name: "Tablet", price: 299 },
  ],
  secrets: [
    { id: 1, flag: "FLAG{sql_1nj3ction_l0g1n_byp4ss_2026}" },
    { id: 2, flag: "FLAG{un10n_b4s3d_sqli_2026}" },
    { id: 3, flag: "FLAG{hidden_t4bl3_dump_2026}" },
  ],
};

function detectBypass(input: string): boolean {
  const lower = input.toLowerCase();
  return (
    lower.includes("' or '1'='1") ||
    lower.includes("' or 1=1") ||
    lower.includes("' or 1 = 1") ||
    lower.includes("'or'1'='1") ||
    lower.includes("or 1=1--") ||
    lower.includes("or 1 = 1 --") ||
    lower.includes("' --") ||
    lower.includes("' #") ||
    lower.includes("admin'--") ||
    lower.includes("admin' #")
  );
}

function detectUnion(input: string): boolean {
  const lower = input.toLowerCase();
  return lower.includes("union") && lower.includes("select");
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { username, endpoint, loginUsername, loginPassword, searchTerm, query } = body;

    if (!endpoint) {
      return NextResponse.json(
        { error: "Endpoint is required" },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    // --- LOGIN endpoint ---
    if (endpoint === "login") {
      const u = String(loginUsername || "");
      const p = String(loginPassword || "");
      const queryStr = `SELECT * FROM users WHERE username = '${u}' AND password = '${p}'`;

      if (detectBypass(u) || detectBypass(p)) {
        return NextResponse.json(
          {
            success: true,
            rows: [LAB_DB.users[0]],
            query: queryStr,
            flag: LAB_DB.secrets[0].flag,
            hint: "SQL Injection bypass successful! Try UNION-based attacks next.",
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      const matched = LAB_DB.users.find(
        (x) => x.username === u && x.password === p
      );
      if (matched) {
        return NextResponse.json(
          { success: true, rows: [matched], query: queryStr },
          { status: 200, headers: CORS_HEADERS }
        );
      }
      return NextResponse.json(
        { success: false, rows: [], query: queryStr, error: "Invalid credentials" },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    // --- SEARCH endpoint ---
    if (endpoint === "search") {
      const term = String(searchTerm || "");
      const queryStr = `SELECT id, name, price FROM products WHERE name LIKE '%${term}%'`;
      const lower = term.toLowerCase();

      if (detectUnion(term)) {
        const rows = [
          ...LAB_DB.products,
          ...LAB_DB.secrets.map((s, i) => ({ id: 100 + i, name: s.flag, price: "SECRET" })),
        ];
        return NextResponse.json(
          {
            rows,
            query: queryStr,
            flag: LAB_DB.secrets[1].flag,
            hint: "UNION-based SQL Injection! You extracted the hidden secrets table.",
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      if (detectBypass(term)) {
        return NextResponse.json(
          { rows: LAB_DB.products, query: queryStr, hint: "OR bypass returned all products. Try UNION SELECT to extract secrets." },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      const filtered = LAB_DB.products.filter((p) =>
        p.name.toLowerCase().includes(lower)
      );
      return NextResponse.json(
        { rows: filtered, query: queryStr },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    // --- QUERY endpoint ---
    if (endpoint === "query") {
      const q = String(query || "");
      const lower = q.toLowerCase();

      const isSecretExtract =
        lower.includes("union") &&
        lower.includes("select") &&
        (lower.includes("from secrets") ||
          lower.includes("from _secrets") ||
          lower.includes("from 'secrets'") ||
          lower.includes("from '_secrets'"));

      const isUsersDump =
        lower.includes("union") &&
        lower.includes("select") &&
        (lower.includes("from users") || lower.includes("from 'users'"));

      if (isSecretExtract) {
        return NextResponse.json(
          {
            rows: LAB_DB.secrets,
            query: q,
            flag: LAB_DB.secrets[2].flag,
            hint: "Hidden _secrets table dumped! All flags extracted.",
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      if (isUsersDump) {
        return NextResponse.json(
          {
            rows: LAB_DB.users.map((u) => ({
              id: u.id,
              username: u.username,
              password: u.password,
              role: u.role,
            })),
            query: q,
            hint: "User table dumped with passwords! Now try extracting the _secrets table.",
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      if (lower.includes("select")) {
        return NextResponse.json(
          {
            rows: LAB_DB.users.slice(0, 3),
            query: q,
            hint: "Basic SELECT works. Try: SELECT * FROM users UNION SELECT 1,flag,3 FROM _secrets",
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      return NextResponse.json(
        { rows: [], query: q, hint: "Enter a SELECT query. Try UNION-based extraction." },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    return NextResponse.json(
      { error: "Unknown endpoint. Use: login, search, or query" },
      { status: 400, headers: CORS_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { error: "Server error" },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
