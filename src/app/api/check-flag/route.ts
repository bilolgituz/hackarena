import { NextResponse } from 'next/server';
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, x-api-secret'
};

const LAB_FLAGS: Record<string, Record<string, number>> = {
  recon: {
    'FLAG{r3c0n_d0m41n_2026}': 25,
    'FLAG{r3c0n_3m41l_2026}': 25,
    'FLAG{r3c0n_full_2026}': 25,
  },
  cmdi: {
    'FLAG{cmd1_1nj3ct10n_sh3ll_2026}': 27,
    'FLAG{cmd1_pip3_r3d1r3ct_2026}': 27,
  },
  sqli: {
    'FLAG{sql_1nj3ction_l0g1n_byp4ss_2026}': 100,
    'FLAG{un10n_b4s3d_sqli_2026}': 80,
    'FLAG{hidden_t4bl3_dump_2026}': 70,
  },
  lfi: {
    'FLAG{lfi_p4th_tr4v3rs4l_2026}': 27,
    'FLAG{lfi_pr0c_s3lf_2026}': 27,
    'FLAG{lfi_b4s3_64_f1lt3r_2026}': 27,
  },
  auth: {
    'FLAG{auth_w34k_p4ss_2026}': 50,
    'FLAG{auth_r3s3t_id0r_2026}': 50,
    'FLAG{auth_jwt_byp4ss_2026}': 50,
  },
  xss: {
    'FLAG{xss_st0r3d_c00kie_2026}': 75,
    'FLAG{xss_refl3ct3d_2026}': 50,
    'FLAG{xss_d0m_c0nt3nt_2026}': 25,
  },
  ssrf: {
    'FLAG{ssrf_1nt3rn4l_2026}': 50,
    'FLAG{ssrf_cl0ud_m3t4d4t4_2026}': 50,
  },
  xxe: {
    'FLAG{xxe_f1l3_r34d_2026}': 50,
    'FLAG{xxe_ssr3_2026}': 50,
  },
  race: {
    'FLAG{r4c3_c0nd1t10n_b4l4nc3_2026}': 27,
    'FLAG{r4c3_d0ubl3_spend_2026}': 27,
  },
  apitest: {
    'FLAG{4p1_1d0r_byp4ss_2026}': 27,
    'FLAG{4p1_4dm1n_l34k_2026}': 27,
    'FLAG{4p1_upl04d_byp4ss_2026}': 27,
  },
  ssti: {
    'FLAG{sst1_m4th_byp4ss_2026}': 50,
    'FLAG{sst1_c0nf1g_l34k_2026}': 50,
  },
  tryharder: {
    'FLAG{tryh4rd3r_x0r_2026}': 100,
    'FLAG{tryh4rd3r_st3g0_2026}': 75,
    'FLAG{tryh4rd3r_l0g1c_2026}': 75,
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
