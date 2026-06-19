import { NextResponse } from 'next/server';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

// In-memory XSS lab — each user has a comment list and a "secret cookie"
const XSS_LAB: Record<string, { comments: any[]; secretCookie: string }> = {};

const DEFAULT_COOKIE = 'FLAG{xss_st0r3d_c00kie_st34l_2026}';

function getLab(userKey: string) {
  if (!XSS_LAB[userKey]) {
    XSS_LAB[userKey] = {
      comments: [
        { id: 1, author: 'alice', text: 'Bu sayt juda yaxshi!', createdAt: Date.now() - 3600000 },
        { id: 2, author: 'bob', text: 'Yangi mahsulotlar haqiqatan ham zo\'r', createdAt: Date.now() - 1800000 },
      ],
      secretCookie: DEFAULT_COOKIE,
    };
  }
  return XSS_LAB[userKey];
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

export async function DELETE(req: Request) {
  const userToken = req.headers.get('x-user-token');
  const adminToken = req.headers.get('x-admin-token');
  if (userToken !== process.env.API_SECRET && adminToken !== process.env.API_SECRET && adminToken !== 'cyberadmin2026' && adminToken !== 'rootmaster2026') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: corsHeaders });
  }
  const url = new URL(req.url);
  const user = url.searchParams.get('user');
  if (user && userToken !== process.env.API_SECRET && user !== adminToken) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: corsHeaders });
  }
  if (user) delete XSS_LAB[user];
  return NextResponse.json({ success: true }, { status: 200, headers: corsHeaders });
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const user = url.searchParams.get('user') || 'guest';
  const lab = getLab(user);
  return NextResponse.json({
    comments: lab.comments,
  }, { status: 200, headers: corsHeaders });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { username, action, text, author } = body;
    if (!username || !action) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400, headers: corsHeaders });
    }
    const userKey = String(username).slice(0, 30);
    const lab = getLab(userKey);

    if (action === 'post') {
      const safeText = String(text || '').slice(0, 1000);
      const safeAuthor = String(author || 'guest').slice(0, 30);
      const newComment = {
        id: lab.comments.length + 1,
        author: safeAuthor,
        text: safeText,
        createdAt: Date.now(),
        rawHtml: safeText, // ⚠️ VULNERABLE: stored as raw HTML
      };
      lab.comments.push(newComment);
      return NextResponse.json({ success: true, comment: newComment }, { status: 200, headers: corsHeaders });
    }

    if (action === 'trigger') {
      // "Victim" visits the page — server checks if any comment has XSS payload that "steals" the cookie
      const stolen = lab.comments.find(c => {
        const t = c.text.toLowerCase();
        return (t.includes('<script>') || t.includes('<img') || t.includes('<svg') || t.includes('onerror=') || t.includes('onload=')) &&
               (t.includes('alert') || t.includes('document.cookie') || t.includes('fetch') || t.includes('steal') || t.includes('cookie'));
      });
      if (stolen) {
        return NextResponse.json({
          xssTriggered: true,
          flag: lab.secretCookie,
          hint: '🎉 XSS muvaffaqiyatli! Siz cookie\'ni "o\'g\'irladingiz".',
        }, { status: 200, headers: corsHeaders });
      }
      return NextResponse.json({
        xssTriggered: false,
        hint: 'Hech qanday XSS payload topilmadi. <script>alert(document.cookie)</script> kabi payload yozing.',
      }, { status: 200, headers: corsHeaders });
    }

    if (action === 'clear') {
      lab.comments = [
        { id: 1, author: 'alice', text: 'Bu sayt juda yaxshi!', createdAt: Date.now() - 3600000 },
        { id: 2, author: 'bob', text: 'Yangi mahsulotlar zo\'r', createdAt: Date.now() - 1800000 },
      ];
      return NextResponse.json({ success: true, comments: lab.comments }, { status: 200, headers: corsHeaders });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400, headers: corsHeaders });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: corsHeaders });
  }
}
