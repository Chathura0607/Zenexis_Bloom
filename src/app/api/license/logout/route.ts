import { NextResponse } from "next/server";
import { clearDeviceSessionCookie } from "@/lib/server/adminAuth";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  clearDeviceSessionCookie(res);
  return res;
}
