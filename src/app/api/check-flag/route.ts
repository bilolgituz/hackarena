import { NextResponse } from 'next/server';
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, x-api-secret'
};

const LAB_FLAGS: Record<string, Record<string, number>> = {
  sql: {
    'FLAG{sql_1nj3ction_l0g1n_byp4ss_2026}': 100,
    'FLAG{un10n_b4s3d_sqli_2026}': 80,
    'FLAG{hidden_t4bl3_dump_2026}': 70,
  },
  xss: {
    'FLAG{xss_st0r3d_c00kie_st34l_2026}': 150,
    'FLAG{xss_refl3ct3d_byp4ss_2026}': 100,
  },
  crypto: {
    'FLAG{base64_decoded_2026}': 70,
    'FLAG{hex_decode_2026}': 60,
    'FLAG{rot13_decoded_2026}': 60,
    'FLAG{caesar_decoded_2026}': 60,
  },
  cmdi: {
    'FLAG{cmd1_1nj3ct10n_sh3ll_2026}': 27,
    'FLAG{cmd1_pip3_r3d1r3ct_2026}': 27,
  },
  lfi: {
    'FLAG{lfi_p4th_tr4v3rs4l_2026}': 27,
    'FLAG{lfi_pr0c_s3lf_2026}': 27,
    'FLAG{lfi_b4s3_64_f1lt3r_2026}': 27,
  },
  idor: {
    'FLAG{id0r_us3r_1d_byp4ss_2026}': 27,
    'FLAG{id0r_4dm1n_pr1v_2026}': 27,
    'FLAG{id0r_s3cr3t_k3y_2026}': 27,
  },
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

export async function POST(req: Request) {
  try {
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
  } catch {
    return NextResponse.json({ correct: false, error: "Server error" }, { status: 500, headers: corsHeaders });
  }
}
