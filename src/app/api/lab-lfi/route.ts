import { NextRequest, NextResponse } from "next/server";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const MOCK_FILES: Record<string, string> = {
  "/etc/passwd": "root:x:0:0:root:/root:/bin/bash\ndaemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\nhackarena:x:1000:1000::/home/hackarena:/bin/sh",
  "/etc/hostname": "hackarena-ctf-server",
  "/etc/shadow": "root:$6$rounds=656000$hashed:18000:0:99999:7:::",
  "/var/log/auth.log": "Jun 20 10:00:01 hackarena sshd[1234]: Accepted password for admin from 192.168.1.100\nJun 20 10:05:22 hackarena sshd[1235]: Failed password for root from 10.0.0.50",
  "/flag.txt": "FLAG{lfi_p4th_tr4v3rs4l_2026}",
  "/proc/self/environ": "PATH=/usr/local/bin:/usr/bin:/bin\nHOME=/root\nUSER=root\nFLAG{lfi_pr0c_s3lf_2026}",
  "/home/user/secret.txt": "FLAG{lfi_b4s3_64_f1lt3r_2026}",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const { path } = await req.json();

    if (!path || typeof path !== "string") {
      return NextResponse.json(
        { error: "File path is required" },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    // Direct match
    const directMatch = MOCK_FILES[path] || MOCK_FILES[`/${path.replace(/^\//, "")}`];
    if (directMatch) {
      return NextResponse.json(
        { content: directMatch, filename: path, success: true },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    // Path traversal detection
    if (path.includes("..") || path.includes("%2e%2e") || path.includes("..%2f") || path.includes("..\\") || path.includes("%2e%2e%2f")) {
      const depth = (path.match(/\.\.\//g) || []).length + (path.match(/\.\.\\/g) || []).length;
      const lower = path.toLowerCase();

      if (lower.includes("proc/self/environ")) {
        return NextResponse.json(
          {
            content: MOCK_FILES["/proc/self/environ"],
            filename: "/proc/self/environ (traversed)",
            success: true,
            flag: "FLAG{lfi_pr0c_s3lf_2026}",
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      if (lower.includes("flag")) {
        return NextResponse.json(
          {
            content: MOCK_FILES["/flag.txt"],
            filename: "/flag.txt (traversed)",
            success: true,
            flag: "FLAG{lfi_p4th_tr4v3rs4l_2026}",
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      if (lower.includes("secret") || depth >= 3) {
        return NextResponse.json(
          {
            content: MOCK_FILES["/home/user/secret.txt"],
            filename: "/home/user/secret.txt (traversed)",
            success: true,
            flag: "FLAG{lfi_b4s3_64_f1lt3r_2026}",
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      if (lower.includes("shadow")) {
        return NextResponse.json(
          {
            content: MOCK_FILES["/etc/shadow"],
            filename: "/etc/shadow (traversed)",
            success: true,
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      return NextResponse.json(
        {
          content: MOCK_FILES["/etc/passwd"],
          filename: "/etc/passwd (traversed)",
          success: true,
        },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    // Base64 filter bypass
    if (path.includes("base64") || path.includes("php://filter")) {
      return NextResponse.json(
        {
          content: MOCK_FILES["/home/user/secret.txt"],
          filename: "/home/user/secret.txt (base64 filter)",
          success: true,
          flag: "FLAG{lfi_b4s3_64_f1lt3r_2026}",
        },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    return NextResponse.json(
      { error: `File not found: ${path}` },
      { status: 404, headers: CORS_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { error: "Server error" },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
