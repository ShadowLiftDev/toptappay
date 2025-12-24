import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { listReferrals } from "@/lib/data/queries";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);

    const { searchParams } = new URL(req.url);
    const referrerId = searchParams.get("referrerId") || undefined;
    const limit = Number(searchParams.get("limit") || 200);

    const rows = await listReferrals({
      referrerId,
      limit: Number.isFinite(limit) ? limit : 200,
    });

    return NextResponse.json({ referrals: rows }, { status: 200, headers: { "cache-control": "no-store" } });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Error" }, { status: 500 });
  }
}