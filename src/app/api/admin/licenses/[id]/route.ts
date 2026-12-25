import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/server/adminAuth";
import { ensureSchema, getSql, logAuditEvent } from "@/lib/server/db";
import {
  LicensePlan,
  computeExpiryFromPlan,
  isValidDeviceId,
  normalizeDeviceId,
  signLicenseCode,
} from "@/lib/server/licensing";
import { getRequestMeta } from "@/lib/server/requestInfo";

export const dynamic = "force-dynamic";

interface LicenseRow {
  id: string;
  customer_name: string;
  shop_name: string;
  device_id: string;
  plan: LicensePlan;
  status: string;
  expires_at: string | null;
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const admin = getAdminSession(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const { ip, userAgent } = getRequestMeta(req);

  try {
    await ensureSchema();
    const sql = getSql();

    const rows = (await sql`
      SELECT id, customer_name, shop_name, device_id, plan, status, expires_at
      FROM licenses
      WHERE id = ${id}
      LIMIT 1
    `) as LicenseRow[];

    const current = rows[0];
    if (!current) {
      return NextResponse.json({ error: "License not found." }, { status: 404 });
    }

    const body = (await req.json()) as {
      action?: "revoke" | "reactivate" | "transfer" | "extend" | "update" | "reissue";
      newDeviceId?: string;
      plan?: LicensePlan;
      expiresAt?: string | null;
      customerName?: string;
      shopName?: string;
      phone?: string;
      whatsapp?: string;
      email?: string;
      notes?: string;
    };

    const action = body.action || "update";

    if (action === "revoke") {
      const updated = (await sql`
        UPDATE licenses SET status = 'revoked', updated_at = NOW()
        WHERE id = ${id}
        RETURNING *
      `) as Record<string, unknown>[];
      await logAuditEvent({
        licenseId: id,
        deviceId: current.device_id,
        eventType: "admin_revoke",
        detail: `Revoked by ${admin.u}`,
        ip,
        userAgent,
      });
      return NextResponse.json({ license: updated[0] });
    }

    if (action === "reactivate") {
      const nextExpiresAt =
        current.expires_at && new Date(current.expires_at).getTime() < Date.now()
          ? computeExpiryFromPlan(current.plan === "lifetime" ? "lifetime" : current.plan)
          : current.expires_at
            ? new Date(current.expires_at)
            : null;
      const newCode = signLicenseCode({
        licenseId: id,
        deviceId: current.device_id,
        plan: current.plan,
        expiresAt: nextExpiresAt,
      });
      const updated = (await sql`
        UPDATE licenses
        SET
          status = 'active',
          expires_at = ${nextExpiresAt ? nextExpiresAt.toISOString() : null},
          activation_code = ${newCode},
          updated_at = NOW()
        WHERE id = ${id}
        RETURNING *
      `) as Record<string, unknown>[];
      await logAuditEvent({
        licenseId: id,
        deviceId: current.device_id,
        eventType: "admin_reactivate",
        detail: `Reactivated by ${admin.u}`,
        ip,
        userAgent,
      });
      return NextResponse.json({ license: updated[0] });
    }

    if (action === "transfer") {
      const newDid = normalizeDeviceId(body.newDeviceId || "");
      if (!newDid || !isValidDeviceId(newDid)) {
        return NextResponse.json({ error: "Enter a valid new Device ID." }, { status: 400 });
      }
      const conflict = (await sql`
        SELECT id FROM licenses WHERE device_id = ${newDid} AND id <> ${id} LIMIT 1
      `) as { id: string }[];
      if (conflict.length > 0) {
        return NextResponse.json({ error: "Another license already uses that Device ID." }, { status: 409 });
      }
      const expiresAt = current.expires_at ? new Date(current.expires_at) : null;
      const newCode = signLicenseCode({
        licenseId: id,
        deviceId: newDid,
        plan: current.plan,
        expiresAt,
      });
      const updated = (await sql`
        UPDATE licenses
        SET
          device_id = ${newDid},
          activation_code = ${newCode},
          activated_at = NULL,
          status = 'active',
          updated_at = NOW()
        WHERE id = ${id}
        RETURNING *
      `) as Record<string, unknown>[];
      await logAuditEvent({
        licenseId: id,
        deviceId: newDid,
        eventType: "admin_transfer",
        detail: `Transferred from ${current.device_id} to ${newDid} by ${admin.u}`,
        ip,
        userAgent,
      });
      return NextResponse.json({ license: updated[0] });
    }

    if (action === "extend" || action === "reissue") {
      const nextPlan = body.plan || current.plan;
      const expiresAt = computeExpiryFromPlan(nextPlan, body.expiresAt);
      const newCode = signLicenseCode({
        licenseId: id,
        deviceId: current.device_id,
        plan: nextPlan,
        expiresAt,
      });
      const updated = (await sql`
        UPDATE licenses
        SET
          plan = ${nextPlan},
          expires_at = ${expiresAt ? expiresAt.toISOString() : null},
          activation_code = ${newCode},
          status = 'active',
          updated_at = NOW()
        WHERE id = ${id}
        RETURNING *
      `) as Record<string, unknown>[];
      await logAuditEvent({
        licenseId: id,
        deviceId: current.device_id,
        eventType: "admin_extend",
        detail: `Updated plan to ${nextPlan} (exp: ${expiresAt ? expiresAt.toISOString().slice(0, 10) : "lifetime"}) by ${admin.u}`,
        ip,
        userAgent,
      });
      return NextResponse.json({ license: updated[0] });
    }

    const updated = (await sql`
      UPDATE licenses
      SET
        customer_name = COALESCE(${body.customerName ?? null}, customer_name),
        shop_name = COALESCE(${body.shopName ?? null}, shop_name),
        phone = COALESCE(${body.phone ?? null}, phone),
        whatsapp = COALESCE(${body.whatsapp ? body.whatsapp.replace(/[^0-9]/g, "") : null}, whatsapp),
        email = COALESCE(${body.email ?? null}, email),
        notes = COALESCE(${body.notes ?? null}, notes),
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `) as Record<string, unknown>[];

    return NextResponse.json({ license: updated[0] });
  } catch (err) {
    console.error("Admin update license error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update license." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const admin = getAdminSession(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const { ip, userAgent } = getRequestMeta(req);

  try {
    await ensureSchema();
    const sql = getSql();
    const deleted = (await sql`
      DELETE FROM licenses WHERE id = ${id} RETURNING id, customer_name, device_id
    `) as { id: string; customer_name: string; device_id: string }[];

    if (deleted.length === 0) {
      return NextResponse.json({ error: "License not found." }, { status: 404 });
    }

    await logAuditEvent({
      licenseId: null,
      deviceId: deleted[0].device_id,
      eventType: "admin_delete",
      detail: `Deleted license for ${deleted[0].customer_name} (${deleted[0].id}) by ${admin.u}`,
      ip,
      userAgent,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Admin delete license error:", err);
    return NextResponse.json({ error: "Failed to delete license." }, { status: 500 });
  }
}
