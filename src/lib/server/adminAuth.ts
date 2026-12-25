import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export const ADMIN_COOKIE_NAME = "zb_admin_session";
export const DEVICE_COOKIE_NAME = "zb_device_session";

function getSessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("ADMIN_SESSION_SECRET must be set (minimum 16 characters).");
  }
  return secret;
}

function signHmac(data: string): string {
  return crypto.createHmac("sha256", getSessionSecret()).update(data).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function verifyAdminCredentials(username: string, password: string): boolean {
  const expectedUser = process.env.ADMIN_USERNAME || "admin";
  const expectedPass = process.env.ADMIN_PASSWORD;
  if (!expectedPass) {
    throw new Error("ADMIN_PASSWORD is not configured in environment variables.");
  }
  return safeEqual(username.trim(), expectedUser.trim()) && safeEqual(password, expectedPass);
}

export interface AdminSessionPayload {
  u: string;
  exp: number;
}

export function createSignedToken<T extends object>(payload: T): string {
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signHmac(body);
  return `${body}.${sig}`;
}

export function verifySignedToken<T extends { exp: number }>(token: string | undefined): T | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  try {
    const expectedSig = signHmac(parts[0]);
    if (!safeEqual(parts[1], expectedSig)) return null;
    const payload = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8")) as T;
    if (typeof payload.exp !== "number" || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export function setAdminSessionCookie(res: NextResponse, username: string): void {
  const exp = Date.now() + 24 * 60 * 60 * 1000;
  const token = createSignedToken<AdminSessionPayload>({ u: username, exp });
  res.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 24 * 60 * 60,
  });
}

export function clearAdminSessionCookie(res: NextResponse): void {
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export function getAdminSession(req: NextRequest): AdminSessionPayload | null {
  try {
    const raw = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
    return verifySignedToken<AdminSessionPayload>(raw);
  } catch {
    return null;
  }
}

export interface DeviceSessionPayload {
  kind: "license" | "trial";
  did: string;
  lid?: string;
  exp: number;
}

export function setDeviceSessionCookie(res: NextResponse, payload: Omit<DeviceSessionPayload, "exp">, maxAgeSeconds: number): void {
  const token = createSignedToken<DeviceSessionPayload>({
    ...payload,
    exp: Date.now() + maxAgeSeconds * 1000,
  });
  res.cookies.set(DEVICE_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  });
}

export function clearDeviceSessionCookie(res: NextResponse): void {
  res.cookies.set(DEVICE_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export function getDeviceSession(req: NextRequest): DeviceSessionPayload | null {
  try {
    const raw = req.cookies.get(DEVICE_COOKIE_NAME)?.value;
    return verifySignedToken<DeviceSessionPayload>(raw);
  } catch {
    return null;
  }
}
