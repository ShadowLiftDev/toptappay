import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/firebase-admin";
import { getGateSession, clearGateSession } from "@/lib/auth/sessions";
import { getLeaderboard } from "@/lib/referral/leaderboardService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const MAX_AGE_MS = 30 * 60 * 1000; // 30 minutes

function decodeGatePayload(token: string) {
  const json = Buffer.from(token, "base64url").toString("utf8");
  return JSON.parse(json) as { referrerId: string; iat: number };
}

export async function GET(req: NextRequest) {
  try {
    const token = getGateSession();
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let payload: { referrerId: string; iat: number };
    try {
      payload = decodeGatePayload(token);
    } catch {
      clearGateSession();
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const age = Date.now() - (payload.iat || 0);
    if (!payload.referrerId || !payload.iat || age > MAX_AGE_MS) {
      clearGateSession();
      return NextResponse.json({ error: "Session expired" }, { status: 401 });
    }

    // Ensure the referrer still exists
    const refSnap = await adminDb.collection("referrers").doc(payload.referrerId).get();
    if (!refSnap.exists) {
      clearGateSession();
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const limit = Number(searchParams.get("limit") || 50);

    const rows = await getLeaderboard(Number.isFinite(limit) ? limit : 50);

    return NextResponse.json(
      { ok: true, leaderboard: rows },
      { status: 200, headers: { "cache-control": "no-store" } },
    );
  } catch (e: any) {
    console.error("public/leaderboard GET error:", e);
    return NextResponse.json({ error: e?.message || "Error" }, { status: 500 });
  }
}