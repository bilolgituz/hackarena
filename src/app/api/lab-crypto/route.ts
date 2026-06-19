import { NextResponse } from 'next/server';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

// Crypto Lab — each user has 4 encoded challenges
// Flag: each correctly decoded message reveals a flag

const CHALLENGES = [
  {
    id: 'base64',
    name: 'Base64',
    encoded: 'RkxBR3tiYXNlNjRfZGVjb2RlZF8yMDI2fQ==',
    decoder: (s: string) => {
      try { return Buffer.from(s, 'base64').toString('utf-8'); } catch { return null; }
    },
    flag: 'FLAG{base64_decoded_2026}',
    hint: 'Base64 — bu ikkilik ma\'lumotni matnga aylantirish formati. Har 3 bayt = 4 ta belgi (A-Z, a-z, 0-9, +, /).',
  },
  {
    id: 'hex',
    name: 'Hex (O\'n oltilik)',
    encoded: '464c41477b6865785f6465636f64655f323032367d',
    decoder: (s: string) => {
      try {
        const clean = s.replace(/[^0-9a-fA-F]/g, '');
        if (clean.length % 2 !== 0) return null;
        return Buffer.from(clean, 'hex').toString('utf-8');
      } catch { return null; }
    },
    flag: 'FLAG{hex_decode_2026}',
    hint: 'Hex — har bir bayt 2 ta hex belgi (0-9, A-F) orqali ifodalanadi. 0x46 = \'F\', 0x4C = \'L\'.',
  },
  {
    id: 'rot13',
    name: 'ROT13',
    encoded: 'SYNT{ebg13_qrpbqrq_2026}',
    decoder: (s: string) => {
      return s.replace(/[a-zA-Z]/g, (c) => {
        const base = c <= 'Z' ? 65 : 97;
        return String.fromCharCode((c.charCodeAt(0) - base + 13) % 26 + base);
      });
    },
    flag: 'FLAG{rot13_decoded_2026}',
    hint: 'ROT13 — har bir harfni alifboda 13 ta oldinga/orsiga surish. A→N, B→O, ... N→A. Bu Internetdagi eng oddiy shifr.',
  },
  {
    id: 'caesar',
    name: 'Caesar Cipher (shift 7)',
    encoded: 'MSHN{jhlzhy_kljvklk_2026}',
    decoder: (s: string) => {
      const shift = 7;
      return s.replace(/[a-zA-Z]/g, (c) => {
        const base = c <= 'Z' ? 65 : 97;
        return String.fromCharCode((c.charCodeAt(0) - base - shift + 26) % 26 + base);
      });
    },
    flag: 'FLAG{caesar_decoded_2026}',
    hint: 'Caesar cipher — har bir harfni ma\'lum bir songa surish. Bu yerda shift = 7. Teskari surish kerak.',
  },
];

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

export async function GET() {
  // Public challenges without answers
  return NextResponse.json({
    challenges: CHALLENGES.map(c => ({
      id: c.id,
      name: c.name,
      encoded: c.encoded,
      hint: c.hint,
    })),
  }, { status: 200, headers: corsHeaders });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { challengeId, answer } = body;
    if (!challengeId || answer === undefined) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400, headers: corsHeaders });
    }
    const challenge = CHALLENGES.find(c => c.id === challengeId);
    if (!challenge) {
      return NextResponse.json({ error: 'Unknown challenge' }, { status: 400, headers: corsHeaders });
    }
    const expected = challenge.decoder(challenge.encoded);
    const isCorrect = String(answer).trim() === expected;

    if (isCorrect) {
      return NextResponse.json({
        correct: true,
        flag: challenge.flag,
        hint: `🎉 To'g'ri! ${challenge.name} shifri buzildi.`,
      }, { status: 200, headers: corsHeaders });
    }
    return NextResponse.json({
      correct: false,
      message: "Noto'g'ri javob",
    }, { status: 200, headers: corsHeaders });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: corsHeaders });
  }
}
