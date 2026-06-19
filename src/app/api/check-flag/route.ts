import { NextResponse } from 'next/server';
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, x-api-secret'
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

export async function POST(req: Request) {
  try {
    const { labId, flagInput, alreadyFound } = await req.json();
    if (!labId || !flagInput) {
      return NextResponse.json({ correct: false, error: "Missing fields" }, { status: 400, headers: corsHeaders });
    }
    // Forward to lab-status
    const response = await fetch(`${getBaseUrl()}/api/lab-status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ labId, flagInput, alreadyFound }),
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status, headers: corsHeaders });
  } catch (err) {
    return NextResponse.json({ correct: false, error: "Server error" }, { status: 500, headers: corsHeaders });
  }
}

function getBaseUrl() {
  return process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:8080';
}
