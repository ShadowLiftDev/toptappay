import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { adminUpdateReferralStatus } from "@/lib/referral/referralService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function POST(req: NextRequest) {
  try {
    const { uid } = await requireAdmin(req);

    const body = await req.json();
    const referralId = String(body?.referralId || "").trim();
    const action = String(body?.action || "").trim() as "qualify" | "void" | "markPaid";
    const voidReason = body?.voidReason ?? null;

    if (!referralId) {
      return NextResponse.json({ error: "Missing referralId" }, { status: 400 });
    }
    if (!["qualify", "void", "markPaid"].includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    await adminUpdateReferralStatus({
      referralId,
      action,
      adminUid: uid,
      voidReason,
    });

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (e: any) {
    console.error("admin/actions POST error:", e);
    return NextResponse.json({ error: e?.message || "Error" }, { status: 500 });
  }
}