import { NextRequest, NextResponse } from "next/server";
import { ensureSchema, getSql, logAuditEvent } from "@/lib/server/db";
import { normalizeDeviceId, verifyLicenseCode } from "@/lib/server/licensing";
import { setDeviceSessionCookie } from "@/lib/server/adminAuth";
import { getRequestMeta } from "@/lib/server/requestInfo";

export const dynamic = "force-dynamic";

interface LicenseDbRow {
  id: string;
  customer_name: string;
  shop_name: string;
  device_id: string;
  plan: "lifetime" | "yearly" | "monthly" | "trial";
  status: string;
  activation_code: string;
  expires_at: string | null;
}

export async function POST(req: NextRequest) {
  const { ip, userAgent } = getRequestMeta(req);
  try {
    const body = (await req.json()) as { deviceId?: string; activationCode?: string };
    const deviceId = normalizeDeviceId(body.deviceId || "");
    const rawCode = (body.activationCode || "").replace(/\s+/g, "");

    if (!deviceId) {
      return NextResponse.json({ error: "Device ID is required." }, { status: 400 });
    }
    if (!rawCode) {
      return NextResponse.json({ error: "Please paste your activation code." }, { status: 400 });
    }

    const verified = verifyLicenseCode(rawCode, deviceId);
    if (!verified.ok) {
      await logAuditEvent({
        deviceId,
        eventType: "activate_fail",
        detail: `${verified.code}: ${verified.error}`,
        ip,
        userAgent,
      });
      return NextResponse.json({ error: verified.error }, { status: 400 });
    }

    await ensureSchema();
    const sql = getSql();
    const rows = (await sql`
      SELECT id, customer_name, shop_name, device_id, plan, status, activation_code, expires_at
      FROM licenses
      WHERE id = ${verified.payload.lid}
      LIMIT 1
    `) as LicenseDbRow[];

    const lic = rows[0];
    if (!lic) {
      await logAuditEvent({
        licenseId: verified.payload.lid,
        deviceId,
        eventType: "activate_fail",
        detail: "License record not found in database",
        ip,
        userAgent,
      });
      return NextResponse.json({ error: "Invalid license record." }, { status: 404 });
    }

    if (normalizeDeviceId(lic.device_id) !== deviceId) {
      await logAuditEvent({
        licenseId: lic.id,
        deviceId,
        eventType: "activate_fail",
        detail: `Device mismatch: license transferred or bound to ${lic.device_id}`,
        ip,
        userAgent,
      });
      return NextResponse.json(
        { error: "This license has been transferred or bound to another Device ID." },
        { status: 403 }
      );
    }

    if (lic.activation_code.replace(/\s+/g, "") !== rawCode) {
      await logAuditEvent({
        licenseId: lic.id,
        deviceId,
        eventType: "activate_fail",
        detail: "Superseded or regenerated activation code used",
        ip,
        userAgent,
      });
      return NextResponse.json(
        { error: "This activation code has been replaced. Please request your latest code." },
        { status: 403 }
      );
    }

    if (lic.status === "revoked") {
      await logAuditEvent({
        licenseId: lic.id,
        deviceId,
        eventType: "activate_fail",
        detail: "Attempted activation of revoked license",
        ip,
        userAgent,
      });
      return NextResponse.json(
        { error: "This license has been revoked. Contact support on WhatsApp." },
        { status: 403 }
      );
    }

    if (lic.expires_at && new Date(lic.expires_at).getTime() < Date.now()) {
      await sql`
        UPDATE licenses SET status = 'expired', updated_at = NOW() WHERE id = ${lic.id}
      `;
      await logAuditEvent({
        licenseId: lic.id,
        deviceId,
        eventType: "activate_fail",
        detail: "Attempted activation of expired license",
        ip,
        userAgent,
      });
      return NextResponse.json(
        { error: "This license has expired. Contact support to renew." },
        { status: 403 }
      );
    }

    await sql`
      UPDATE licenses
      SET
        activated_at = COALESCE(activated_at, NOW()),
        last_seen_at = NOW(),
        activation_count = activation_count + 1,
        last_ip = ${ip},
        last_user_agent = ${userAgent},
        status = 'active',
        updated_at = NOW()
      WHERE id = ${lic.id}
    `;

    await logAuditEvent({
      licenseId: lic.id,
      deviceId,
      eventType: "activate_ok",
      detail: `Activated for ${lic.customer_name}${lic.shop_name ? ` (${lic.shop_name})` : ""} [${lic.plan}]`,
      ip,
      userAgent,
    });

    const maxAgeSec = lic.expires_at
      ? Math.max(60, Math.min(365 * 24 * 60 * 60, Math.floor((new Date(lic.expires_at).getTime() - Date.now()) / 1000)))
      : 365 * 24 * 60 * 60;

    const session = {
      username: lic.shop_name || lic.customer_name,
      displayName: lic.shop_name ? `${lic.shop_name} (${lic.customer_name})` : lic.customer_name,
      role: lic.plan === "trial" ? ("trial" as const) : ("full" as const),
      storageSuffix: lic.id.toLowerCase(),
      deviceId,
      plan: lic.plan,
      expiresAt: lic.expires_at,
      licenseId: lic.id,
    };

    const res = NextResponse.json({ ok: true, session });
    setDeviceSessionCookie(res, { kind: "license", did: deviceId, lid: lic.id }, maxAgeSec);
    return res;
  } catch (err) {
    console.error("Activation error:", err);
    return NextResponse.json(
      { error: "Server configuration error. Please check environment variables and database connection." },
      { status: 500 }
    );
  }
}
