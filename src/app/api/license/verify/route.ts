import { NextRequest, NextResponse } from "next/server";
import { clearDeviceSessionCookie, getDeviceSession } from "@/lib/server/adminAuth";
import { ensureSchema, fetchBrandConfigFromDb, getSql, logAuditEvent } from "@/lib/server/db";
import { normalizeDeviceId } from "@/lib/server/licensing";
import { getRequestMeta } from "@/lib/server/requestInfo";

export const dynamic = "force-dynamic";

interface LicenseRow {
  id: string;
  customer_name: string;
  shop_name: string;
  device_id: string;
  secondary_device_id: string;
  max_devices: number;
  plan: "lifetime" | "yearly" | "monthly" | "trial";
  tier: "pro" | "personal";
  status: string;
  expires_at: string | null;
}

export async function POST(req: NextRequest) {
  const { ip, userAgent } = getRequestMeta(req);
  const devSession = getDeviceSession(req);
  if (!devSession) {
    return NextResponse.json({ active: false });
  }

  let bodyDeviceId = "";
  try {
    const body = (await req.json()) as { deviceId?: string };
    bodyDeviceId = normalizeDeviceId(body.deviceId || "");
  } catch {
    bodyDeviceId = "";
  }

  if (bodyDeviceId && bodyDeviceId !== devSession.did) {
    const res = NextResponse.json(
      { active: false, reason: "Device ID changed on this browser. Please re-activate." },
      { status: 403 }
    );
    clearDeviceSessionCookie(res);
    return res;
  }

  if (devSession.kind === "trial") {
    try {
      const brand = await fetchBrandConfigFromDb();
      if (!brand.enableTrialMode) {
        const res = NextResponse.json(
          { active: false, reason: "Free trial mode has been disabled by the administrator." },
          { status: 403 }
        );
        clearDeviceSessionCookie(res);
        return res;
      }
      return NextResponse.json({
        active: true,
        session: {
          username: "Free Trial",
          displayName: `${brand.brandName} Free Trial`,
          role: "trial",
          tier: "pro",
          maxDevices: 1,
          storageSuffix: `trial-${devSession.did.slice(-8).toLowerCase()}`,
          deviceId: devSession.did,
          plan: "trial",
          expiresAt: new Date(devSession.exp).toISOString(),
        },
      });
    } catch {
      return NextResponse.json({ active: false });
    }
  }

  if (!devSession.lid) {
    const res = NextResponse.json({ active: false });
    clearDeviceSessionCookie(res);
    return res;
  }

  try {
    await ensureSchema();
    const sql = getSql();
    const rows = (await sql`
      SELECT
        id, customer_name, shop_name, device_id, secondary_device_id,
        max_devices, plan, tier, status, expires_at
      FROM licenses
      WHERE id = ${devSession.lid}
      LIMIT 1
    `) as LicenseRow[];

    const lic = rows[0];
    if (!lic) {
      const res = NextResponse.json(
        { active: false, reason: "Your license was removed. Please contact support." },
        { status: 403 }
      );
      clearDeviceSessionCookie(res);
      return res;
    }

    const primaryDid = normalizeDeviceId(lic.device_id);
    const secondaryDid = normalizeDeviceId(lic.secondary_device_id || "");
    const maxDevices = Number(lic.max_devices) >= 2 ? 2 : 1;
    const isAuthorizedDevice =
      devSession.did === primaryDid || (maxDevices >= 2 && Boolean(secondaryDid) && devSession.did === secondaryDid);

    if (!isAuthorizedDevice) {
      await logAuditEvent({
        licenseId: lic.id,
        deviceId: devSession.did,
        eventType: "verify_revoked",
        detail: "Device ID no longer matches registered primary/secondary device",
        ip,
        userAgent,
      });
      const res = NextResponse.json(
        { active: false, reason: "This license was transferred to a different device." },
        { status: 403 }
      );
      clearDeviceSessionCookie(res);
      return res;
    }

    if (lic.status === "temp_blocked") {
      await logAuditEvent({
        licenseId: lic.id,
        deviceId: devSession.did,
        eventType: "verify_blocked",
        detail: "Locked out temporarily blocked multi-device license",
        ip,
        userAgent,
      });
      const res = NextResponse.json(
        {
          active: false,
          reason:
            "This license is temporarily blocked due to multi-device use. Contact support on WhatsApp to unblock or upgrade to 2 devices (+50%).",
        },
        { status: 403 }
      );
      clearDeviceSessionCookie(res);
      return res;
    }

    if (lic.status === "revoked") {
      await logAuditEvent({
        licenseId: lic.id,
        deviceId: devSession.did,
        eventType: "verify_revoked",
        detail: "Locked out revoked license",
        ip,
        userAgent,
      });
      const res = NextResponse.json(
        { active: false, reason: "Your license has been revoked. Contact support on WhatsApp." },
        { status: 403 }
      );
      clearDeviceSessionCookie(res);
      return res;
    }

    if (lic.expires_at && new Date(lic.expires_at).getTime() < Date.now()) {
      await sql`
        UPDATE licenses SET status = 'expired', updated_at = NOW() WHERE id = ${lic.id}
      `;
      await logAuditEvent({
        licenseId: lic.id,
        deviceId: devSession.did,
        eventType: "verify_expired",
        detail: "Locked out expired license",
        ip,
        userAgent,
      });
      const res = NextResponse.json(
        { active: false, reason: "Your license has expired. Contact support to renew." },
        { status: 403 }
      );
      clearDeviceSessionCookie(res);
      return res;
    }

    await sql`
      UPDATE licenses
      SET last_seen_at = NOW(), last_ip = ${ip}, last_user_agent = ${userAgent}
      WHERE id = ${lic.id}
    `;

    return NextResponse.json({
      active: true,
      session: {
        username: lic.shop_name || lic.customer_name,
        displayName: lic.shop_name ? `${lic.shop_name} (${lic.customer_name})` : lic.customer_name,
        role: lic.plan === "trial" ? "trial" : "full",
        tier: lic.tier === "personal" ? "personal" : "pro",
        maxDevices,
        storageSuffix: lic.id.toLowerCase(),
        deviceId: devSession.did,
        plan: lic.plan,
        expiresAt: lic.expires_at,
        licenseId: lic.id,
      },
    });
  } catch (err) {
    console.error("Verify error:", err);
    return NextResponse.json({ active: false, transient: true }, { status: 500 });
  }
}
