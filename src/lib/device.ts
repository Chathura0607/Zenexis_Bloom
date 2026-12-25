const DEVICE_ID_STORAGE_KEY = "zenexis-device-id:v1";

function fallbackHex(length: number): string {
  const chars = "0123456789abcdef";
  let out = "";
  for (let i = 0; i < length; i++) {
    out += chars[Math.floor(Math.random() * 16)];
  }
  return out;
}

export async function getOrCreateDeviceId(): Promise<string> {
  if (typeof window === "undefined") return "";

  const existing = window.localStorage.getItem(DEVICE_ID_STORAGE_KEY);
  if (existing && /^ZB-[a-f0-9]{32}$/.test(existing)) {
    return existing;
  }

  let randomSeed = "";
  try {
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    randomSeed = Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    randomSeed = fallbackHex(32);
  }

  const fingerprint = [
    navigator.userAgent || "",
    navigator.language || "",
    `${window.screen?.width || 0}x${window.screen?.height || 0}`,
    Intl.DateTimeFormat().resolvedOptions().timeZone || "",
    randomSeed,
    String(Date.now()),
  ].join("|");

  let hex = randomSeed;
  try {
    const enc = new TextEncoder().encode(fingerprint);
    const digest = await window.crypto.subtle.digest("SHA-256", enc);
    hex = Array.from(new Uint8Array(digest))
      .slice(0, 16)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    hex = randomSeed.slice(0, 32).padEnd(32, "0");
  }

  const id = `ZB-${hex}`;
  window.localStorage.setItem(DEVICE_ID_STORAGE_KEY, id);
  return id;
}

export function getSavedDeviceId(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(DEVICE_ID_STORAGE_KEY) || "";
}
