import crypto from "node:crypto";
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

const ALLOWED_PLANS: LicensePlan[] = ["lifetime", "yearly", "monthly", "trial"];

export async function GET(req: NextRequest) {
  const admin = getAdminSession(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await ensureSchema();
    const sql = getSql();
    const url = new URL(req.url);
    const search = (url.searchParams.get("q") || "").trim().toLowerCase();
    const status = (url.searchParams.get("status") || "all").toLowerCase();

    // Auto-mark expired licenses before listing
    await sql`
      UPDATE licenses
      SET status = 'expired', updated_at = NOW()
      WHERE status = 'active' AND expires_at IS NOT NULL AND expires_at < NOW()
    `;

    const rows = (await sql`
      SELECT
        id, customer_name, shop_name, phone, whatsapp, email,
        device_id, plan, status, activation_code,
        issued_at, expires_at, activated_at, last_seen_at,
        activation_count, last_ip, last_user_agent, notes,
        created_at, updated_at
      FROM licenses
      ORDER BY created_at DESC
    `) as Record<string, unknown>[];

    const filtered = rows.filter((r) => {
      if (status !== "all" && status !== "pending" && r.status !== status) return false;
      if (status === "pending" && (r.status !== "active" || r.activated_at)) return false;
      if (!search) return true;
      const hay = [r.customer_name, r.shop_name, r.phone, r.whatsapp, r.email, r.device_id, r.notes]
        .map((v) => String(v || "").toLowerCase())
        .join(" ");
      return hay.includes(search);
    });

    const stats = {
      total: rows.length,
      active: rows.filter((r) => r.status === "active").length,
      activatedDevices: rows.filter((r) => r.status === "active" && Boolean(r.activated_at)).length,
      pendingActivation: rows.filter((r) => r.status === "active" && !r.activated_at).length,
      revoked: rows.filter((r) => r.status === "revoked").length,
      expired: rows.filter((r) => r.status === "expired").length,
    };

    return NextResponse.json({ licenses: filtered, stats });
  } catch (err) {
    console.error("Admin list licenses error:", err);
    return NextResponse.json({ error: "Failed to load licenses from database." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const admin = getAdminSession(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { ip, userAgent } = getRequestMeta(req);

  try {
    const body = (await req.json()) as {
      customerName?: string;
      shopName?: string;
      phone?: string;
      whatsapp?: string;
      email?: string;
      deviceId?: string;
      plan?: LicensePlan;
      expiresAt?: string | null;
      notes?: string;
    };

    const customerName = (body.customerName || "").trim();
    const shopName = (body.shopName || "").trim();
    const phone = (body.phone || "").trim();
    const whatsapp = (body.whatsapp || phone || "").replace(/[^0-9]/g, "");
    const email = (body.email || "").trim();
    const deviceId = normalizeDeviceId(body.deviceId || "");
    const plan: LicensePlan = ALLOWED_PLANS.includes(body.plan as LicensePlan)
      ? (body.plan as LicensePlan)
      : "lifetime";
    const notes = (body.notes || "").trim();

    if (!customerName) {
      return NextResponse.json({ error: "Customer name is required." }, { status: 400 });
    }
    if (!deviceId || !isValidDeviceId(deviceId)) {
      return NextResponse.json(
        { error: "Please enter a valid Device ID (e.g. ZB-5b8dba517e3b8c8bea68663c7b50bec0)." },
        { status: 400 }
      );
    }

    await ensureSchema();
    const sql = getSql();

    const existing = (await sql`
      SELECT id, customer_name FROM licenses WHERE device_id = ${deviceId} LIMIT 1
    `) as { id: string; customer_name: string }[];

    if (existing.length > 0) {
      return NextResponse.json(
        { error: `A license already exists for this Device ID (${existing[0].customer_name}).` },
        { status: 409 }
      );
    }

    const licenseId = `lic_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
    const issuedAt = new Date();
    const expiresAt = computeExpiryFromPlan(plan, body.expiresAt);
    const activationCode = signLicenseCode({
      licenseId,
      deviceId,
      plan,
      issuedAt,
      expiresAt,
    });

    const rows = (await sql`
      INSERT INTO licenses (
        id, customer_name, shop_name, phone, whatsapp, email,
        device_id, plan, status, activation_code, issued_at, expires_at, notes
      )
      VALUES (
        ${licenseId},
        ${customerName},
        ${shopName},
        ${phone},
        ${whatsapp},
        ${email},
        ${deviceId},
        ${plan},
        'active',
        ${activationCode},
        ${issuedAt.toISOString()},
        ${expiresAt ? expiresAt.toISOString() : null},
        ${notes}
      )
      RETURNING
        id, customer_name, shop_name, phone, whatsapp, email,
        device_id, plan, status, activation_code,
        issued_at, expires_at, activated_at, last_seen_at,
        activation_count, last_ip, last_user_agent, notes,
        created_at, updated_at
    `) as Record<string, unknown>[];

    await logAuditEvent({
      licenseId,
      deviceId,
      eventType: "admin_issue",
      detail: `Issued ${plan} license for ${customerName}${shopName ? ` (${shopName})` : ""} by ${admin.u}`,
      ip,
      userAgent,
    });

    return NextResponse.json({ license: rows[0] }, { status: 201 });
  } catch (err) {
    console.error("Admin create license error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create license." },
      { status: 500 }
    );
  }
}
