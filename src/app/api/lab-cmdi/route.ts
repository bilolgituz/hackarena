import { NextRequest, NextResponse } from "next/server";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "http://localhost:8080",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const { input } = await req.json();
    if (!input || typeof input !== "string") {
      return NextResponse.json({ error: "Buyruq kiritilmadi" }, { status: 400, headers: CORS_HEADERS });
    }

    // Simulate command execution (educational lab - no real commands)
    const parts = input.split(/\s+/);
    const cmd = parts[0]?.toLowerCase();

    if (cmd === "ping") {
      const target = parts[1] || "127.0.0.1";
      return NextResponse.json({
        output: `PING ${target} (${target}) 56(84) bytes of data.\n64 bytes from ${target}: icmp_seq=1 ttl=64 time=0.028 ms\n64 bytes from ${target}: icmp_seq=2 ttl=64 time=0.031 ms\n\n--- ${target} ping statistics ---\n2 packets transmitted, 2 received, 0% packet loss, time 1002ms\nrtt min/avg/max/mdev = 0.028/0.030/0.031/0.001 ms`,
        success: true,
      }, { headers: CORS_HEADERS });
    }

    if (cmd === "ls") {
      return NextResponse.json({
        output: "flag.txt  secret.txt  users.txt  config.json  backup.tar.gz",
        success: true,
      }, { headers: CORS_HEADERS });
    }

    if (cmd === "cat") {
      const file = parts[1];
      if (file === "secret.txt") {
        return NextResponse.json({ output: "This is a secret file with sensitive information.\nHint: Try injecting commands via ping.", success: true }, { headers: CORS_HEADERS });
      }
      if (file === "flag.txt") {
        return NextResponse.json({ output: "Permission denied. You need root access to read flag.txt. Try command injection!", success: true }, { headers: CORS_HEADERS });
      }
      if (file) {
        return NextResponse.json({ output: `cat: ${file}: No such file or directory`, success: true }, { headers: CORS_HEADERS });
      }
      return NextResponse.json({ output: "cat: missing operand", success: true }, { headers: CORS_HEADERS });
    }

    // Default response for unrecognized commands
    return NextResponse.json({
      output: `bash: ${cmd || "namalum"}: command not found\n\nMavjud buyruqlar: ping, ls, cat`,
      success: true,
    }, { headers: CORS_HEADERS });

  } catch (error) {
    return NextResponse.json({ error: "Server xatosi" }, { status: 500, headers: CORS_HEADERS });
  }
}
