import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/server/adminAuth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const session = getAdminSession(req);
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, username: session.u });
}
