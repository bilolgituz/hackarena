import { NextRequest, NextResponse } from "next/server";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const MOCK_DNS: Record<string, { a: string[]; mx: string[]; ns: string[]; txt: string[] }> = {
  "hackarena.uz": {
    a: ["185.123.45.10", "185.123.45.11"],
    mx: ["mx1.hackarena.uz", "mx2.hackarena.uz"],
    ns: ["ns1.hackarena.uz", "ns2.hackarena.uz"],
    txt: ["v=spf1 include:_spf.hackarena.uz ~all"],
  },
  "ctf.hackarena.uz": {
    a: ["10.0.0.50"],
    mx: [],
    ns: ["ns1.hackarena.uz"],
    txt: ["google-site-verification=abc123"],
  },
  "admin.hackarena.uz": {
    a: ["10.0.0.100"],
    mx: [],
    ns: [],
    txt: ["internal-use-only"],
  },
};

const MOCK_SUBDOMAINS: Record<string, string[]> = {
  "hackarena.uz": [
    "www.hackarena.uz",
    "ctf.hackarena.uz",
    "admin.hackarena.uz",
    "mail.hackarena.uz",
    "api.hackarena.uz",
    "staging.hackarena.uz",
    "dev.hackarena.uz",
    "vpn.hackarena.uz",
  ],
};

const MOCK_EMAILS: Record<string, string[]> = {
  "hackarena.uz": [
    "[email protected]",
    "[email protected]",
    "[email protected]",
    "[email protected]",
    "[email protected]",
  ],
};

function checkFlag(input: string): string | null {
  const lower = input.toLowerCase();
  if (lower.includes("dns") && lower.includes("mx") && lower.includes("ns")) {
    return "FLAG{r3c0n_d0m41n_2026}";
  }
  if (lower.includes("email") || lower.includes("@")) {
    return "FLAG{r3c0n_3m41l_2026}";
  }
  if (lower.includes("subdomain") && lower.includes("dns") && lower.includes("email")) {
    return "FLAG{r3c0n_full_2026}";
  }
  return null;
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { username, target } = body;

    if (!target || typeof target !== "string") {
      return NextResponse.json(
        { error: "Target domain is required" },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const domain = target.replace(/^https?:\/\//, "").replace(/\/.*$/, "").toLowerCase();

    const dnsRecords = MOCK_DNS[domain] || {
      a: [`${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`],
      mx: [`mx1.${domain}`],
      ns: [`ns1.${domain}`],
      txt: [],
    };

    const subdomains = MOCK_SUBDOMAINS[domain] || [
      `www.${domain}`,
      `mail.${domain}`,
      `ftp.${domain}`,
      `dev.${domain}`,
    ];

    const emails = MOCK_EMAILS[domain] || [
      `[email protected]`,
      `[email protected]`,
    ];

    const flag = checkFlag(JSON.stringify(body));

    return NextResponse.json(
      {
        domain,
        dns: dnsRecords,
        subdomains,
        emails,
        whois: {
          registrar: "GoDaddy LLC",
          created: "2024-01-15",
          expires: "2027-01-15",
          nameServers: dnsRecords.ns,
        },
        flag,
        hint: flag
          ? "OSINT reconnaissance complete!"
          : "Gather DNS, subdomains, and email info to find all flags.",
      },
      { status: 200, headers: CORS_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { error: "Server error" },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
