import { fetchBrandConfigFromDb } from "./db";

/**
 * Fires an optional automated alert when a customer license is temporarily
 * blocked for multi-device use.
 *
 * Supported zero-config env vars (set in Vercel Project Settings -> Env Vars):
 * - CALLMEBOT_API_KEY (+ optional CALLMEBOT_PHONE; defaults to brand.whatsapp)
 *   Sends a real automated WhatsApp message to the admin phone via CallMeBot.
 * - ADMIN_ALERT_WEBHOOK_URL
 *   Sends a JSON POST payload (compatible with Zapier, Make, Telegram relay, Discord, etc.).
 *
 * If neither env var is configured, this silently returns `{ sent: false }` while
 * the live red alert banner inside `/admin` still highlights the incident immediately.
 */
export async function sendAdminMultiDeviceAlert(params: {
  licenseId: string;
  customerName: string;
  shopName?: string;
  phone?: string;
  tier: string;
  plan: string;
  maxDevices: number;
  primaryDeviceId: string;
  conflictDeviceId: string;
  ip: string;
}): Promise<{ sent: boolean; channel?: string }> {
  let adminPhone = process.env.CALLMEBOT_PHONE || "";
  let brandName = "Zenexis Bloom";
  try {
    const brand = await fetchBrandConfigFromDb();
    brandName = brand.brandName;
    if (!adminPhone) adminPhone = brand.whatsapp || brand.phone;
  } catch {
    // keep fallback
  }

  const text = [
    `🚨 ${brandName} Multi-Device Block Alert`,
    `Customer: ${params.customerName}${params.shopName ? ` (${params.shopName})` : ""}`,
    `Phone: ${params.phone || "N/A"}`,
    `Plan: ${params.tier.toUpperCase()} ${params.plan.toUpperCase()} (limit: ${params.maxDevices} device)`,
    `Registered ID: ${params.primaryDeviceId}`,
    `Blocked Attempt ID: ${params.conflictDeviceId}`,
    `IP: ${params.ip || "unknown"}`,
    `Action: License TEMPORARILY BLOCKED. Review in /admin to unblock or upgrade to 2 devices (+50%).`,
  ].join("\n");

  const webhookUrl = process.env.ADMIN_ALERT_WEBHOOK_URL?.trim();
  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: "multi_device_block", text, ...params, timestamp: new Date().toISOString() }),
      });
      return { sent: true, channel: "webhook" };
    } catch (err) {
      console.error("Failed to send admin webhook alert:", err);
    }
  }

  const callMeBotKey = process.env.CALLMEBOT_API_KEY?.trim();
  const digits = adminPhone.replace(/[^0-9]/g, "");
  if (callMeBotKey && digits) {
    try {
      const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(digits)}&text=${encodeURIComponent(
        text
      )}&apikey=${encodeURIComponent(callMeBotKey)}`;
      await fetch(url);
      return { sent: true, channel: "callmebot_whatsapp" };
    } catch (err) {
      console.error("Failed to send CallMeBot WhatsApp alert:", err);
    }
  }

  return { sent: false };
}
