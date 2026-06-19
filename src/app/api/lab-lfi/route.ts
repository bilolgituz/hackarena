import { NextRequest, NextResponse } from "next/server";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "http://localhost:8080",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const MOCK_FILES: Record<string, string> = {
  "/etc/passwd": "root:x:0:0:root:/root:/bin/bash\ndaemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\nflag_user:x:1000:1000::/home/flag_user:/bin/sh",
  "/etc/hostname": "hackarena-server",
  "/var/log/auth.log": "Jun 19 10:00:01 hackarena sshd[1234]: Accepted password for admin from 192.168.1.100",
  "/flag.txt": "FLAG{lfi_b4s1c_p4th_tr4v3rs4l}",
  "/home/user/secret.txt": "FLAG{lfi2rce_1s_p0w3rful}",
  "flag.txt": "FLAG{lfi_b4s1c_p4th_tr4v3rs4l}",
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const { path } = await req.json();
    if (!path || typeof path !== "string") {
      return NextResponse.json({ error: "Fayl yo'li kiritilmadi" }, { status: 400, headers: CORS_HEADERS });
    }

    // Check if direct match exists first (for exact paths like /etc/passwd)
    const directMatch = MOCK_FILES[path] || MOCK_FILES[`/${path.replace(/^\//, '')}`];
    if (directMatch) {
      return NextResponse.json({
        content: directMatch,
        filename: path,
        success: true,
      }, { headers: CORS_HEADERS });
    }

    // Path traversal: check if the input contains ../ patterns
    // Simulate that traversal resolves to different files based on depth
    if (path.includes("..") || path.includes("%2e%2e")) {
      // Count traversal depth to determine which file is reached
      const depth = (path.match(/\.\.\//g) || []).length;
      const lowerPath = path.toLowerCase();
      
      if (lowerPath.includes("flag")) {
        return NextResponse.json({
          content: MOCK_FILES["/flag.txt"],
          filename: "/flag.txt (traversed)",
          success: true,
        }, { headers: CORS_HEADERS });
      }
      if (lowerPath.includes("secret") || depth >= 3) {
        return NextResponse.json({
          content: MOCK_FILES["/home/user/secret.txt"],
          filename: "/home/user/secret.txt (traversed)",
          success: true,
        }, { headers: CORS_HEADERS });
      }
      // Default traversal result
      return NextResponse.json({
        content: MOCK_FILES["/etc/passwd"],
        filename: "/etc/passwd (traversed)",
        success: true,
      }, { headers: CORS_HEADERS });
    }

    // Try as relative path
    const relMatch = MOCK_FILES[path.replace(/^\//, "")];
    if (relMatch) {
      return NextResponse.json({
        content: relMatch,
        filename: path,
        success: true,
      }, { headers: CORS_HEADERS });
    }

    return NextResponse.json({
      error: `Fayl topilmadi: ${path}`,
    }, { status: 404, headers: CORS_HEADERS });

  } catch (error) {
    return NextResponse.json({ error: "Server xatosi" }, { status: 500, headers: CORS_HEADERS });
  }
}
