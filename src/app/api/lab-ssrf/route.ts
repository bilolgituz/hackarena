import { NextRequest, NextResponse } from "next/server";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const INTERNAL_URLS: Record<string, string> = {
  "http://localhost:8080/admin": '{"status":"ok","flag":"FLAG{ssrf_1nt3rn4l_2026}","users":["admin","root"]}',
  "http://localhost:3000/api/users": '[{"id":1,"name":"Admin","email":"[email protected]"},{"id":2,"name":"User","email":"[email protected]"}]',
  "http://127.0.0.1:80/internal/config": '{"database":"mongodb://localhost:27017","secret_key":"s3cr3t_k3y","debug":true}',
  "http://169.254.169.254/latest/meta-data/": "ami-id\nhostname\ninstance-id\ninstance-type\nlocal-ipv4\npublic-keys/0/",
  "http://169.254.169.254/latest/meta-data/iam/security-credentials/": "FLAG{ssrf_cl0ud_m3t4d4t4_2026}",
  "http://169.254.169.254/latest/meta-data/iam/security-credentials/admin-role": '{"Code":"Success","AccessKey":"AKIAIOSFODNN7EXAMPLE","SecretKey":"wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"}',
};

const OPEN_PORTS: Record<number, string> = {
  22: "SSH - OpenSSH 8.9",
  80: "HTTP - nginx 1.18",
  443: "HTTPS - nginx 1.18",
  3306: "MySQL 8.0",
  5432: "PostgreSQL 14",
  8080: "HTTP - Apache Tomcat",
  27017: "MongoDB 6.0",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const { url, action } = await req.json();

    if (!action) {
      return NextResponse.json(
        { error: "Action is required" },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    // --- FETCH action ---
    if (action === "fetch") {
      if (!url) {
        return NextResponse.json(
          { error: "URL is required for fetch action" },
          { status: 400, headers: CORS_HEADERS }
        );
      }

      const normalizedUrl = url.replace(/\/+$/, "");

      // Check for internal/metadata URLs
      for (const [internalUrl, response] of Object.entries(INTERNAL_URLS)) {
        if (
          normalizedUrl === internalUrl ||
          normalizedUrl.includes("localhost") ||
          normalizedUrl.includes("127.0.0.1") ||
          normalizedUrl.includes("169.254.169.254") ||
          normalizedUrl.includes("0.0.0.0")
        ) {
          const isMetadata = normalizedUrl.includes("169.254.169.254");
          return NextResponse.json(
            {
              success: true,
              url: normalizedUrl,
              response,
              flag: isMetadata ? "FLAG{ssrf_cl0ud_m3t4d4t4_2026}" : "FLAG{ssrf_1nt3rn4l_2026}",
              hint: isMetadata
                ? "Cloud metadata endpoint accessed! This is a critical SSRF vulnerability."
                : "Internal URL accessed via SSRF! The server fetched an internal resource.",
            },
            { status: 200, headers: CORS_HEADERS }
          );
        }
      }

      // External URL simulation
      return NextResponse.json(
        {
          success: true,
          url: normalizedUrl,
          response: `<html><body><h1>Page from ${normalizedUrl}</h1><p>This is simulated content.</p></body></html>`,
          hint: "External URL fetched. Try internal URLs like http://localhost:8080/admin or http://169.254.169.254/latest/meta-data/",
        },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    // --- SCAN action ---
    if (action === "scan") {
      const target = url || "127.0.0.1";
      const openPorts = Object.entries(OPEN_PORTS).map(([port, service]) => ({
        port: parseInt(port),
        service,
        state: "open",
      }));

      return NextResponse.json(
        {
          target,
          ports: openPorts,
          flag: "FLAG{ssrf_1nt3rn4l_2026}",
          hint: "Port scan via SSRF completed. Internal services are exposed.",
        },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    // --- METADATA action ---
    if (action === "metadata") {
      const metadata = {
        "ami-id": "ami-0123456789abcdef0",
        "hostname": "ip-10-0-1-100.ec2.internal",
        "instance-id": "i-0123456789abcdef0",
        "instance-type": "t3.medium",
        "local-ipv4": "10.0.1.100",
        "public-ipv4": "54.123.45.67",
        "iamRole": {
          "Code": "Success",
          "AccessKey": "AKIAIOSFODNN7EXAMPLE",
          "SecretKey": "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
          "Token": "FwoGZXIvYXdzEBYaDJ3ExampleSessionToken",
        },
      };

      return NextResponse.json(
        {
          metadata,
          flag: "FLAG{ssrf_cl0ud_m3t4d4t4_2026}",
          hint: "Cloud metadata exposed! Instance credentials can be used for privilege escalation.",
        },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    return NextResponse.json(
      { error: "Unknown action. Use: fetch, scan, or metadata" },
      { status: 400, headers: CORS_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { error: "Server error" },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
