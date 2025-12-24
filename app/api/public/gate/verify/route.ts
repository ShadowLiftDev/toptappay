import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/firebase-admin";
import { getGateSession, clearGateSession } from "@/lib/auth/sessions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const MAX_AGE_MS = 30 * 60 * 1000; // 30 minutes

function decodeGatePayload(token: string) {
  const json = Buffer.from(token, "base64url").toString("utf8");
  return JSON.parse(json) as { referrerId: string; iat: number };
}

export async function GET(_req: NextRequest) {
  try {
    const token = getGateSession();
    if (!token) {
      return NextResponse.json({ ok: false }, { status: 401 });
    }

    let payload: { referrerId: string; iat: number };
    try {
      payload = decodeGatePayload(token);
    } catch {
      clearGateSession();
      return NextResponse.json({ ok: false }, { status: 401 });
    }

    if (!payload?.referrerId || !payload?.iat) {
      clearGateSession();
      return NextResponse.json({ ok: false }, { status: 401 });
    }

    const age = Date.now() - payload.iat;
    if (age > MAX_AGE_MS) {
      clearGateSession();
      return NextResponse.json({ ok: false, error: "Session expired." }, { status: 401 });
    }

    const refSnap = await adminDb.collection("referrers").doc(payload.referrerId).get();
    if (!refSnap.exists) {
      clearGateSession();
      return NextResponse.json({ ok: false }, { status: 401 });
    }

    return NextResponse.json(
      { ok: true, referrerId: payload.referrerId },
      { status: 200, headers: { "cache-control": "no-store" } },
    );
  } catch (e: any) {
    console.error("public/gate/verify GET error:", e);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}