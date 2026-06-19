import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const ACTIVITY_PATH = path.resolve(process.cwd(), 'activity.json');
const TMP_ACTIVITY_PATH = '/tmp/activity.json';

const isVercel = process.env.VERCEL === '1' || process.env.VERCEL_ENV !== undefined;

function getActivityPath(): string {
  if (!isVercel) return ACTIVITY_PATH;
  if (!fs.existsSync(TMP_ACTIVITY_PATH)) {
    try { fs.writeFileSync(TMP_ACTIVITY_PATH, JSON.stringify({ events: [] }, null, 2), 'utf-8'); } catch {}
  }
  return TMP_ACTIVITY_PATH;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, x-admin-token',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

function readActivity() {
  const p = getActivityPath();
  if (!fs.existsSync(p)) return { events: [] };
  try {
    const data = JSON.parse(fs.readFileSync(p, 'utf-8'));
    if (!Array.isArray(data.events)) return { events: [] };
    return data;
  } catch {
    return { events: [] };
  }
}

function writeActivity(data: any) {
  const p = getActivityPath();
  fs.writeFileSync(p, JSON.stringify(data, null, 2), 'utf-8');
}

export async function GET(req: Request) {
  try {
    const adminToken = req.headers.get('x-admin-token');
    const url = new URL(req.url);
    const isAdmin = adminToken === 'cyberadmin2026' || adminToken === 'rootmaster2026';
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: corsHeaders });
    }
    const data = readActivity();
    const since = parseInt(url.searchParams.get('since') || '0');
    const events = data.events.filter((e: any) => e.ts > since);
    return NextResponse.json({
      events: events.slice(-100),
      latest: data.events.length > 0 ? data.events[data.events.length - 1].ts : 0,
    }, { status: 200, headers: corsHeaders });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: corsHeaders });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { username, action, details } = body;
    if (!username || !action) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400, headers: corsHeaders });
    }
    const data = readActivity();
    const event = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      ts: Date.now(),
      username: String(username).slice(0, 30),
      action: String(action).slice(0, 50),
      details: details ? String(JSON.stringify(details)).slice(0, 200) : '',
    };
    data.events.push(event);
    if (data.events.length > 500) data.events = data.events.slice(-500);
    writeActivity(data);
    return NextResponse.json({ success: true, id: event.id }, { status: 200, headers: corsHeaders });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: corsHeaders });
  }
}

export async function DELETE(req: Request) {
  try {
    const adminToken = req.headers.get('x-admin-token');
    if (adminToken !== 'cyberadmin2026' && adminToken !== 'rootmaster2026') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: corsHeaders });
    }
    writeActivity({ events: [] });
    return NextResponse.json({ success: true }, { status: 200, headers: corsHeaders });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: corsHeaders });
  }
}
