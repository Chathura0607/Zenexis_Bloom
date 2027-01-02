import { BrandConfig } from "./types";

const BRAND_CONFIG_KEY = "zenexis-brand-config:global";

export const DEFAULT_BRAND_CONFIG: BrandConfig = {
  brandName: "Zenexis Bloom",
  tagline: "CREATIVE STUDIO",
  studioCredit: "CREATIVE STUDIO",
  developerName: "Chathura Lakmina",
  developerPhone: "0770464448",
  developerEmail: "chathuulakmina@gmail.com",
  phone: "071 112 0945",
  whatsapp: "94711120945",
  email: "support@zenexisbloom.lk",
  regularPrice: 9500,
  promoPrice: 2900,
  monthlyPrice: 490,
  yearlyPrice: 2900,
  lifetimePrice: 7500,
  personalMonthlyPrice: 245,
  personalYearlyPrice: 1450,
  personalLifetimePrice: 3750,
  extraDevicePct: 50,
  enableTrialMode: true,
};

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
