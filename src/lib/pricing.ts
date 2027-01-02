import { BrandConfig, LicenseDuration, LicenseTier, NavSectionId } from "./types";

/**
 * Sections reserved for Bookshop Pro (commercial / shop tools).
 * Personal Plan (Teachers & Parents) focuses on stickers, covers, alphabet cards,
 * worksheets, Sinhala Hodiya, colouring / Environment sheets & basic A4 print.
 */
export const PRO_ONLY_NAV_SECTIONS: NavSectionId[] = [
  "certificates",
  "number-plates",
  "batch-csv-stickers",
  "past-papers",
  "grade-6-9-papers",
  "cv-builder",
  "documents-forms",
  "notice-templates",
  "passport-photo",
  "order-tracker",
  "custom-print-studio",
];

export function isProOnlyNav(navId: NavSectionId): boolean {
  return PRO_ONLY_NAV_SECTIONS.includes(navId);
}

export function calculatePlanPrice(
  brand: BrandConfig,
  tier: LicenseTier,
  duration: LicenseDuration,
  maxDevices = 1
): { basePrice: number; extraDeviceFee: number; totalPrice: number; savingsPct: number; monthlyEquiv: number } {
  if (duration === "trial") {
    return { basePrice: 0, extraDeviceFee: 0, totalPrice: 0, savingsPct: 0, monthlyEquiv: 0 };
  }

  const m = tier === "personal" ? brand.personalMonthlyPrice : brand.monthlyPrice;
  const y = tier === "personal" ? brand.personalYearlyPrice : brand.yearlyPrice;
  const l = tier === "personal" ? brand.personalLifetimePrice : brand.lifetimePrice;

  const basePrice = duration === "monthly" ? m : duration === "yearly" ? y : l;
  const pct = Number.isFinite(brand.extraDevicePct) ? Math.max(0, brand.extraDevicePct) : 50;
  const extraDeviceFee = maxDevices >= 2 ? Math.round((basePrice * pct) / 100) : 0;
  const totalPrice = basePrice + extraDeviceFee;

  const savingsPct =
    duration === "yearly" && m > 0
      ? Math.max(0, Math.round(((m * 12 - y) / (m * 12)) * 100))
      : 0;
  const monthlyEquiv = duration === "yearly" ? Math.round(totalPrice / 12) : duration === "monthly" ? totalPrice : 0;

  return { basePrice, extraDeviceFee, totalPrice, savingsPct, monthlyEquiv };
}

export function getTierLabel(tier: LicenseTier): string {
  return tier === "personal" ? "Personal (Teachers & Parents)" : "Bookshop Pro (Full Access)";
}

export function getDurationLabel(duration: LicenseDuration): string {
  if (duration === "monthly") return "Monthly (30 days)";
  if (duration === "yearly") return "Yearly (365 days)";
  if (duration === "trial") return "Trial (7 days)";
  return "Lifetime (1 Yr Updates)";
}

export function buildPlanWhatsAppUrl(
  brand: BrandConfig,
  opts: {
    tier: LicenseTier;
    duration: LicenseDuration;
    maxDevices: 1 | 2;
    deviceId: string;
    secondDeviceId?: string;
    note?: string;
  }
): string {
  const digits = (brand.whatsapp || brand.phone || "").replace(/[^0-9]/g, "");
  if (!digits) return "";

  const price = calculatePlanPrice(brand, opts.tier, opts.duration, opts.maxDevices);
  const lines = [
    `Hi ${brand.brandName}! I would like to activate a license:`,
    ``,
    `• *Plan:* ${getTierLabel(opts.tier)}`,
    `• *Duration:* ${getDurationLabel(opts.duration)}`,
    `• *Devices:* ${opts.maxDevices === 2 ? `2 Devices (+${brand.extraDevicePct}% add-on)` : "1 Device"}`,
    `• *Price:* Rs. ${price.totalPrice.toLocaleString("en-LK")}${
      opts.maxDevices === 2
        ? ` (Base Rs. ${price.basePrice.toLocaleString("en-LK")} + 2nd Device Rs. ${price.extraDeviceFee.toLocaleString("en-LK")})`
        : ""
    }`,
    `• *Device ID:* ${opts.deviceId || "(paste Device ID)"}`,
  ];

  if (opts.secondDeviceId) {
    lines.push(`• *2nd Device ID:* ${opts.secondDeviceId}`);
  }
  if (opts.note) {
    lines.push(`• *Note:* ${opts.note}`);
  }

  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join("\n"))}`;
}
