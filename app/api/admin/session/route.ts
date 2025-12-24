import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase/firebase-admin";
import { setAdminSession, clearAdminSession } from "@/lib/auth/sessions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

async function getBearer(req: NextRequest) {
  const h = req.headers.get("authorization") || "";
  const m = h.match(/^Bearer\s+(.+)$/i);
  return m?.[1] ?? null;
}

async function isOwnerForTopTapPay(uid: string) {
  // Assumes: org is fixed for this white-label app
  const orgId = "toptappay";

  // roles doc path used in your older code: orgs/{orgId}/roles/{uid}
  const snap = await adminDb.doc(`orgs/${orgId}/roles/${uid}`).get();
  if (!snap.exists) return false;
  const data = snap.data() as any;
  const role = (data?.role || data?.name || data?.type || data?.access) ?? null;

  // if your schema is { role: "owner" }, this works
  return role === "owner";
}

export async function POST(req: NextRequest) {
  try {
    const token = await getBearer(req);
    if (!token) {
      return NextResponse.json({ error: "Missing Authorization token" }, { status: 401 });
    }

    const decoded = await adminAuth.verifyIdToken(token);
    const uid = decoded.uid;

    const ok = await isOwnerForTopTapPay(uid);
    if (!ok) {
      clearAdminSession();
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    // Set httpOnly cookie gate
    setAdminSession("1", { maxAgeSeconds: 60 * 60 * 12 });

    return NextResponse.json(
      { ok: true },
      { status: 200, headers: { "cache-control": "no-store" } },
    );
  } catch (e: any) {
    clearAdminSession();
    return NextResponse.json(
      { error: e?.message || "Failed to create session" },
      { status: 500 },
    );
  }
}

export async function DELETE() {
  clearAdminSession();
  return NextResponse.json({ ok: true }, { status: 200 });
}