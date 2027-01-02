import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { DEFAULT_BRAND_CONFIG } from "@/lib/accounts";
import { BrandConfig } from "@/lib/types";

let _sql: NeonQueryFunction<false, false> | null = null;
let _schemaReady: Promise<void> | null = null;

export function getSql(): NeonQueryFunction<false, false> {
  if (!_sql) {
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!url) {
      throw new Error("DATABASE_URL is not configured. Connect Neon Postgres in Vercel Storage.");
    }
    _sql = neon(url);
  }
  return _sql;
}

export async function ensureSchema(): Promise<void> {
  if (!_schemaReady) {
    _schemaReady = (async () => {
      const sql = getSql();

      await sql`
        CREATE TABLE IF NOT EXISTS licenses (
          id TEXT PRIMARY KEY,
          customer_name TEXT NOT NULL,
          shop_name TEXT NOT NULL DEFAULT '',
          phone TEXT NOT NULL DEFAULT '',
          whatsapp TEXT NOT NULL DEFAULT '',
          email TEXT NOT NULL DEFAULT '',
          device_id TEXT NOT NULL UNIQUE,
          plan TEXT NOT NULL DEFAULT 'yearly',
          tier TEXT NOT NULL DEFAULT 'pro',
          max_devices INTEGER NOT NULL DEFAULT 1,
          secondary_device_id TEXT NOT NULL DEFAULT '',
          conflict_device_id TEXT NOT NULL DEFAULT '',
          blocked_reason TEXT NOT NULL DEFAULT '',
          blocked_at TIMESTAMPTZ,
          status TEXT NOT NULL DEFAULT 'active',
          activation_code TEXT NOT NULL,
          issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          expires_at TIMESTAMPTZ,
          activated_at TIMESTAMPTZ,
          last_seen_at TIMESTAMPTZ,
          activation_count INTEGER NOT NULL DEFAULT 0,
          last_ip TEXT NOT NULL DEFAULT '',
          last_user_agent TEXT NOT NULL DEFAULT '',
          notes TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      // Idempotent migrations for existing Neon deployments
      await sql`ALTER TABLE licenses ADD COLUMN IF NOT EXISTS tier TEXT NOT NULL DEFAULT 'pro'`;
      await sql`ALTER TABLE licenses ADD COLUMN IF NOT EXISTS max_devices INTEGER NOT NULL DEFAULT 1`;
      await sql`ALTER TABLE licenses ADD COLUMN IF NOT EXISTS secondary_device_id TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE licenses ADD COLUMN IF NOT EXISTS conflict_device_id TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE licenses ADD COLUMN IF NOT EXISTS blocked_reason TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE licenses ADD COLUMN IF NOT EXISTS blocked_at TIMESTAMPTZ`;

      await sql`CREATE INDEX IF NOT EXISTS idx_licenses_status ON licenses(status)`;
      await sql`CREATE INDEX IF NOT EXISTS idx_licenses_created_at ON licenses(created_at DESC)`;

      await sql`
        CREATE TABLE IF NOT EXISTS activation_logs (
          id BIGSERIAL PRIMARY KEY,
          license_id TEXT REFERENCES licenses(id) ON DELETE SET NULL,
          device_id TEXT NOT NULL DEFAULT '',
          event_type TEXT NOT NULL,
          detail TEXT NOT NULL DEFAULT '',
          ip TEXT NOT NULL DEFAULT '',
          user_agent TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`CREATE INDEX IF NOT EXISTS idx_activation_logs_created_at ON activation_logs(created_at DESC)`;

      await sql`
        CREATE TABLE IF NOT EXISTS app_settings (
          id TEXT PRIMARY KEY,
          brand_name TEXT NOT NULL,
          tagline TEXT NOT NULL,
          studio_credit TEXT NOT NULL,
          developer_name TEXT NOT NULL,
          phone TEXT NOT NULL,
          whatsapp TEXT NOT NULL,
          email TEXT NOT NULL,
          regular_price INTEGER NOT NULL DEFAULT 9500,
          promo_price INTEGER NOT NULL DEFAULT 2900,
          monthly_price INTEGER NOT NULL DEFAULT 490,
          yearly_price INTEGER NOT NULL DEFAULT 2900,
          lifetime_price INTEGER NOT NULL DEFAULT 7500,
          personal_monthly_price INTEGER NOT NULL DEFAULT 245,
          personal_yearly_price INTEGER NOT NULL DEFAULT 1450,
          personal_lifetime_price INTEGER NOT NULL DEFAULT 3750,
          extra_device_pct INTEGER NOT NULL DEFAULT 50,
          enable_trial_mode BOOLEAN NOT NULL DEFAULT TRUE,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      // Idempotent pricing & developer contact columns for existing app_settings table
      await sql`ALTER TABLE app_settings ADD COLUMN IF NOT EXISTS developer_phone TEXT NOT NULL DEFAULT '0770464448'`;
      await sql`ALTER TABLE app_settings ADD COLUMN IF NOT EXISTS developer_email TEXT NOT NULL DEFAULT 'chathuulakmina@gmail.com'`;
      await sql`ALTER TABLE app_settings ADD COLUMN IF NOT EXISTS monthly_price INTEGER NOT NULL DEFAULT 490`;
      await sql`ALTER TABLE app_settings ADD COLUMN IF NOT EXISTS yearly_price INTEGER NOT NULL DEFAULT 2900`;
      await sql`ALTER TABLE app_settings ADD COLUMN IF NOT EXISTS lifetime_price INTEGER NOT NULL DEFAULT 7500`;
      await sql`ALTER TABLE app_settings ADD COLUMN IF NOT EXISTS personal_monthly_price INTEGER NOT NULL DEFAULT 245`;
      await sql`ALTER TABLE app_settings ADD COLUMN IF NOT EXISTS personal_yearly_price INTEGER NOT NULL DEFAULT 1450`;
      await sql`ALTER TABLE app_settings ADD COLUMN IF NOT EXISTS personal_lifetime_price INTEGER NOT NULL DEFAULT 3750`;
      await sql`ALTER TABLE app_settings ADD COLUMN IF NOT EXISTS extra_device_pct INTEGER NOT NULL DEFAULT 50`;

      await sql`
        INSERT INTO app_settings (
          id, brand_name, tagline, studio_credit, developer_name,
          developer_phone, developer_email,
          phone, whatsapp, email, regular_price, promo_price,
          monthly_price, yearly_price, lifetime_price,
          personal_monthly_price, personal_yearly_price, personal_lifetime_price,
          extra_device_pct, enable_trial_mode
        )
        VALUES (
          'global',
          ${DEFAULT_BRAND_CONFIG.brandName},
          ${DEFAULT_BRAND_CONFIG.tagline},
          ${DEFAULT_BRAND_CONFIG.studioCredit},
          ${DEFAULT_BRAND_CONFIG.developerName},
          ${DEFAULT_BRAND_CONFIG.developerPhone || "0770464448"},
          ${DEFAULT_BRAND_CONFIG.developerEmail || "chathuulakmina@gmail.com"},
          ${DEFAULT_BRAND_CONFIG.phone},
          ${DEFAULT_BRAND_CONFIG.whatsapp},
          ${DEFAULT_BRAND_CONFIG.email},
          ${DEFAULT_BRAND_CONFIG.regularPrice},
          ${DEFAULT_BRAND_CONFIG.promoPrice},
          ${DEFAULT_BRAND_CONFIG.monthlyPrice},
          ${DEFAULT_BRAND_CONFIG.yearlyPrice},
          ${DEFAULT_BRAND_CONFIG.lifetimePrice},
          ${DEFAULT_BRAND_CONFIG.personalMonthlyPrice},
          ${DEFAULT_BRAND_CONFIG.personalYearlyPrice},
          ${DEFAULT_BRAND_CONFIG.personalLifetimePrice},
          ${DEFAULT_BRAND_CONFIG.extraDevicePct},
          ${DEFAULT_BRAND_CONFIG.enableTrialMode}
        )
        ON CONFLICT (id) DO NOTHING
      `;

      // Replace untouched dummy placeholder phone/WhatsApp/developer credit if present
      await sql`
        UPDATE app_settings
        SET
          phone = ${DEFAULT_BRAND_CONFIG.phone},
          whatsapp = ${DEFAULT_BRAND_CONFIG.whatsapp},
          updated_at = NOW()
        WHERE id = 'global'
          AND (phone = '077 000 0000' OR whatsapp = '94770000000')
      `;

      await sql`
        UPDATE app_settings
        SET
          tagline = 'CREATIVE STUDIO',
          studio_credit = 'CREATIVE STUDIO',
          developer_name = 'Chathura Lakmina',
          developer_phone = '0770464448',
          developer_email = 'chathuulakmina@gmail.com',
          updated_at = NOW()
        WHERE id = 'global'
          AND (developer_name = 'Zenexis Bloom Studio' OR studio_credit = 'Zenexis Creative Labs')
      `;

      // Migrate untouched old placeholder 3499 / 750 pricing to Option A defaults
      await sql`
        UPDATE app_settings
        SET
          regular_price = ${DEFAULT_BRAND_CONFIG.regularPrice},
          promo_price = ${DEFAULT_BRAND_CONFIG.promoPrice},
          monthly_price = ${DEFAULT_BRAND_CONFIG.monthlyPrice},
          yearly_price = ${DEFAULT_BRAND_CONFIG.yearlyPrice},
          lifetime_price = ${DEFAULT_BRAND_CONFIG.lifetimePrice},
          personal_monthly_price = ${DEFAULT_BRAND_CONFIG.personalMonthlyPrice},
          personal_yearly_price = ${DEFAULT_BRAND_CONFIG.personalYearlyPrice},
          personal_lifetime_price = ${DEFAULT_BRAND_CONFIG.personalLifetimePrice},
          extra_device_pct = ${DEFAULT_BRAND_CONFIG.extraDevicePct},
          updated_at = NOW()
        WHERE id = 'global'
          AND promo_price = 750
      `;
    })().catch((err) => {
      _schemaReady = null;
      throw err;
    });
  }
  return _schemaReady;
}

export async function logAuditEvent(params: {
  licenseId?: string | null;
  deviceId?: string;
  eventType: string;
  detail?: string;
  ip?: string;
  userAgent?: string;
}): Promise<void> {
  try {
    await ensureSchema();
    const sql = getSql();
    await sql`
      INSERT INTO activation_logs (license_id, device_id, event_type, detail, ip, user_agent)
      VALUES (
        ${params.licenseId ?? null},
        ${params.deviceId ?? ""},
        ${params.eventType},
        ${(params.detail ?? "").slice(0, 500)},
        ${(params.ip ?? "").slice(0, 100)},
        ${(params.userAgent ?? "").slice(0, 300)}
      )
    `;
  } catch (err) {
    console.error("Failed to record audit log:", err);
  }
}

export interface DbBrandRow {
  brand_name: string;
  tagline: string;
  studio_credit: string;
  developer_name: string;
  developer_phone: string;
  developer_email: string;
  phone: string;
  whatsapp: string;
  email: string;
  regular_price: number;
  promo_price: number;
  monthly_price: number;
  yearly_price: number;
  lifetime_price: number;
  personal_monthly_price: number;
  personal_yearly_price: number;
  personal_lifetime_price: number;
  extra_device_pct: number;
  enable_trial_mode: boolean;
}

export async function fetchBrandConfigFromDb(): Promise<BrandConfig> {
  await ensureSchema();
  const sql = getSql();
  const rows = (await sql`
    SELECT
      brand_name, tagline, studio_credit, developer_name,
      developer_phone, developer_email,
      phone, whatsapp, email, regular_price, promo_price,
      monthly_price, yearly_price, lifetime_price,
      personal_monthly_price, personal_yearly_price, personal_lifetime_price,
      extra_device_pct, enable_trial_mode
    FROM app_settings
    WHERE id = 'global'
    LIMIT 1
  `) as DbBrandRow[];

  const r = rows[0];
  if (!r) return DEFAULT_BRAND_CONFIG;

  return {
    brandName: r.brand_name,
    tagline: r.tagline,
    studioCredit: r.studio_credit,
    developerName: r.developer_name,
    developerPhone: r.developer_phone || DEFAULT_BRAND_CONFIG.developerPhone,
    developerEmail: r.developer_email || DEFAULT_BRAND_CONFIG.developerEmail,
    phone: r.phone,
    whatsapp: r.whatsapp,
    email: r.email,
    regularPrice: Number(r.regular_price ?? DEFAULT_BRAND_CONFIG.regularPrice),
    promoPrice: Number(r.promo_price ?? DEFAULT_BRAND_CONFIG.promoPrice),
    monthlyPrice: Number(r.monthly_price ?? DEFAULT_BRAND_CONFIG.monthlyPrice),
    yearlyPrice: Number(r.yearly_price ?? DEFAULT_BRAND_CONFIG.yearlyPrice),
    lifetimePrice: Number(r.lifetime_price ?? DEFAULT_BRAND_CONFIG.lifetimePrice),
    personalMonthlyPrice: Number(r.personal_monthly_price ?? DEFAULT_BRAND_CONFIG.personalMonthlyPrice),
    personalYearlyPrice: Number(r.personal_yearly_price ?? DEFAULT_BRAND_CONFIG.personalYearlyPrice),
    personalLifetimePrice: Number(r.personal_lifetime_price ?? DEFAULT_BRAND_CONFIG.personalLifetimePrice),
    extraDevicePct: Number(r.extra_device_pct ?? DEFAULT_BRAND_CONFIG.extraDevicePct),
    enableTrialMode: Boolean(r.enable_trial_mode),
  };
}
