import { NextRequest, NextResponse } from "next/server";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const FILE_SYSTEM: Record<string, string> = {
  "flag.txt": "FLAG{cmd1_1nj3ct10n_sh3ll_2026}",
  "secret.txt": "This file contains sensitive credentials.\nadmin:$2b$10$hashed_password_here\nDB_PASSWORD=s3cret_p4ss",
  "users.txt": "root\nadmin\nwww-data\njohn\njane",
  "config.json": '{"app":"HackArena","version":"2.0","debug":false,"db":{"host":"localhost","port":5432}}',
  "backup.tar.gz": "[binary data - 2.4MB]",
};

function detectInjection(input: string): { injected: boolean; commands: string[]; flag: string | null } {
  const separators = [";", "|", "&&", "||", "$(", "`", "${"];
  const commands: string[] = [];

  for (const sep of separators) {
    if (input.includes(sep)) {
      const parts = input.split(sep).filter((p) => p.trim());
      for (const part of parts) {
        const trimmed = part.replace(/[)`$]/g, "").trim();
        if (trimmed) commands.push(trimmed);
      }
    }
  }

  const hasFlag =
    input.includes("cat flag.txt") ||
    input.includes("cat secret.txt") ||
    input.includes("cat /flag.txt");

  const hasPipe = input.includes("|");

  let flag: string | null = null;
  if (hasFlag && commands.length > 1) {
    flag = hasPipe ? "FLAG{cmd1_pip3_r3d1r3ct_2026}" : "FLAG{cmd1_1nj3ct10n_sh3ll_2026}";
  }

  return { injected: commands.length > 1, commands, flag };
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const { input } = await req.json();

    if (!input || typeof input !== "string") {
      return NextResponse.json(
        { error: "Command is required" },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const injection = detectInjection(input);
    const parts = input.split(/[;|&`$()]+/).map((s: string) => s.trim()).filter(Boolean);
    const firstPart = parts[0] || "";
    const cmdParts = firstPart.split(/\s+/);
    const cmd = cmdParts[0]?.toLowerCase();

    let output = "";

    if (injection.injected) {
      const outputs: string[] = [];
      for (const command of injection.commands) {
        const cParts = command.split(/\s+/);
        const c = cParts[0]?.toLowerCase();
        const arg = cParts.slice(1).join(" ");

        if (c === "ping") {
          const target = arg || "127.0.0.1";
          outputs.push(
            `PING ${target} (${target}) 56(84) bytes of data.\n64 bytes from ${target}: icmp_seq=1 ttl=64 time=0.028 ms\n\n--- ${target} ping statistics ---\n1 packets transmitted, 1 received, 0% packet loss`
          );
        } else if (c === "ls") {
          outputs.push(Object.keys(FILE_SYSTEM).join("  "));
        } else if (c === "cat") {
          const file = arg.split("/").pop() || "";
          if (FILE_SYSTEM[file]) {
            outputs.push(FILE_SYSTEM[file]);
          } else {
            outputs.push(`cat: ${arg}: No such file or directory`);
          }
        } else if (c === "id") {
          outputs.push("uid=33(www-data) gid=33(www-data) groups=33(www-data)");
        } else if (c === "whoami") {
          outputs.push("www-data");
        } else {
          outputs.push(`${c}: command executed`);
        }
      }
      output = outputs.join("\n---\n");
    } else {
      if (cmd === "ping") {
        const target = cmdParts[1] || "127.0.0.1";
        output = `PING ${target} (${target}) 56(84) bytes of data.\n64 bytes from ${target}: icmp_seq=1 ttl=64 time=0.028 ms\n64 bytes from ${target}: icmp_seq=2 ttl=64 time=0.031 ms\n\n--- ${target} ping statistics ---\n2 packets transmitted, 2 received, 0% packet loss, time 1002ms\nrtt min/avg/max/mdev = 0.028/0.030/0.031/0.001 ms`;
      } else if (cmd === "ls") {
        output = Object.keys(FILE_SYSTEM).join("  ");
      } else if (cmd === "cat") {
        const file = (cmdParts[1] || "").split("/").pop() || "";
        if (FILE_SYSTEM[file]) {
          output = FILE_SYSTEM[file];
        } else {
          output = `cat: ${cmdParts[1] || ""}: No such file or directory`;
        }
      } else {
        output = `bash: ${cmd || "unknown"}: command not found\n\nAvailable commands: ping, ls, cat\nHint: Try chaining commands with ; or |`;
      }
    }

    return NextResponse.json(
      {
        input,
        output,
        injectionDetected: injection.injected,
        flag: injection.flag,
        hint: injection.flag
          ? "Command injection successful!"
          : "Try injecting a second command using ; or | (e.g., ping 127.0.0.1; cat flag.txt)",
      },
      { status: 200, headers: CORS_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { error: "Server error" },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
