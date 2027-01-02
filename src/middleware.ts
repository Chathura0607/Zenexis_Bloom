import { NextRequest, NextResponse } from "next/server";

// Best-effort per-instance sliding window limiter (for global DDoS/WAF limits, pair with Vercel Firewall).
const buckets = new Map<string, number[]>();

const RATE_RULES: { prefix: string; max: number; windowMs: number }[] = [
  { prefix: "/api/admin/login", max: 12, windowMs: 60_000 },
  { prefix: "/api/license/activate", max: 15, windowMs: 60_000 },
  { prefix: "/api/license/trial", max: 15, windowMs: 60_000 },
  { prefix: "/api/license/verify", max: 60, windowMs: 60_000 },
];

const BLOCKED_SCRAPER_UA =
  /httrack|sitesucker|webcopier|teleport pro|scrapy|sqlmap|nikto|masscan|zgrab|dirbuster/i;

function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

function isRateLimited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const prev = buckets.get(key) || [];
  const fresh = prev.filter((ts) => now - ts < windowMs);
  if (fresh.length >= max) {
    buckets.set(key, fresh);
    return true;
  }
  fresh.push(now);
  buckets.set(key, fresh);

  // Periodic lightweight cleanup to keep memory bounded
  if (buckets.size > 2000) {
    for (const [k, list] of buckets.entries()) {
      const alive = list.filter((ts) => now - ts < windowMs);
      if (alive.length === 0) buckets.delete(k);
      else buckets.set(k, alive);
    }
  }
  return false;
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const ua = req.headers.get("user-agent") || "";

  // Reject obvious site-ripping / scanning tools across app & API routes
  if (ua && BLOCKED_SCRAPER_UA.test(ua)) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  if (pathname.startsWith("/api/")) {
    const method = req.method.toUpperCase();

    // Cross-site request guard for mutating API routes
    if (method === "POST" || method === "PUT" || method === "PATCH" || method === "DELETE") {
      const secFetchSite = req.headers.get("sec-fetch-site");
      if (secFetchSite && secFetchSite === "cross-site") {
        return NextResponse.json({ error: "Cross-site requests are not allowed." }, { status: 403 });
      }

      const origin = req.headers.get("origin");
      if (origin) {
        try {
          const originHost = new URL(origin).host.toLowerCase();
          const reqHost = (req.headers.get("x-forwarded-host") || req.headers.get("host") || "").toLowerCase();
          if (reqHost && originHost !== reqHost) {
            return NextResponse.json({ error: "Origin mismatch." }, { status: 403 });
          }
        } catch {
          return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
        }
      }
    }

    // Rate limiting for auth & licensing routes
    const rule = RATE_RULES.find((r) => pathname.startsWith(r.prefix));
    if (rule) {
      const ip = getClientIp(req);
      if (isRateLimited(`${rule.prefix}:${ip}`, rule.max, rule.windowMs)) {
        return NextResponse.json(
          { error: "Too many requests. Please wait a minute and try again." },
          { status: 429, headers: { "Retry-After": "60" } }
        );
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
