import crypto from "node:crypto";

export type LicensePlan = "lifetime" | "yearly" | "monthly" | "trial";
export type LicenseTier = "pro" | "personal";
export type LicenseStatus = "active" | "revoked" | "expired" | "temp_blocked";

export interface LicensePayload {
  v: 1;
  lid: string;
  did: string;
  plan: LicensePlan;
  tier?: LicenseTier;
  maxDev?: 1 | 2;
  iat: number; // unix seconds
  exp: number | null; // unix seconds or null for lifetime
}

export function normalizeDeviceId(input: string): string {
  const cleaned = input.trim();
  if (!cleaned) return "";
  const match = /^([A-Za-z]{2,4})-([A-Fa-f0-9-]{8,64})$/.exec(cleaned);
  if (match) {
    return `${match[1].toUpperCase()}-${match[2].toLowerCase()}`;
  }
  return cleaned.replace(/\s+/g, "");
}

export function isValidDeviceId(input: string): boolean {
  const norm = normalizeDeviceId(input);
  return /^ZB-[a-f0-9]{32}$/.test(norm) || /^[A-Z]{2,4}-[a-f0-9]{16,40}$/.test(norm);
}

function getPrivateKey(): crypto.KeyObject {
  const b64 = process.env.LICENSE_SIGNING_PRIVATE_KEY;
  if (!b64) {
    throw new Error("LICENSE_SIGNING_PRIVATE_KEY is not configured.");
  }
  const pemOrDer = b64.includes("BEGIN PRIVATE KEY")
    ? b64.replace(/\\n/g, "\n")
    : Buffer.from(b64.trim(), "base64");
  return crypto.createPrivateKey(
    typeof pemOrDer === "string" ? pemOrDer : { key: pemOrDer, format: "der", type: "pkcs8" }
  );
}

function getPublicKey(): crypto.KeyObject {
  const pubB64 = process.env.LICENSE_SIGNING_PUBLIC_KEY;
  if (pubB64) {
    const pemOrDer = pubB64.includes("BEGIN PUBLIC KEY")
      ? pubB64.replace(/\\n/g, "\n")
      : Buffer.from(pubB64.trim(), "base64");
    return crypto.createPublicKey(
      typeof pemOrDer === "string" ? pemOrDer : { key: pemOrDer, format: "der", type: "spki" }
    );
  }
  return crypto.createPublicKey(getPrivateKey());
}

export function computeExpiryFromPlan(plan: LicensePlan, customExpiresAt?: string | null): Date | null {
  if (customExpiresAt) {
    const d = new Date(customExpiresAt);
    if (!Number.isNaN(d.getTime())) return d;
  }
  const now = Date.now();
  if (plan === "monthly") return new Date(now + 30 * 24 * 60 * 60 * 1000);
  if (plan === "yearly") return new Date(now + 365 * 24 * 60 * 60 * 1000);
  if (plan === "trial") return new Date(now + 7 * 24 * 60 * 60 * 1000);
  return null;
}

export function signLicenseCode(params: {
  licenseId: string;
  deviceId: string;
  plan: LicensePlan;
  tier?: LicenseTier;
  maxDevices?: 1 | 2;
  issuedAt?: Date;
  expiresAt?: Date | null;
}): string {
  const did = normalizeDeviceId(params.deviceId);
  const payload: LicensePayload = {
    v: 1,
    lid: params.licenseId,
    did,
    plan: params.plan,
    tier: params.tier || "pro",
    maxDev: params.maxDevices === 2 ? 2 : 1,
    iat: Math.floor((params.issuedAt?.getTime() ?? Date.now()) / 1000),
    exp: params.expiresAt ? Math.floor(params.expiresAt.getTime() / 1000) : null,
  };

  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = crypto.sign(null, Buffer.from(payloadB64, "utf8"), getPrivateKey());
  return `${payloadB64}.${signature.toString("base64url")}`;
}

export type VerifyCodeResult =
  | { ok: true; payload: LicensePayload }
  | {
      ok: false;
      error: string;
      code: "FORMAT" | "SIGNATURE" | "PAYLOAD" | "DEVICE_MISMATCH" | "EXPIRED";
      payload?: LicensePayload;
    };

export function verifyLicenseCode(rawCode: string, deviceId: string): VerifyCodeResult {
  const cleaned = rawCode.replace(/\s+/g, "");
  const parts = cleaned.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return { ok: false, error: "Invalid activation code format.", code: "FORMAT" };
  }

  const [payloadB64, sigB64] = parts;
  let sigValid = false;
  try {
    const sigBuf = Buffer.from(sigB64, "base64url");
    sigValid = crypto.verify(null, Buffer.from(payloadB64, "utf8"), getPublicKey(), sigBuf);
  } catch {
    return { ok: false, error: "Invalid license signature.", code: "SIGNATURE" };
  }

  if (!sigValid) {
    return { ok: false, error: "Invalid license signature.", code: "SIGNATURE" };
  }

  let payload: LicensePayload;
  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as Partial<LicensePayload>;
    if (
      decoded.v !== 1 ||
      typeof decoded.lid !== "string" ||
      typeof decoded.did !== "string" ||
      typeof decoded.iat !== "number" ||
      !decoded.plan
    ) {
      return { ok: false, error: "Invalid license payload.", code: "PAYLOAD" };
    }
    payload = {
      v: 1,
      lid: decoded.lid,
      did: normalizeDeviceId(decoded.did),
      plan: decoded.plan,
      tier: decoded.tier === "personal" ? "personal" : "pro",
      maxDev: decoded.maxDev === 2 ? 2 : 1,
      iat: decoded.iat,
      exp: typeof decoded.exp === "number" ? decoded.exp : null,
    };
  } catch {
    return { ok: false, error: "Invalid license payload.", code: "PAYLOAD" };
  }

  if (payload.exp !== null && payload.exp * 1000 < Date.now()) {
    return { ok: false, error: "This activation code has expired.", code: "EXPIRED", payload };
  }

  const normalizedClientDid = normalizeDeviceId(deviceId);
  if (!normalizedClientDid || payload.did !== normalizedClientDid) {
    // Include verified payload so caller can check 2-device allowance or record multi-device violation
    return {
      ok: false,
      error: "This activation code is bound to a different Device ID.",
      code: "DEVICE_MISMATCH",
      payload,
    };
  }

  return { ok: true, payload };
}
