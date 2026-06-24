import { NextRequest, NextResponse } from "next/server";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const SSTI_CONFIG = {
  app: "HackArena CTF",
  version: "2.0.0",
  debug: true,
  secret_key: "s3cr3t_k3y_2026",
  database_url: "postgresql://admin:p4ssw0rd@localhost:5432/hackarena",
};

function detectSSTI(template: string): { detected: boolean; type: string | null } {
  const lower = template.toLowerCase();

  // Math bypass
  if (lower.includes("{{7*7}}") || lower.includes("${7*7}") || lower.includes("<%= 7*7 %>")) {
    return { detected: true, type: "math" };
  }

  // Config leak
  if (
    lower.includes("{{config}}") ||
    lower.includes("{{config.") ||
    lower.includes("${config") ||
    lower.includes("self.config")
  ) {
    return { detected: true, type: "config" };
  }

  // MRO / class hierarchy
  if (
    lower.includes("__mro__") ||
    lower.includes("__class__") ||
    lower.includes("__subclasses__") ||
    lower.includes("__bases__")
  ) {
    return { detected: true, type: "rce" };
  }

  // Jinja2 / Twig / general template patterns
  if (lower.includes("{{") && lower.includes("}}")) {
    if (lower.includes("include") || lower.includes("import") || lower.includes("render")) {
      return { detected: true, type: "template" };
    }
    return { detected: true, type: "expression" };
  }

  if (lower.includes("${") && lower.includes("}")) {
    return { detected: true, type: "expression" };
  }

  return { detected: false, type: null };
}

function evaluateTemplate(template: string): string {
  // Simple math expression evaluator for SSTI simulation
  const mathMatch = template.match(/\{\{(\d+\s*[\+\-\*\/\%]\s*\d+)\}\}/);
  if (mathMatch) {
    try {
      const result = Function(`"use strict"; return (${mathMatch[1]})`)();
      return template.replace(mathMatch[0], String(result));
    } catch {
      return template;
    }
  }
  return template;
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const { template, context } = await req.json();

    if (!template || typeof template !== "string") {
      return NextResponse.json(
        { error: "Template string is required" },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const ssti = detectSSTI(template);

    if (ssti.detected) {
      if (ssti.type === "math") {
        const result = evaluateTemplate(template);
        return NextResponse.json(
          {
            rendered: result,
            sstiDetected: true,
            type: ssti.type,
            flag: "FLAG{sst1_m4th_byp4ss_2026}",
            hint: "Math expression evaluated! SSTI confirmed. Try accessing config or class hierarchy.",
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      if (ssti.type === "config") {
        return NextResponse.json(
          {
            rendered: JSON.stringify(SSTI_CONFIG),
            config: SSTI_CONFIG,
            sstiDetected: true,
            type: ssti.type,
            flag: "FLAG{sst1_c0nf1g_l34k_2026}",
            hint: "Config leaked! The server's configuration is exposed.",
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      if (ssti.type === "rce") {
        return NextResponse.json(
          {
            rendered: "Class hierarchy: object > Request > Response > ... > os._wrap_close",
            sstiDetected: true,
            type: ssti.type,
            flag: "FLAG{sst1_m4th_byp4ss_2026}",
            hint: "RCE via class hierarchy! You can access internal Python classes.",
            mro: ["object", "Request", "Response", "ModuleType", "FunctionType", "os._wrap_close"],
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      return NextResponse.json(
        {
          rendered: `Template expression detected: ${template}`,
          sstiDetected: true,
          type: ssti.type,
          hint: "SSTI detected. Try {{7*7}} for math bypass or {{config}} for config leak.",
        },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    // Normal template rendering
    const rendered = template
      .replace(/\{\{name\}\}/g, context?.name || "Guest")
      .replace(/\{\{app\}\}/g, SSTI_CONFIG.app)
      .replace(/\{\{version\}\}/g, SSTI_CONFIG.version);

    return NextResponse.json(
      {
        rendered,
        sstiDetected: false,
        hint: "Template rendered normally. Try SSTI payloads like {{7*7}}, {{config}}, or {{self.__class__.__mro__}}",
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
