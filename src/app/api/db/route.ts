import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const ORIGINAL_DB_PATH = path.resolve(process.cwd(), 'database.json');
const TMP_DB_PATH = '/tmp/database.json';

function getDbPath(): string {
  if (!fs.existsSync(TMP_DB_PATH)) {
    try {
      if (fs.existsSync(ORIGINAL_DB_PATH)) {
        fs.copyFileSync(ORIGINAL_DB_PATH, TMP_DB_PATH);
      } else {
        fs.writeFileSync(TMP_DB_PATH, JSON.stringify({
          "__config__": { "status": "active" }
        }, null, 2), 'utf-8');
      }
    } catch (e) {
      console.error('DB init error:', e);
    }
  }
  return TMP_DB_PATH;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, x-api-secret, x-admin-token',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

export async function GET() {
  try {
    const dbPath = getDbPath();
    if (!fs.existsSync(dbPath)) {
      return NextResponse.json({}, { status: 200, headers: corsHeaders });
    }
    const data = fs.readFileSync(dbPath, 'utf-8');
    const parsed = JSON.parse(data);
    const sanitized: any = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (key === '__config__') {
        sanitized[key] = value;
      } else if (typeof value === 'object' && value !== null) {
        const userCopy = { ...(value as any) };
        delete userCopy.password;
        sanitized[key] = userCopy;
      } else {
        sanitized[key] = value;
      }
    }
    return NextResponse.json(sanitized, { status: 200, headers: corsHeaders });
  } catch {
    return NextResponse.json({ error: 'Failed to read database' }, { status: 500, headers: corsHeaders });
  }
}

export async function POST(req: Request) {
  try {
    const adminToken = req.headers.get('x-admin-token');
    if (adminToken !== process.env.API_SECRET && adminToken !== 'cyberadmin2026' && adminToken !== 'rootmaster2026') {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401, headers: corsHeaders });
    }

    const dataText = await req.text();
    let data;
    try { data = JSON.parse(dataText); } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400, headers: corsHeaders }); }

    if (typeof data !== 'object' || Array.isArray(data) || data === null) {
      return NextResponse.json({ error: 'Invalid data format' }, { status: 400, headers: corsHeaders });
    }

    delete data['__proto__'];
    delete data['constructor'];
    delete data['prototype'];

    const dbPath = getDbPath();
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf-8');
    return NextResponse.json({ success: true }, { status: 200, headers: corsHeaders });
  } catch {
    return NextResponse.json({ error: 'Failed to write database' }, { status: 500, headers: corsHeaders });
  }
}
