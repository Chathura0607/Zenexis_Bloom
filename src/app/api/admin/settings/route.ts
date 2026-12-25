import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/server/adminAuth";
import { ensureSchema, fetchBrandConfigFromDb, getSql, logAuditEvent } from "@/lib/server/db";
import { getRequestMeta } from "@/lib/server/requestInfo";
import { BrandConfig } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const admin = getAdminSession(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const brand = await fetchBrandConfigFromDb();
    return NextResponse.json({ brand });
  } catch (err) {
    console.error("Admin get settings error:", err);
    return NextResponse.json({ error: "Failed to load settings." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const admin = getAdminSession(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { ip, userAgent } = getRequestMeta(req);

  try {
    const body = (await req.json()) as Partial<BrandConfig>;
    await ensureSchema();
    const current = await fetchBrandConfigFromDb();

    const next: BrandConfig = {
      brandName: (body.brandName ?? current.brandName).trim() || current.brandName,
      tagline: (body.tagline ?? current.tagline).trim() || current.tagline,
      studioCredit: (body.studioCredit ?? current.studioCredit).trim() || current.studioCredit,
      developerName: (body.developerName ?? current.developerName).trim() || current.developerName,
      phone: (body.phone ?? current.phone).trim(),
      whatsapp: (body.whatsapp ?? current.whatsapp).replace(/[^0-9]/g, ""),
      email: (body.email ?? current.email).trim(),
      regularPrice: Number.isFinite(Number(body.regularPrice)) ? Number(body.regularPrice) : current.regularPrice,
      promoPrice: Number.isFinite(Number(body.promoPrice)) ? Number(body.promoPrice) : current.promoPrice,
      enableTrialMode: typeof body.enableTrialMode === "boolean" ? body.enableTrialMode : current.enableTrialMode,
    };

    const sql = getSql();
    await sql`
      UPDATE app_settings
      SET
        brand_name = ${next.brandName},
        tagline = ${next.tagline},
        studio_credit = ${next.studioCredit},
        developer_name = ${next.developerName},
        phone = ${next.phone},
        whatsapp = ${next.whatsapp},
        email = ${next.email},
        regular_price = ${next.regularPrice},
        promo_price = ${next.promoPrice},
        enable_trial_mode = ${next.enableTrialMode},
        updated_at = NOW()
      WHERE id = 'global'
    `;

    await logAuditEvent({
      eventType: "settings_update",
      detail: `Updated global brand & trial settings (trial=${next.enableTrialMode}) by ${admin.u}`,
      ip,
      userAgent,
    });

    return NextResponse.json({ brand: next });
  } catch (err) {
    console.error("Admin update settings error:", err);
    return NextResponse.json({ error: "Failed to save settings." }, { status: 500 });
  }
}
