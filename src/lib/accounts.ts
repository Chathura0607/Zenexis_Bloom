import { BrandConfig } from "./types";

const BRAND_CONFIG_KEY = "zenexis-brand-config:global";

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
