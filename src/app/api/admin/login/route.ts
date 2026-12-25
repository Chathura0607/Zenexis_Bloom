import { NextRequest, NextResponse } from "next/server";
import { setAdminSessionCookie, verifyAdminCredentials } from "@/lib/server/adminAuth";
import { logAuditEvent } from "@/lib/server/db";
import { getRequestMeta } from "@/lib/server/requestInfo";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const { ip, userAgent } = getRequestMeta(req);
  try {
    const body = (await req.json()) as { username?: string; password?: string };
    const username = (body.username || "").trim();
    const password = body.password || "";

    if (!username || !password) {
      return NextResponse.json({ error: "Username and password are required." }, { status: 400 });
    }

    const ok = verifyAdminCredentials(username, password);
    if (!ok) {
      await logAuditEvent({
        eventType: "admin_login_fail",
        detail: `Failed admin login for "${username}"`,
        ip,
        userAgent,
      });
      return NextResponse.json({ error: "Invalid admin credentials." }, { status: 401 });
    }

    await logAuditEvent({
      eventType: "admin_login_ok",
      detail: `Admin "${username}" signed in`,
      ip,
      userAgent,
    });

    const res = NextResponse.json({ ok: true, username });
    setAdminSessionCookie(res, username);
    return res;
  } catch (err) {
    console.error("Admin login error:", err);
    return NextResponse.json(
      { error: "Admin auth is not configured on the server. Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET." },
      { status: 500 }
    );
  }
}
