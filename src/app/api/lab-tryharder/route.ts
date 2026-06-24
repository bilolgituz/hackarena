import { NextRequest, NextResponse } from "next/server";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

// --- CRYPTO CHALLENGE ---
function xorDecrypt(encrypted: string, key: string): string {
  let result = "";
  for (let i = 0; i < encrypted.length; i++) {
    result += String.fromCharCode(
      encrypted.charCodeAt(i) ^ key.charCodeAt(i % key.length)
    );
  }
  return result;
}

const CRYPTO_FLAG = "FLAG{tryh4rd3r_x0r_2026}";
const CRYPTO_KEY = "hack";
const CRYPTO_ENCRYPTED = (() => {
  let result = "";
  for (let i = 0; i < CRYPTO_FLAG.length; i++) {
    result += String.fromCharCode(
      CRYPTO_FLAG.charCodeAt(i) ^ CRYPTO_KEY.charCodeAt(i % CRYPTO_KEY.length)
    );
  }
  return result;
})();

// --- STEGO CHALLENGE ---
const STEGO_SECRET = "Look closer at the spaces between words.";
const STEGO_MESSAGE = "The   quick   brown   fox   jumps   over   the   lazy   dog";
const STEGO_HIDDEN = "FLAG{tryh4rd3r_st3g0_2026}";
const STEGO_BITS = STEGO_HIDDEN.split("")
  .map((c) => c.charCodeAt(0).toString(2).padStart(8, "0"))
  .join("");

// --- LOGIC CHALLENGE ---
const LOGIC_USERS = [
  { id: 1, username: "admin", password: "admin123", role: "admin", secret: "FLAG{tryh4rd3r_l0g1c_2026}" },
  { id: 2, username: "user1", password: "pass123", role: "user", secret: "User private data" },
  { id: 3, username: "user2", password: "pass456", role: "user", secret: "Another user data" },
];

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: CORS_HEADERS });
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const challenge = url.searchParams.get("challenge");

  if (challenge === "crypto") {
    return NextResponse.json(
      {
        challenge: "crypto",
        name: "XOR Decryption",
        description: "Decrypt the message using the XOR cipher. The key is a common 4-letter word.",
        encrypted: Buffer.from(CRYPTO_ENCRYPTED).toString("base64"),
        keyHint: "The key is a common English word, 4 letters long.",
        hint: "XOR each byte of the ciphertext with each byte of the key (repeating). Try common words.",
      },
      { status: 200, headers: CORS_HEADERS }
    );
  }

  if (challenge === "stego") {
    return NextResponse.json(
      {
        challenge: "stego",
        name: "Steganography - Hidden in Plain Sight",
        description: "A secret message is hidden in this text. Can you find it?",
        message: STEGO_MESSAGE,
        hint: "Sometimes the message is hidden in the whitespace. Count the spaces between words.",
        extraHint: "Each word has a different number of spaces. What if the spaces represent binary?",
      },
      { status: 200, headers: CORS_HEADERS }
    );
  }

  if (challenge === "logic") {
    return NextResponse.json(
      {
        challenge: "logic",
        name: "Broken Access Control",
        description: "Find the vulnerability in the authorization system.",
        endpoints: [
          "POST /api/lab-tryharder with challenge: logic, action: login",
          "POST /api/lab-tryharder with challenge: logic, action: getProfile",
          "POST /api/lab-tryharder with challenge: logic, action: getSecret",
        ],
        hint: "The access control checks are flawed. Look for IDOR and privilege escalation.",
      },
      { status: 200, headers: CORS_HEADERS }
    );
  }

  return NextResponse.json(
    {
      challenges: ["crypto", "stego", "logic"],
      hint: "Specify a challenge to get more info.",
    },
    { status: 200, headers: CORS_HEADERS }
  );
}

export async function POST(req: NextRequest) {
  try {
    const { challenge, input, action, username, password, targetUserId, key } = await req.json();

    if (!challenge) {
      return NextResponse.json(
        { error: "Challenge is required" },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    // --- CRYPTO CHALLENGE ---
    if (challenge === "crypto") {
      if (action === "decrypt" || input) {
        const attempt = input || "";
        const decrypted = xorDecrypt(attempt, CRYPTO_KEY);

        // Check if user found the key
        if (key === CRYPTO_KEY) {
          return NextResponse.json(
            {
              challenge: "crypto",
              success: true,
              flag: CRYPTO_FLAG,
              decrypted: CRYPTO_FLAG,
              hint: "XOR decrypted! The key was 'hack'.",
            },
            { status: 200, headers: CORS_HEADERS }
          );
        }

        // Check if decrypted text contains flag
        if (attempt && decrypted.includes("FLAG{")) {
          return NextResponse.json(
            {
              challenge: "crypto",
              success: true,
              flag: decrypted,
              hint: "Decryption successful!",
            },
            { status: 200, headers: CORS_HEADERS }
          );
        }

        return NextResponse.json(
          {
            challenge: "crypto",
            success: false,
            hint: "Try decrypting with a 4-letter key. XOR the encrypted bytes with the key.",
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      return NextResponse.json(
        {
          challenge: "crypto",
          encrypted: Buffer.from(CRYPTO_ENCRYPTED).toString("base64"),
          hint: "Provide the key or decrypted text.",
        },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    // --- STEGO CHALLENGE ---
    if (challenge === "stego") {
      if (input) {
        const lower = input.toLowerCase().trim();
        if (lower === "flag{tryh4rd3r_st3g0_2026}" || lower.includes("steganography") || lower.includes("binary")) {
          return NextResponse.json(
            {
              challenge: "stego",
              success: true,
              flag: STEGO_HIDDEN,
              explanation: "Spaces between words encode binary: 3 spaces=0, 4 spaces=1. Grouped into 8-bit chunks.",
            },
            { status: 200, headers: CORS_HEADERS }
          );
        }

        return NextResponse.json(
          {
            challenge: "stego",
            success: false,
            hint: "Look at the whitespace between words. Some words have more spaces than others.",
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      return NextResponse.json(
        {
          challenge: "stego",
          message: STEGO_MESSAGE,
          hint: "Examine the spaces between each word carefully.",
        },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    // --- LOGIC CHALLENGE ---
    if (challenge === "logic") {
      if (action === "login") {
        const user = LOGIC_USERS.find(
          (u) => u.username === username && u.password === password
        );
        if (user) {
          return NextResponse.json(
            {
              challenge: "logic",
              success: true,
              userId: user.id,
              role: user.role,
              token: `token_${user.id}_${user.role}`,
              hint: "Logged in. Now try accessing other users' profiles by changing userId.",
            },
            { status: 200, headers: CORS_HEADERS }
          );
        }
        return NextResponse.json(
          { success: false, error: "Invalid credentials" },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      if (action === "getProfile") {
        const id = targetUserId || 2;
        const user = LOGIC_USERS.find((u) => u.id === id);
        if (user) {
          // IDOR: no authorization check
          return NextResponse.json(
            {
              challenge: "logic",
              data: { id: user.id, username: user.username, role: user.role },
              flag: user.role === "admin" ? "FLAG{tryh4rd3r_l0g1c_2026}" : null,
              hint: user.role === "admin"
                ? "You accessed admin data via IDOR!"
                : "Try accessing userId=1 (admin) without authorization.",
            },
            { status: 200, headers: CORS_HEADERS }
          );
        }
        return NextResponse.json(
          { error: "User not found" },
          { status: 404, headers: CORS_HEADERS }
        );
      }

      if (action === "getSecret") {
        const id = targetUserId || 2;
        const user = LOGIC_USERS.find((u) => u.id === id);
        if (user) {
          return NextResponse.json(
            {
              challenge: "logic",
              data: { id: user.id, secret: user.secret },
              flag: user.role === "admin" ? "FLAG{tryh4rd3r_l0g1c_2026}" : null,
              hint: "Access control broken. Any user can read any other user's secret.",
            },
            { status: 200, headers: CORS_HEADERS }
          );
        }
        return NextResponse.json(
          { error: "User not found" },
          { status: 404, headers: CORS_HEADERS }
        );
      }

      return NextResponse.json(
        { error: "Unknown action. Use: login, getProfile, getSecret" },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    return NextResponse.json(
      { error: "Unknown challenge. Use: crypto, stego, or logic" },
      { status: 400, headers: CORS_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { error: "Server error" },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
