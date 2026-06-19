import { NextRequest, NextResponse } from "next/server";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "http://localhost:8080",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const MOCK_USERS = [
  { id: 1, name: "Admin", email: "admin@hackarena.uz", role: "admin", secret: "SECRET{admin_data}" },
  { id: 2, name: "Student", email: "student@hackarena.uz", role: "user", secret: "SECRET{student_data}" },
  { id: 3, name: "Ali Valiyev", email: "ali@hackarena.uz", role: "user", secret: "SECRET{ali_data}" },
  { id: 4, name: "Olim Karimov", email: "olim@hackarena.uz", role: "user", secret: "SECRET{olim_data}" },
  { id: 5, name: "Zilola Ahmadova", email: "zilola@hackarena.uz", role: "user", secret: "SECRET{zilola_data}" },
];

export async function OPTIONS() {
  return NextResponse.json({}, { headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const { userId, challenge } = await req.json();
    
    if (!userId || typeof userId !== "number") {
      return NextResponse.json({ error: "ID kiritilmadi" }, { status: 400, headers: CORS_HEADERS });
    }

    const user = MOCK_USERS.find(u => u.id === userId);
    
    if (!user) {
      return NextResponse.json({ error: `Foydalanuvchi topilmadi: ID ${userId}` }, { status: 404, headers: CORS_HEADERS });
    }

    // IDOR vulnerability - no authorization check!
    // In real app, this should verify the requesting user has access to this data
    return NextResponse.json({
      data: user,
      success: true,
    }, { headers: CORS_HEADERS });

  } catch (error) {
    return NextResponse.json({ error: "Server xatosi" }, { status: 500, headers: CORS_HEADERS });
  }
}
