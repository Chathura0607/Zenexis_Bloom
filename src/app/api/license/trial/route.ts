import { NextRequest, NextResponse } from "next/server";
import { setDeviceSessionCookie } from "@/lib/server/adminAuth";
import { fetchBrandConfigFromDb, logAuditEvent } from "@/lib/server/db";
import { normalizeDeviceId } from "@/lib/server/licensing";
import { getRequestMeta } from "@/lib/server/requestInfo";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const { ip, userAgent } = getRequestMeta(req);
  try {
    const body = (await req.json()) as { deviceId?: string };
    const deviceId = normalizeDeviceId(body.deviceId || "");
    if (!deviceId) {
      return NextResponse.json({ error: "Device ID is required." }, { status: 400 });
    }

    const brand = await fetchBrandConfigFromDb();
    if (!brand.enableTrialMode) {
      return NextResponse.json({ error: "Free trial mode is currently disabled." }, { status: 403 });
    }

    await logAuditEvent({
      deviceId,
      eventType: "trial_start",
      detail: "Started free trial demo session",
      ip,
      userAgent,
    });

    const maxAgeSec = 24 * 60 * 60;
    const res = NextResponse.json({
      ok: true,
      session: {
        username: "Free Trial",
        displayName: `${brand.brandName} Free Trial`,
        role: "trial",
        storageSuffix: `trial-${deviceId.slice(-8).toLowerCase()}`,
        deviceId,
        plan: "trial",
        expiresAt: new Date(Date.now() + maxAgeSec * 1000).toISOString(),
      },
    });
    setDeviceSessionCookie(res, { kind: "trial", did: deviceId }, maxAgeSec);
    return res;
  } catch (err) {
    console.error("Trial start error:", err);
    return NextResponse.json({ error: "Could not start trial session." }, { status: 500 });
  }
}
