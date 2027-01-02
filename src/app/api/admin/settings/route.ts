import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/server/adminAuth";
import { ensureSchema, fetchBrandConfigFromDb, getSql, logAuditEvent } from "@/lib/server/db";
import { getRequestMeta } from "@/lib/server/requestInfo";
import { BrandConfig } from "@/lib/types";

export const dynamic = "force-dynamic";

const toInt = (val: unknown, fallback: number) => {
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : fallback;
};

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

    const yearlyPrice = toInt(body.yearlyPrice, current.yearlyPrice);
    const next: BrandConfig = {
      brandName: (body.brandName ?? current.brandName).trim() || current.brandName,
      tagline: (body.tagline ?? current.tagline).trim() || current.tagline,
      studioCredit: (body.studioCredit ?? current.studioCredit).trim() || current.studioCredit,
      developerName: (body.developerName ?? current.developerName).trim() || current.developerName,
      developerPhone: (body.developerPhone ?? current.developerPhone ?? "0770464448").trim(),
      developerEmail: (body.developerEmail ?? current.developerEmail ?? "chathuulakmina@gmail.com").trim(),
      phone: (body.phone ?? current.phone).trim(),
      whatsapp: (body.whatsapp ?? current.whatsapp).replace(/[^0-9]/g, ""),
      email: (body.email ?? current.email).trim(),
      regularPrice: toInt(body.regularPrice, current.regularPrice),
      promoPrice: toInt(body.promoPrice, yearlyPrice),
      monthlyPrice: toInt(body.monthlyPrice, current.monthlyPrice),
      yearlyPrice,
      lifetimePrice: toInt(body.lifetimePrice, current.lifetimePrice),
      personalMonthlyPrice: toInt(body.personalMonthlyPrice, current.personalMonthlyPrice),
      personalYearlyPrice: toInt(body.personalYearlyPrice, current.personalYearlyPrice),
      personalLifetimePrice: toInt(body.personalLifetimePrice, current.personalLifetimePrice),
      extraDevicePct: Math.min(200, toInt(body.extraDevicePct, current.extraDevicePct)),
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
        developer_phone = ${next.developerPhone || ""},
        developer_email = ${next.developerEmail || ""},
        phone = ${next.phone},
        whatsapp = ${next.whatsapp},
        email = ${next.email},
        regular_price = ${next.regularPrice},
        promo_price = ${next.promoPrice},
        monthly_price = ${next.monthlyPrice},
        yearly_price = ${next.yearlyPrice},
        lifetime_price = ${next.lifetimePrice},
        personal_monthly_price = ${next.personalMonthlyPrice},
        personal_yearly_price = ${next.personalYearlyPrice},
        personal_lifetime_price = ${next.personalLifetimePrice},
        extra_device_pct = ${next.extraDevicePct},
        enable_trial_mode = ${next.enableTrialMode},
        updated_at = NOW()
      WHERE id = 'global'
    `;

    await logAuditEvent({
      eventType: "settings_update",
      detail: `Updated pricing/brand settings (Pro: ${next.monthlyPrice}/${next.yearlyPrice}/${next.lifetimePrice}, Personal: ${next.personalMonthlyPrice}/${next.personalYearlyPrice}/${next.personalLifetimePrice}, 2nd dev: +${next.extraDevicePct}%) by ${admin.u}`,
      ip,
      userAgent,
    });

    return NextResponse.json({ brand: next });
  } catch (err) {
    console.error("Admin update settings error:", err);
    return NextResponse.json({ error: "Failed to save settings." }, { status: 500 });
  }
}
