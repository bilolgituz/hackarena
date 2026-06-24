import { NextRequest, NextResponse } from "next/server";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const USERS = [
  { id: 1, username: "admin", password: "admin", email: "[email protected]", role: "admin", resetToken: "RESET_TOKEN_001_ADMIN" },
  { id: 2, username: "john", password: "password123", email: "[email protected]", role: "user", resetToken: "RESET_TOKEN_002_JOHN" },
  { id: 3, username: "jane", password: "qwerty", email: "[email protected]", role: "user", resetToken: "RESET_TOKEN_003_JANE" },
];

const WEAK_PASSWORDS = ["admin", "password", "123456", "qwerty", "letmein", "admin123", "password1"];

const JWT_SECRET = "secret"; // Intentionally weak

function detectWeakPassword(pw: string): boolean {
  return WEAK_PASSWORDS.includes(pw.toLowerCase());
}

function detectIDOR(token: string): boolean {
  return token.startsWith("RESET_TOKEN_") && /\d{3}/.test(token);
}

function detectWeakJWT(token: string): boolean {
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  try {
    const header = JSON.parse(Buffer.from(parts[0], "base64url").toString());
    return header.alg === "none" || header.alg === "HS256";
  } catch {
    return false;
  }
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { username, password, endpoint, resetToken, jwtToken, targetUserId } = body;

    if (!endpoint) {
      return NextResponse.json(
        { error: "Endpoint is required" },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    // --- LOGIN endpoint ---
    if (endpoint === "login") {
      if (!username || !password) {
        return NextResponse.json(
          { error: "Username and password required" },
          { status: 400, headers: CORS_HEADERS }
        );
      }

      const user = USERS.find(
        (u) => u.username === username && u.password === password
      );

      if (user) {
        return NextResponse.json(
          {
            success: true,
            user: { id: user.id, username: user.username, role: user.role },
            flag: detectWeakPassword(password) ? "FLAG{auth_w34k_p4ss_2026}" : null,
            hint: detectWeakPassword(password)
              ? "Weak password detected! This is a common vulnerability."
              : null,
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      // Check if username exists but wrong password (for brute force hint)
      const exists = USERS.find((u) => u.username === username);
      if (exists) {
        return NextResponse.json(
          { success: false, error: "Wrong password", hint: "User exists. Try common weak passwords." },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    // --- RESET endpoint (IDOR) ---
    if (endpoint === "reset") {
      if (!resetToken) {
        return NextResponse.json(
          { error: "Reset token required" },
          { status: 400, headers: CORS_HEADERS }
        );
      }

      if (detectIDOR(resetToken)) {
        // Extract user ID from token pattern (IDOR vulnerability)
        const match = resetToken.match(/RESET_TOKEN_(\d{3})/);
        const tokenId = match ? parseInt(match[1]) : null;
        const user = USERS.find((u) => u.id === tokenId);

        if (user) {
          return NextResponse.json(
            {
              success: true,
              user: { id: user.id, username: user.username, email: user.email, role: user.role },
              newPassword: "new_password_123",
              flag: "FLAG{auth_r3s3t_id0r_2026}",
              hint: "IDOR in reset token! You can reset any user's password by modifying the token.",
            },
            { status: 200, headers: CORS_HEADERS }
          );
        }
      }

      // Try matching exact token
      const user = USERS.find((u) => u.resetToken === resetToken);
      if (user) {
        return NextResponse.json(
          {
            success: true,
            user: { id: user.id, username: user.username },
            newPassword: "new_password_123",
            hint: "Token matched. Try modifying the token to access other users.",
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      return NextResponse.json(
        { success: false, error: "Invalid reset token" },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    // --- JWT endpoint ---
    if (endpoint === "jwt") {
      if (!jwtToken) {
        // Provide a weak JWT example
        const exampleHeader = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
        const examplePayload = Buffer.from(JSON.stringify({ sub: 1, username: "guest", role: "user" })).toString("base64url");
        const exampleToken = `${exampleHeader}.${examplePayload}.fake_signature`;

        return NextResponse.json(
          {
            hint: "Use a JWT token. Try 'none' algorithm or weak secret.",
            exampleToken,
            weakSecret: JWT_SECRET,
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      if (detectWeakJWT(jwtToken)) {
        const parts = jwtToken.split(".");
        try {
          const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString());
          return NextResponse.json(
            {
              success: true,
              user: payload,
              flag: "FLAG{auth_jwt_byp4ss_2026}",
              hint: "JWT none/weak algorithm bypass! The signature was not verified.",
            },
            { status: 200, headers: CORS_HEADERS }
          );
        } catch {
          return NextResponse.json(
            { error: "Invalid JWT payload" },
            { status: 400, headers: CORS_HEADERS }
          );
        }
      }

      // Check if using weak secret
      try {
        const parts = jwtToken.split(".");
        const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString());
        if (payload.role === "admin") {
          return NextResponse.json(
            {
              success: true,
              user: payload,
              flag: "FLAG{auth_jwt_byp4ss_2026}",
              hint: "Admin role claimed via weak secret!",
            },
            { status: 200, headers: CORS_HEADERS }
          );
        }
        return NextResponse.json(
          { success: true, user: payload, hint: "JWT decoded. Try setting role to admin." },
          { status: 200, headers: CORS_HEADERS }
        );
      } catch {
        return NextResponse.json(
          { error: "Invalid JWT format" },
          { status: 400, headers: CORS_HEADERS }
        );
      }
    }

    return NextResponse.json(
      { error: "Unknown endpoint. Use: login, reset, or jwt" },
      { status: 400, headers: CORS_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { error: "Server error" },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
