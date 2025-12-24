import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { createOrGetReferrer, createReferral } from "@/lib/referral/referralService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function POST(req: NextRequest) {
  try {
    // staff/admin only (email/password login)
    const { uid } = await requireAdmin(req);

    const body = await req.json();

    // Required: referred client / portfolio info
    const referredName = String(body?.name || "").trim();
    const accountAmount = Number(body?.accountAmount || 0);

    if (!referredName) {
      return NextResponse.json({ error: "Name is required." }, { status: 400 });
    }
    if (!Number.isFinite(accountAmount) || accountAmount <= 0) {
      return NextResponse.json({ error: "Account amount must be > 0." }, { status: 400 });
    }

    // Optional referrer info
    const referrerName = String(body?.referrerName || "").trim();
    const referrerId = String(body?.referrerId || "").trim(); // could be used later

    // If you’re capturing referrer contact on intake, include it here
    const referrerEmail = body?.referrerEmail ?? null;
    const referrerPhone = body?.referrerPhone ?? null;

    // For MVP: if referrerName is missing, we create a referral without linkage? (No.)
    // We require referrerName or referrerId to attach.
    if (!referrerName) {
      return NextResponse.json(
        { error: "Referrer name is required to attach a referral." },
        { status: 400 }
      );
    }

    // 1) create/get referrer
    const referrer = await createOrGetReferrer({
      name: referrerName,
      email: referrerEmail,
      phone: referrerPhone,
    });

    // 2) create submitted referral (NOT counted until qualify)
    await createReferral({
      referrerId: referrer.id,
      referredName,
      referredEmail: body?.email ?? null,
      referredPhone: body?.phone ?? null,
      businessName: body?.businessName ?? null,
      accountAmount,
    });

    return NextResponse.json({ ok: true, referrerId: referrer.id }, { status: 200 });
  } catch (e: any) {
    console.error("intake POST error:", e);
    return NextResponse.json({ error: e?.message || "Error" }, { status: 500 });
  }
}