import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/firebase-admin";
import { normalizeEmail, normalizePhone } from "@/lib/utils/normalize";
import { setGateSession } from "@/lib/auth/sessions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type GateStartBody = {
  email?: string | null;
  phone?: string | null;
};

function encodeGatePayload(payload: any) {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

async function findReferrerByContact(emailN: string | null, phoneN: string | null) {
  if (!emailN && !phoneN) return null;

  if (emailN) {
    const snap = await adminDb
      .collection("referrers")
      .where("email", "==", emailN)
      .limit(1)
      .get();
    if (!snap.empty) return snap.docs[0];
  }

  if (phoneN) {
    const snap = await adminDb
      .collection("referrers")
      .where("phone", "==", phoneN)
      .limit(1)
      .get();
    if (!snap.empty) return snap.docs[0];
  }

  return null;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as GateStartBody;

    const emailN = normalizeEmail(body?.email ?? null);
    const phoneN = normalizePhone(body?.phone ?? null);

    if (!emailN && !phoneN) {
      return NextResponse.json(
        { error: "Enter an email or phone number." },
        { status: 400 },
      );
    }

    const refDoc = await findReferrerByContact(emailN, phoneN);
    if (!refDoc) {
      // Don’t leak which emails exist; keep it generic.
      return NextResponse.json(
        { error: "We couldn’t verify that entry. Please double-check and try again." },
        { status: 404 },
      );
    }

    const payload = {
      referrerId: refDoc.id,
      iat: Date.now(),
      // optional trace:
      // email: emailN, phone: phoneN,
    };

    const token = encodeGatePayload(payload);

    // cookie lasts 30 minutes by default (from sessions.ts)
    setGateSession(token);

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (e: any) {
    console.error("public/gate/start POST error:", e);
    return NextResponse.json(
      { error: e?.message || "Error" },
      { status: 500 },
    );
  }
}