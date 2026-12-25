import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/server/adminAuth";
import { ensureSchema, getSql } from "@/lib/server/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const admin = getAdminSession(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await ensureSchema();
    const sql = getSql();
    const rows = (await sql`
      SELECT
        l.id, l.license_id, l.device_id, l.event_type, l.detail, l.ip, l.user_agent, l.created_at,
        lic.customer_name, lic.shop_name
      FROM activation_logs l
      LEFT JOIN licenses lic ON lic.id = l.license_id
      ORDER BY l.created_at DESC
      LIMIT 150
    `) as Record<string, unknown>[];

    return NextResponse.json({ logs: rows });
  } catch (err) {
    console.error("Admin logs error:", err);
    return NextResponse.json({ error: "Failed to load logs." }, { status: 500 });
  }
}
