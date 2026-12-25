import { NextRequest } from "next/server";

export function getRequestMeta(req: NextRequest): { ip: string; userAgent: string } {
  const forwarded = req.headers.get("x-forwarded-for");
  const realIp = req.headers.get("x-real-ip");
  const ip = (forwarded?.split(",")[0]?.trim() || realIp || "unknown").slice(0, 100);
  const userAgent = (req.headers.get("user-agent") || "unknown").slice(0, 300);
  return { ip, userAgent };
}
