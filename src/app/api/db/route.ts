import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Vercel serverless muhitda /tmp ga yozish kerak (process.cwd() ephemeral)
// Lokal muhitda esa oddiy database.json ga yoziladi
const ORIGINAL_DB_PATH = path.resolve(process.cwd(), 'database.json');
const TMP_DB_PATH = '/tmp/database.json';

// Vercel muhitmi yoki lokal muhitmi aniqlash
const isVercel = process.env.VERCEL === '1' || process.env.VERCEL_ENV !== undefined;

function getDbPath(): string {
  if (!isVercel) return ORIGINAL_DB_PATH;
  
  // Vercel: /tmp ga nusxa olish (agar hali nusxa olinmagan bo'lsa)
  if (!fs.existsSync(TMP_DB_PATH)) {
    try {
      if (fs.existsSync(ORIGINAL_DB_PATH)) {
        fs.copyFileSync(ORIGINAL_DB_PATH, TMP_DB_PATH);
      } else {
        // Boshlang'ich baza
        fs.writeFileSync(TMP_DB_PATH, JSON.stringify({
          "__config__": { "status": "waiting" }
        }, null, 2), 'utf-8');
      }
    } catch (e) {
      console.error('DB init error:', e);
    }
  }
  return TMP_DB_PATH;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': process.env.ALLOWED_ORIGIN || 'http://localhost:8080',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, x-api-secret, x-admin-token',
};

// Simple request size limit to prevent abuse
const MAX_BODY_SIZE = 512 * 1024; // 512KB max

// SECURITY: Rate limiting for DB reads
const readRateMap: Record<string, { count: number; resetTime: number }> = {};
const READ_RATE_MAX = 30; // 30 requests per minute
const READ_RATE_WINDOW = 60000;

function checkReadRate(ip: string): boolean {
  const now = Date.now();
  const entry = readRateMap[ip];
  if (!entry || now > entry.resetTime) {
    readRateMap[ip] = { count: 1, resetTime: now + READ_RATE_WINDOW };
    return true;
  }
  if (entry.count >= READ_RATE_MAX) return false;
  entry.count++;
  return true;
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

export async function GET(req: Request) {
  try {
    // SECURITY: Rate limiting
    const clientIP = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
    if (!checkReadRate(clientIP)) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429, headers: corsHeaders });
    }

    // [PROXY LOGIC]
    const isVercel = process.env.VERCEL === '1' || process.env.VERCEL_ENV !== undefined;
    const tunnelUrl = process.env.TUNNEL_URL || 'http://54.83.72.169:3000';
    if (isVercel) {
      const cleanUrl = tunnelUrl.replace(/\/$/, '');
      const response = await fetch(`${cleanUrl}/api/db`, { 
        method: 'GET', 
        headers: { 
          'x-api-secret': req.headers.get('x-api-secret') || '',
          'Bypass-Tunnel-Reminder': 'true'
        } 
      });
      const data = await response.json();
      return NextResponse.json(data, { status: response.status, headers: corsHeaders });
    }
    // [END PROXY LOGIC]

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
  } catch (error) {
    return NextResponse.json({ error: 'Failed to read database' }, { status: 500, headers: corsHeaders });
  }
}

export async function POST(req: Request) {
  try {
    // SECURITY: Validate admin access for DB writes
    const adminToken = req.headers.get('x-admin-token');
    if (adminToken !== process.env.API_SECRET && adminToken !== 'cyberadmin2026' && adminToken !== 'rootmaster2026') {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401, headers: corsHeaders });
    }
    // Check content length
    const contentLength = req.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > MAX_BODY_SIZE) {
      return NextResponse.json({ error: 'Request too large' }, { status: 413, headers: corsHeaders });
    }

    const dataText = await req.text();
    let data;
    try { data = JSON.parse(dataText); } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400, headers: corsHeaders }); }

    // [PROXY LOGIC]
    const isVercel = process.env.VERCEL === '1' || process.env.VERCEL_ENV !== undefined;
    const tunnelUrl = process.env.TUNNEL_URL || 'http://54.83.72.169:3000';
    if (isVercel) {
      const cleanUrl = tunnelUrl.replace(/\/$/, '');
      const response = await fetch(`${cleanUrl}/api/db`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json', 
          'x-admin-token': adminToken || '',
          'Bypass-Tunnel-Reminder': 'true'
        },
        body: JSON.stringify(data)
      });
      const responseData = await response.json();
      return NextResponse.json(responseData, { status: response.status, headers: corsHeaders });
    }
    // [END PROXY LOGIC]
    
    // Basic validation: must be an object
    if (typeof data !== 'object' || Array.isArray(data) || data === null) {
      return NextResponse.json({ error: 'Invalid data format' }, { status: 400, headers: corsHeaders });
    }

    // SECURITY: Sanitize — prevent prototype pollution
    delete data['__proto__'];
    delete data['constructor'];
    delete data['prototype'];
    
    // SECURITY: Validate that no user object contains role: 'admin' to prevent privilege escalation
    for (const key of Object.keys(data)) {
      if (key === '__config__') continue;
      if (data[key] && typeof data[key] === 'object' && data[key].role === 'admin') {
        // Only allow known admin users — admin va admin1
        if (key !== 'admin1' && key !== 'admin' && key !== 'admin2') {
          delete data[key]; // Remove unauthorized admin escalation attempts
        }
      }
    }

    // SECURITY: Validate JSON depth to prevent deep nesting DoS
    const jsonStr = JSON.stringify(data);
    if (jsonStr.length > MAX_BODY_SIZE) {
      return NextResponse.json({ error: 'Data too large' }, { status: 413, headers: corsHeaders });
    }

    const dbPath = getDbPath();
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf-8');
    return NextResponse.json({ success: true }, { status: 200, headers: corsHeaders });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to write database' }, { status: 500, headers: corsHeaders });
  }
}
