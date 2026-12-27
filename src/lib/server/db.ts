import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { DEFAULT_BRAND_CONFIG } from "@/lib/accounts";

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
          plan TEXT NOT NULL DEFAULT 'lifetime',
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

      await sql`
        CREATE INDEX IF NOT EXISTS idx_licenses_status ON licenses(status)
      `;

      await sql`
        CREATE INDEX IF NOT EXISTS idx_licenses_created_at ON licenses(created_at DESC)
      `;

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

      await sql`
        CREATE INDEX IF NOT EXISTS idx_activation_logs_created_at ON activation_logs(created_at DESC)
      `;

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
          regular_price INTEGER NOT NULL DEFAULT 3499,
          promo_price INTEGER NOT NULL DEFAULT 750,
          enable_trial_mode BOOLEAN NOT NULL DEFAULT TRUE,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        INSERT INTO app_settings (
          id, brand_name, tagline, studio_credit, developer_name,
          phone, whatsapp, email, regular_price, promo_price, enable_trial_mode
        )
        VALUES (
          'global',
          ${DEFAULT_BRAND_CONFIG.brandName},
          ${DEFAULT_BRAND_CONFIG.tagline},
          ${DEFAULT_BRAND_CONFIG.studioCredit},
          ${DEFAULT_BRAND_CONFIG.developerName},
          ${DEFAULT_BRAND_CONFIG.phone},
          ${DEFAULT_BRAND_CONFIG.whatsapp},
          ${DEFAULT_BRAND_CONFIG.email},
          ${DEFAULT_BRAND_CONFIG.regularPrice},
          ${DEFAULT_BRAND_CONFIG.promoPrice},
          ${DEFAULT_BRAND_CONFIG.enableTrialMode}
        )
        ON CONFLICT (id) DO NOTHING
      `;

      // Replace the initial dummy placeholder phone/WhatsApp if still untouched
      await sql`
        UPDATE app_settings
        SET
          phone = ${DEFAULT_BRAND_CONFIG.phone},
          whatsapp = ${DEFAULT_BRAND_CONFIG.whatsapp},
          updated_at = NOW()
        WHERE id = 'global'
          AND (phone = '077 000 0000' OR whatsapp = '94770000000')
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
  phone: string;
  whatsapp: string;
  email: string;
  regular_price: number;
  promo_price: number;
  enable_trial_mode: boolean;
}

export async function fetchBrandConfigFromDb() {
  await ensureSchema();
  const sql = getSql();
  const rows = (await sql`
    SELECT
      brand_name, tagline, studio_credit, developer_name,
      phone, whatsapp, email, regular_price, promo_price, enable_trial_mode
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
    phone: r.phone,
    whatsapp: r.whatsapp,
    email: r.email,
    regularPrice: Number(r.regular_price),
    promoPrice: Number(r.promo_price),
    enableTrialMode: Boolean(r.enable_trial_mode),
  };
}
