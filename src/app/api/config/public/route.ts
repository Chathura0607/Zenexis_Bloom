import { NextResponse } from "next/server";
import { DEFAULT_BRAND_CONFIG } from "@/lib/accounts";
import { fetchBrandConfigFromDb } from "@/lib/server/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const brand = await fetchBrandConfigFromDb();
    return NextResponse.json({ brand });
  } catch (err) {
    console.error("Failed to fetch public brand config:", err);
    return NextResponse.json({ brand: DEFAULT_BRAND_CONFIG });
  }
}
