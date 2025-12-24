import { NextRequest, NextResponse } from "next/server";
import { clearGateSession } from "@/lib/auth/sessions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function POST(_req: NextRequest) {
  clearGateSession();
  return NextResponse.json({ ok: true }, { status: 200 });
}