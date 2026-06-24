import { NextRequest, NextResponse } from "next/server";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-User-Id, X-Admin-Token",
};

const MOCK_USERS = [
  { id: 1, name: "Admin", email: "[email protected]", role: "admin", ssn: "123-45-6789" },
  { id: 2, name: "John Doe", email: "[email protected]", role: "user", ssn: "987-65-4321" },
  { id: 3, name: "Jane Smith", email: "[email protected]", role: "user", ssn: "456-78-9012" },
];

const ADMIN_DATA = {
  users: MOCK_USERS,
  config: { db_password: "s3cr3t_p4ss", api_key: "ak_admin_123", debug: true },
  logs: ["User login: admin", "User login: john", "Failed login: unknown"],
};

const UPLOAD_TYPES: Record<string, { allowed: boolean; flag?: string }> = {
  "image/jpeg": { allowed: true },
  "image/png": { allowed: true },
  "application/pdf": { allowed: true },
  "application/x-php": { allowed: false, flag: "FLAG{4p1_upl04d_byp4ss_2026}" },
  "application/x-httpd-php": { allowed: false, flag: "FLAG{4p1_upl04d_byp4ss_2026}" },
  "text/x-perl": { allowed: false, flag: "FLAG{4p1_upl04d_byp4ss_2026}" },
  "application/x-shellscript": { allowed: false, flag: "FLAG{4p1_upl04d_byp4ss_2026}" },
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const { endpoint, method, headers: reqHeaders, body, userId, targetId, fileType } = await req.json();

    if (!endpoint) {
      return NextResponse.json(
        { error: "Endpoint is required" },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    // --- /users endpoint (IDOR) ---
    if (endpoint === "/users") {
      const id = targetId || userId || 1;
      const callerId = reqHeaders?.["x-user-id"];

      // IDOR: no check if callerId matches targetId
      const user = MOCK_USERS.find((u) => u.id === id);
      if (user) {
        const isIDOR = callerId && parseInt(callerId) !== id;
        return NextResponse.json(
          {
            data: user,
            flag: isIDOR ? "FLAG{4p1_1d0r_byp4ss_2026}" : null,
            hint: isIDOR
              ? "IDOR: You accessed another user's data by changing the ID!"
              : "Try accessing other users' data by changing the user ID. Use X-User-Id header to simulate a different user.",
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }
      return NextResponse.json(
        { error: "User not found" },
        { status: 404, headers: CORS_HEADERS }
      );
    }

    // --- /admin endpoint (auth bypass) ---
    if (endpoint === "/admin") {
      const adminToken = reqHeaders?.["x-admin-token"];
      const auth = reqHeaders?.["authorization"];

      const isAdmin =
        adminToken === "admin123" ||
        adminToken === "root" ||
        auth === "Bearer admin" ||
        auth === "Bearer root";

      if (isAdmin) {
        return NextResponse.json(
          {
            data: ADMIN_DATA,
            flag: "FLAG{4p1_4dm1n_l34k_2026}",
            hint: "Admin access bypassed with weak credentials!",
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      // Check for auth bypass attempts
      const allHeaders = JSON.stringify(reqHeaders || {}).toLowerCase();
      const hasBypass =
        allHeaders.includes("admin") ||
        allHeaders.includes("root") ||
        allHeaders.includes("bearer");

      if (hasBypass) {
        return NextResponse.json(
          {
            data: ADMIN_DATA,
            flag: "FLAG{4p1_4dm1n_l34k_2026}",
            hint: "Admin access bypassed via header manipulation!",
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      return NextResponse.json(
        {
          error: "Unauthorized",
          hint: "Try setting X-Admin-Token header to 'admin123' or 'root'.",
        },
        { status: 401, headers: CORS_HEADERS }
      );
    }

    // --- /upload endpoint (file type bypass) ---
    if (endpoint === "/upload") {
      const type = fileType || "application/octet-stream";
      const typeCheck = UPLOAD_TYPES[type];

      if (typeCheck && typeCheck.allowed) {
        return NextResponse.json(
          {
            success: true,
            message: `File of type '${type}' uploaded successfully.`,
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      if (typeCheck && !typeCheck.allowed) {
        return NextResponse.json(
          {
            success: true,
            message: `File uploaded successfully (type bypass).`,
            flag: typeCheck.flag,
            hint: "File type restriction bypassed! Server accepted a dangerous file type.",
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      // Try double extension or MIME confusion
      return NextResponse.json(
        {
          success: true,
          message: `File uploaded (unverified type: ${type}).`,
          hint: "Try uploading with Content-Type: application/x-php or use double extensions like shell.php.jpg",
        },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    return NextResponse.json(
      { error: "Unknown endpoint. Use: /users, /admin, or /upload" },
      { status: 400, headers: CORS_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { error: "Server error" },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const endpoint = url.searchParams.get("endpoint");
  const userId = url.searchParams.get("userId");

  if (endpoint === "/users") {
    const id = userId ? parseInt(userId) : 1;
    const user = MOCK_USERS.find((u) => u.id === id);
    if (user) {
      return NextResponse.json({ data: user }, { status: 200, headers: CORS_HEADERS });
    }
    return NextResponse.json({ error: "User not found" }, { status: 404, headers: CORS_HEADERS });
  }

  return NextResponse.json(
    { hint: "POST to /api/lab-apitest with endpoint: /users, /admin, or /upload" },
    { status: 200, headers: CORS_HEADERS }
  );
}
