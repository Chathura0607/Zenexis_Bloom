import { NextRequest, NextResponse } from "next/server";
import { ensureSchema, getSql, logAuditEvent } from "@/lib/server/db";
import { sendAdminMultiDeviceAlert } from "@/lib/server/alerts";
import { normalizeDeviceId, verifyLicenseCode } from "@/lib/server/licensing";
import { setDeviceSessionCookie } from "@/lib/server/adminAuth";
import { getRequestMeta } from "@/lib/server/requestInfo";

export const dynamic = "force-dynamic";

interface LicenseDbRow {
  id: string;
  customer_name: string;
  shop_name: string;
  phone: string;
  device_id: string;
  secondary_device_id: string;
  max_devices: number;
  plan: "lifetime" | "yearly" | "monthly" | "trial";
  tier: "pro" | "personal";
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
    // Reject immediately for tampered/bad format/expired codes
    if (!verified.ok && verified.code !== "DEVICE_MISMATCH") {
      await logAuditEvent({
        licenseId: verified.payload?.lid ?? null,
        deviceId,
        eventType: "activate_fail",
        detail: `${verified.code}: ${verified.error}`,
        ip,
        userAgent,
      });
      return NextResponse.json({ error: verified.error }, { status: 400 });
    }

    const payload = verified.payload;
    if (!payload) {
      return NextResponse.json({ error: "Invalid activation code." }, { status: 400 });
    }

    await ensureSchema();
    const sql = getSql();
    const rows = (await sql`
      SELECT
        id, customer_name, shop_name, phone, device_id, secondary_device_id,
        max_devices, plan, tier, status, activation_code, expires_at
      FROM licenses
      WHERE id = ${payload.lid}
      LIMIT 1
    `) as LicenseDbRow[];

    const lic = rows[0];
    if (!lic) {
      await logAuditEvent({
        licenseId: payload.lid,
        deviceId,
        eventType: "activate_fail",
        detail: "License record not found in database",
        ip,
        userAgent,
      });
      return NextResponse.json({ error: "Invalid license record." }, { status: 404 });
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

    if (lic.status === "temp_blocked") {
      await logAuditEvent({
        licenseId: lic.id,
        deviceId,
        eventType: "activate_blocked",
        detail: "Attempted activation while temporarily blocked for multi-device use",
        ip,
        userAgent,
      });
      return NextResponse.json(
        {
          error:
            "This license is temporarily blocked due to multi-device use. Please contact support on WhatsApp to unblock or upgrade to a 2-device license (+50%).",
        },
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

    const primaryDid = normalizeDeviceId(lic.device_id);
    const secondaryDid = normalizeDeviceId(lic.secondary_device_id || "");
    const maxDevices = Number(lic.max_devices) >= 2 ? 2 : 1;

    let bindSecondary = false;
    if (deviceId === primaryDid) {
      // Authorized primary device
    } else if (maxDevices >= 2 && (!secondaryDid || secondaryDid === deviceId)) {
      // Authorized 2nd device (either already registered or binding for the first time)
      bindSecondary = !secondaryDid;
    } else {
      // STRICT 1-LICENSE MULTI-DEVICE ENFORCEMENT: TEMPORARILY BLOCK + ALERT ADMIN!
      const reason =
        maxDevices >= 2
          ? `3rd device attempted (${deviceId}); allowed limit is 2 devices`
          : `2nd device attempted (${deviceId}); allowed limit is 1 device`;

      await sql`
        UPDATE licenses
        SET
          status = 'temp_blocked',
          conflict_device_id = ${deviceId},
          blocked_reason = ${reason},
          blocked_at = NOW(),
          last_ip = ${ip},
          last_user_agent = ${userAgent},
          updated_at = NOW()
        WHERE id = ${lic.id}
      `;

      await logAuditEvent({
        licenseId: lic.id,
        deviceId,
        eventType: "multi_device_block",
        detail: `TEMP BLOCKED: ${reason} (registered: ${primaryDid}${secondaryDid ? `, 2nd: ${secondaryDid}` : ""})`,
        ip,
        userAgent,
      });

      await sendAdminMultiDeviceAlert({
        licenseId: lic.id,
        customerName: lic.customer_name,
        shopName: lic.shop_name,
        phone: lic.phone,
        tier: lic.tier || "pro",
        plan: lic.plan,
        maxDevices,
        primaryDeviceId: primaryDid,
        conflictDeviceId: deviceId,
        ip,
      });

      return NextResponse.json(
        {
          error:
            maxDevices >= 2
              ? "Multi-device violation: This 2-device license was used on a 3rd PC and has been temporarily blocked. Contact support on WhatsApp."
              : "Multi-device detected: This 1-device license was used on another PC and has been temporarily blocked. Contact support on WhatsApp to unblock or add a 2nd device (+50%).",
        },
        { status: 403 }
      );
    }

    if (bindSecondary) {
      await sql`
        UPDATE licenses
        SET
          secondary_device_id = ${deviceId},
          last_seen_at = NOW(),
          activation_count = activation_count + 1,
          last_ip = ${ip},
          last_user_agent = ${userAgent},
          updated_at = NOW()
        WHERE id = ${lic.id}
      `;
    } else {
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
    }

    const tier = lic.tier === "personal" ? "personal" : "pro";
    await logAuditEvent({
      licenseId: lic.id,
      deviceId,
      eventType: bindSecondary ? "activate_secondary_ok" : "activate_ok",
      detail: `Activated ${bindSecondary ? "2nd device " : ""}for ${lic.customer_name}${lic.shop_name ? ` (${lic.shop_name})` : ""} [${tier.toUpperCase()} ${lic.plan}]`,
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
      tier,
      maxDevices,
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
