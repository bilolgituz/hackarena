import { NextResponse } from 'next/server';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

// Server-side lab flag validation. Each lab is independent, with its own flag set.
const LAB_FLAGS: Record<string, Record<string, number>> = {
  // SQLi lab — 3 flags
  sql: {
    'FLAG{sql_1nj3ction_l0g1n_byp4ss_2026}': 100,
    'FLAG{un10n_b4s3d_sqli_2026}': 80,
    'FLAG{hidden_t4bl3_dump_2026}': 70,
  },
  // XSS lab — 2 flags
  xss: {
    'FLAG{xss_st0r3d_c00kie_st34l_2026}': 150,
    'FLAG{xss_refl3ct3d_byp4ss_2026}': 100,
  },
  // Crypto lab — 4 flags (Base64, Hex, ROT13, Caesar)
  crypto: {
    'FLAG{base64_decoded_2026}': 70,
    'FLAG{hex_decode_2026}': 60,
    'FLAG{rot13_decoded_2026}': 60,
    'FLAG{caesar_decoded_2026}': 60,
  },
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

export async function POST(req: Request) {
  try {
    const userToken = req.headers.get('x-user-token');
    const adminToken = req.headers.get('x-admin-token');
    if (userToken !== process.env.API_SECRET && adminToken !== process.env.API_SECRET && adminToken !== 'cyberadmin2026' && adminToken !== 'rootmaster2026') {
      return NextResponse.json({ correct: false, error: 'Unauthorized' }, { status: 401, headers: corsHeaders });
    }
    const { labId, flagInput } = await req.json();
    if (!labId || !flagInput) {
      return NextResponse.json({ correct: false, error: "Missing fields" }, { status: 400, headers: corsHeaders });
    }
    const flags = LAB_FLAGS[labId];
    if (!flags) {
      return NextResponse.json({ correct: false, error: "Invalid lab" }, { status: 400, headers: corsHeaders });
    }
    const trimmed = String(flagInput).trim();
    const pts = flags[trimmed];
    if (pts) {
      return NextResponse.json({ correct: true, pts, labId }, { status: 200, headers: corsHeaders });
    }
    return NextResponse.json({ correct: false, pts: 0 }, { status: 200, headers: corsHeaders });
  } catch (err) {
    return NextResponse.json({ correct: false, error: "Server error" }, { status: 500, headers: corsHeaders });
  }
}
