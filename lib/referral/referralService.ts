import { adminDb, FieldValue, Timestamp } from "@/lib/firebase/firebase-admin";
import { normalizeEmail, normalizePhone } from "@/lib/utils/normalize";
import { validateInt } from "@/lib/utils/validators";
import { makeReferralCode } from "@/lib/referral/referralCodes";
import { calcTierReward, type Tier } from "@/lib/referral/tierCalc";
import type { ReferralDoc, ReferrerDoc, RewardMode, ReferralStatus } from "@/lib/referral/referralTypes";
import { appConfig } from "@/src/config/appConfig";

type CreateReferrerInput = {
  name: string;
  email?: string | null;
  phone?: string | null;

  // optional TopTapPay extensions
  businessName?: string | null;
  accountAmount?: number | null;
  posSystemType?: string | null;
};

type CreateReferralInput = {
  referrerId: string;

  referredName?: string | null;
  referredEmail?: string | null;
  referredPhone?: string | null;
  businessName?: string | null;
  accountAmount?: number | null;

  rewardMode?: RewardMode;
};

function nowTs() {
  return Timestamp.now();
}

/** You can hardcode tiers here for MVP, then move to appConfig later */
function getDefaultTiers(): Tier[] {
  // Example tiers; adjust later in Settings or appConfig
  return [
    { trigger: 10000, rewardAmount: 25, label: "$10k+" },
    { trigger: 25000, rewardAmount: 50, label: "$25k+" },
    { trigger: 50000, rewardAmount: 100, label: "$50k+" },
    { trigger: 100000, rewardAmount: 200, label: "$100k+" },
  ];
}

/** Find existing referrer by email/phone (normalized) */
async function findReferrerByContact(emailN: string | null, phoneN: string | null) {
  if (!emailN && !phoneN) return null;

  if (emailN) {
    const snap = await adminDb
      .collection("referrers")
      .where("email", "==", emailN)
      .limit(1)
      .get();
    if (!snap.empty) return snap.docs[0]!;
  }

  if (phoneN) {
    const snap = await adminDb
      .collection("referrers")
      .where("phone", "==", phoneN)
      .limit(1)
      .get();
    if (!snap.empty) return snap.docs[0]!;
  }

  return null;
}

/** Create or return existing referrer */
export async function createOrGetReferrer(input: CreateReferrerInput) {
  const name = (input.name || "").trim();
  if (!name) throw new Error("Missing referrer name.");

  const email = normalizeEmail(input.email);
  const phone = normalizePhone(input.phone);

  const existing = await findReferrerByContact(email, phone);
  if (existing) {
    // Optional: update metadata on existing referrer
    await existing.ref.update({
      name,
      email: email ?? existing.get("email") ?? null,
      phone: phone ?? existing.get("phone") ?? null,
      businessName: input.businessName ?? existing.get("businessName") ?? null,
      accountAmount: input.accountAmount ?? existing.get("accountAmount") ?? null,
      posSystemType: input.posSystemType ?? existing.get("posSystemType") ?? null,
      updatedAt: nowTs(),
    });
    return { id: existing.id, ...(existing.data() as any) };
  }

  // Create new
  const referrerCode = makeReferralCode(appConfig.orgPrefix);
  const doc: ReferrerDoc = {
    name,
    email: email ?? null,
    phone: phone ?? null,

    referrerCode,
    status: "active",

    referralsCount: 0,
    qualifiedCount: 0,
    paidCount: 0,

    earnedTotal: 0,
    paidTotal: 0,
    outstandingTotal: 0,

    createdAt: nowTs(),
    updatedAt: nowTs(),

    businessName: input.businessName ?? null,
    accountAmount: input.accountAmount ?? null,
    posSystemType: input.posSystemType ?? null,
  };

  const ref = await adminDb.collection("referrers").add(doc as any);
  return { id: ref.id, ...doc };
}

/** Create a referral linked to a referrer; updates rollups */
export async function createReferral(input: CreateReferralInput) {
  if (!input.referrerId) throw new Error("Missing referrerId.");

  const referrerRef = adminDb.collection("referrers").doc(input.referrerId);
  const referrerSnap = await referrerRef.get();
  if (!referrerSnap.exists) throw new Error("Referrer not found.");

  const referrer = referrerSnap.data() as any;
  const referrerCode = String(referrer.referrerCode || "");

  const accountAmount = input.accountAmount != null
    ? validateInt(input.accountAmount, { min: 0, allowNull: true })
    : null;

  const rewardMode: RewardMode = input.rewardMode || "cash";
  const tiers = getDefaultTiers();

  const tier = accountAmount != null ? calcTierReward(accountAmount, tiers) : null;
  const rewardAmount = tier ? tier.rewardAmount : 0;

  const referral: ReferralDoc = {
    referrerId: input.referrerId,
    referrerCode,

    referredName: (input.referredName || "").trim() || null,
    referredEmail: normalizeEmail(input.referredEmail),
    referredPhone: normalizePhone(input.referredPhone),
    businessName: (input.businessName || "").trim() || null,

    accountAmount: accountAmount ?? null,

    status: "submitted",
    rewardMode,
    rewardAmount,

    createdAt: nowTs(),
  };

// Transaction: create referral + increment ONLY submitted count (optional)
// We do NOT add earned/outstanding until admin qualifies.
await adminDb.runTransaction(async (tx) => {
  const rSnap = await tx.get(referrerRef);
  if (!rSnap.exists) throw new Error("Referrer disappeared.");

  const referralRef = adminDb.collection("referrals").doc();

  tx.set(referralRef, referral as any);

  // Optional: track raw submissions as referralsCount
  tx.update(referrerRef, {
    referralsCount: FieldValue.increment(1),
    updatedAt: nowTs(),
  });
});

  return { ok: true };
}

/** Admin action on a referral */
export async function adminUpdateReferralStatus(args: {
  referralId: string;
  action: "qualify" | "void" | "markPaid";
  adminUid: string;
  voidReason?: string | null;
}) {
  const { referralId, action, adminUid } = args;
  if (!referralId) throw new Error("Missing referralId.");

  const referralRef = adminDb.collection("referrals").doc(referralId);

  await adminDb.runTransaction(async (tx) => {
    const snap = await tx.get(referralRef);
    if (!snap.exists) throw new Error("Referral not found.");

    const r = snap.data() as any;
    const referrerId = r.referrerId as string;
    const rewardAmount = Number(r.rewardAmount || 0);
    const status = String(r.status || "submitted") as ReferralStatus;

    const referrerRef = adminDb.collection("referrers").doc(referrerId);
    const referrerSnap = await tx.get(referrerRef);
    if (!referrerSnap.exists) throw new Error("Referrer not found.");

    // Guardrails
    if (action === "qualify") {
      if (status === "qualified" || status === "paid") return;
      if (status === "void") throw new Error("Cannot qualify a voided referral.");

      tx.update(referralRef, {
        status: "qualified",
        qualifiedAt: nowTs(),
        qualifiedByUid: adminUid,
      });

      tx.update(referrerRef, {
        qualifiedCount: FieldValue.increment(1),
        earnedTotal: FieldValue.increment(rewardAmount),
        outstandingTotal: FieldValue.increment(rewardAmount),
        updatedAt: nowTs(),
        });
      return;
    }

    if (action === "markPaid") {
      if (status !== "qualified") throw new Error("Only qualified referrals can be marked paid.");
      tx.update(referralRef, {
        status: "paid",
        paidAt: nowTs(),
        paidByUid: adminUid,
      });

      tx.update(referrerRef, {
        paidCount: FieldValue.increment(1),
        paidTotal: FieldValue.increment(rewardAmount),
        outstandingTotal: FieldValue.increment(-rewardAmount),
        updatedAt: nowTs(),
      });
      return;
    }

    if (action === "void") {
      if (status === "paid") throw new Error("Cannot void a paid referral.");
      if (status === "void") return;

      const wasQualified = status === "qualified";

      tx.update(referralRef, {
        status: "void",
        voidedAt: nowTs(),
        voidedByUid: adminUid,
        voidReason: (args.voidReason || "").trim() || null,
      });

        // always reduce referralsCount (it was created/submitted)
      tx.update(referrerRef, {
        referralsCount: FieldValue.increment(-1),
        ...(wasQualified ? { qualifiedCount: FieldValue.increment(-1) } : {}),
        ...(wasQualified
            ? {
                earnedTotal: FieldValue.increment(-rewardAmount),
                outstandingTotal: FieldValue.increment(-rewardAmount),
            }
            : {}),
        updatedAt: nowTs(),
        });

      return;
    }

    throw new Error("Unsupported action.");
  });

  return { ok: true };
}