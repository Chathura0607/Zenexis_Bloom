import { BrandConfig, UserSession } from "./types";

const BRAND_CONFIG_KEY = "zenexis-brand-config:global";
const ACTIVATION_KEY_PREFIX = "zenexis-license:";
const CUSTOM_ACCOUNTS_KEY = "zenexis-accounts:global";

export const DEFAULT_BRAND_CONFIG: BrandConfig = {
  brandName: "Zenexis Bloom",
  tagline: "STATIONERY · CREATIVE STUDIO",
  studioCredit: "Zenexis Creative Labs",
  developerName: "Zenexis Bloom Studio",
  phone: "077 000 0000",
  whatsapp: "94770000000",
  email: "support@zenexisbloom.lk",
  regularPrice: 3499,
  promoPrice: 750,
  enableTrialMode: true,
};

export interface AccountRecord {
  username: string;
  password: string;
  displayName: string;
  role: "trial" | "full" | "admin";
}

// Built-in accounts:
// 1) T123 / 1234 -> Free Trial Demo account (matches FB demo flow, upgradeable via License Key!)
// 2) ZB100 / zenexis2026 -> Full Access Bookshop account (all Print, PDF & Past Papers unlocked)
// 3) ADMIN / admin123 -> Seller / Studio Owner account (Full Access + Brand & License Key Manager)
export const BUILT_IN_ACCOUNTS: AccountRecord[] = [
  { username: "T123", password: "1234", displayName: "Zenexis Bloom Free Trial", role: "trial" },
  { username: "ZB100", password: "zenexis2026", displayName: "Zenexis Bloom Pro Bookshop", role: "full" },
  { username: "ADMIN", password: "admin123", displayName: "Studio Owner (Admin)", role: "admin" },
];

export function getBrandConfig(): BrandConfig {
  if (typeof window === "undefined") return DEFAULT_BRAND_CONFIG;
  try {
    const raw = localStorage.getItem(BRAND_CONFIG_KEY);
    if (!raw) return DEFAULT_BRAND_CONFIG;
    return { ...DEFAULT_BRAND_CONFIG, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_BRAND_CONFIG;
  }
}

export function saveBrandConfig(cfg: BrandConfig): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(BRAND_CONFIG_KEY, JSON.stringify(cfg));
}

export function getCustomAccounts(): AccountRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CUSTOM_ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as AccountRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomAccount(acc: AccountRecord): void {
  if (typeof window === "undefined") return;
  const list = getCustomAccounts().filter((a) => a.username.toUpperCase() !== acc.username.toUpperCase());
  list.push(acc);
  localStorage.setItem(CUSTOM_ACCOUNTS_KEY, JSON.stringify(list));
}

export function deleteCustomAccount(username: string): void {
  if (typeof window === "undefined") return;
  const list = getCustomAccounts().filter((a) => a.username.toUpperCase() !== username.toUpperCase());
  localStorage.setItem(CUSTOM_ACCOUNTS_KEY, JSON.stringify(list));
}

// Deterministic verifiable license key format: ZB-PRO-XXXX-YYYY (checksum validated client-side)
export function generateLicenseKey(seedTag: string): string {
  const clean = (seedTag || "SHOP").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4).padEnd(4, "X");
  let sum = 0;
  for (let i = 0; i < clean.length; i++) {
    sum += clean.charCodeAt(i) * (i + 7);
  }
  const check = ((sum * 31 + 2026) % 8999 + 1000).toString();
  return `ZB-PRO-${clean}-${check}`;
}

export function validateLicenseKey(key: string): boolean {
  const norm = key.trim().toUpperCase();
  if (norm === "ZENEXIS-FULL" || norm === "ZB-PRO-2026") return true;
  const m = /^ZB-PRO-([A-Z0-9]{4})-(\d{4})$/.exec(norm);
  if (!m) return false;
  return generateLicenseKey(m[1]) === norm;
}

export function activateLicenseForUser(username: string, key: string): boolean {
  if (!validateLicenseKey(key)) return false;
  if (typeof window !== "undefined") {
    localStorage.setItem(`${ACTIVATION_KEY_PREFIX}${username.toUpperCase()}`, key.trim().toUpperCase());
  }
  return true;
}

export function getActivatedKey(username: string): string | undefined {
  if (typeof window === "undefined") return undefined;
  return localStorage.getItem(`${ACTIVATION_KEY_PREFIX}${username.toUpperCase()}`) || undefined;
}

export function authenticateUser(username: string, password: string): UserSession | null {
  const u = username.trim();
  const p = password;
  const allAccounts = [...BUILT_IN_ACCOUNTS, ...getCustomAccounts()];
  const match = allAccounts.find((a) => a.username.toUpperCase() === u.toUpperCase() && a.password === p);
  if (!match) return null;

  const activatedKey = getActivatedKey(match.username);
  const brand = getBrandConfig();
  let effectiveRole = match.role;
  if (match.role === "trial" && (!brand.enableTrialMode || activatedKey)) {
    effectiveRole = "full";
  }

  return {
    username: match.username,
    displayName: match.role === "trial" && effectiveRole === "full" ? `${brand.brandName} Pro` : match.displayName,
    role: effectiveRole,
    storageSuffix: match.username.toLowerCase(),
    activatedKey,
  };
}
