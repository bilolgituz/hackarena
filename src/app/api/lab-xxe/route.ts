import { NextRequest, NextResponse } from "next/server";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const MOCK_FILES: Record<string, string> = {
  "/etc/passwd": "root:x:0:0:root:/root:/bin/bash\ndaemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin",
  "/etc/hostname": "hackarena-xxe-server",
  "flag.txt": "FLAG{xxe_f1l3_r34d_2026}",
  "/app/config.json": '{"db_password":"s3cr3t","api_key":"ak_xxx_123","debug":true}',
  "/proc/self/environ": "PATH=/usr/local/bin\nUSER=root\nHOME=/root",
};

function detectXXE(xml: string): { detected: boolean; type: string | null; fileRead: string | null } {
  const lower = xml.toLowerCase();

  // Check for ENTITY declarations
  if (lower.includes("<!entity") || lower.includes("<!entity ")) {
    // File read via SYSTEM entity
    if (lower.includes("system") || lower.includes("file://") || lower.includes("expect://")) {
      let fileRead: string | null = null;
      for (const [path, content] of Object.entries(MOCK_FILES)) {
        if (lower.includes(path.toLowerCase()) || lower.includes(path.replace(/^\//, "").toLowerCase())) {
          fileRead = content;
          break;
        }
      }
      if (!fileRead) {
        fileRead = MOCK_FILES["flag.txt"];
      }
      return { detected: true, type: "file_read", fileRead };
    }

    // SSRF via entity
    if (lower.includes("http://") || lower.includes("https://")) {
      return { detected: true, type: "ssrf", fileRead: null };
    }

    return { detected: true, type: "entity", fileRead: null };
  }

  // Check for XXE in DOCTYPE
  if (lower.includes("<!doctype")) {
    if (lower.includes("<!entity")) {
      return { detected: true, type: "doctype_entity", fileRead: null };
    }
  }

  // Check for parameter entities
  if (lower.includes("%") && lower.includes("entity")) {
    return { detected: true, type: "parameter_entity", fileRead: null };
  }

  return { detected: false, type: null, fileRead: null };
}

function parseSimpleXML(xml: string): Record<string, any> {
  // Simple XML parser for educational purposes
  const result: Record<string, any> = {};

  // Extract tags
  const tagRegex = /<(\w+)>([^<]*)<\/\1>/g;
  let match;
  while ((match = tagRegex.exec(xml)) !== null) {
    const [, tag, value] = match;
    result[tag] = value;
  }

  // Check for ENTITY declarations
  const entityRegex = /<!ENTITY\s+(\w+)\s+"([^"]*)"/g;
  const entities: Record<string, string> = {};
  while ((match = entityRegex.exec(xml)) !== null) {
    const [, name, value] = match;
    entities[name] = value;
  }

  if (Object.keys(entities).length > 0) {
    result._entities = entities;

    // Replace entity references in result
    for (const [name, value] of Object.entries(entities)) {
      for (const key of Object.keys(result)) {
        if (typeof result[key] === "string" && result[key].includes(`&${name};`)) {
          result[key] = result[key].replace(new RegExp(`&${name};`, "g"), value);
        }
      }
    }
  }

  return result;
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const { xml } = await req.json();

    if (!xml || typeof xml !== "string") {
      return NextResponse.json(
        { error: "XML content is required" },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const xxe = detectXXE(xml);

    if (xxe.detected) {
      const parsed = parseSimpleXML(xml);

      if (xxe.type === "file_read" && xxe.fileRead) {
        return NextResponse.json(
          {
            success: true,
            parsed,
            xxeDetected: true,
            type: xxe.type,
            fileContent: xxe.fileRead,
            flag: "FLAG{xxe_f1l3_r34d_2026}",
            hint: "XXE file read successful! External entities can read local files.",
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      if (xxe.type === "ssrf") {
        return NextResponse.json(
          {
            success: true,
            parsed,
            xxeDetected: true,
            type: xxe.type,
            flag: "FLAG{xxe_ssr3_2026}",
            hint: "XXE SSRF detected! External entities can make HTTP requests.",
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      return NextResponse.json(
        {
          success: true,
          parsed,
          xxeDetected: true,
          type: xxe.type,
          hint: `XXE ${xxe.type} detected. Try reading files with SYSTEM entity.`,
        },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    // Normal XML parsing
    const parsed = parseSimpleXML(xml);
    return NextResponse.json(
      {
        success: true,
        parsed,
        xxeDetected: false,
        hint: "XML parsed normally. Try adding an ENTITY declaration: <!ENTITY xxe SYSTEM 'file:///flag.txt'>",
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
