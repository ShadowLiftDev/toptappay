import { adminDb } from "@/lib/firebase/firebase-admin";

export async function getAdminSummary() {
  const referrersSnap = await adminDb.collection("referrers").get();
  const referralsSnap = await adminDb.collection("referrals").get();

  let earned = 0, paid = 0, outstanding = 0;

  referrersSnap.forEach((d) => {
    const x = d.data() as any;
    earned += Number(x.earnedTotal || 0);
    paid += Number(x.paidTotal || 0);
    outstanding += Number(x.outstandingTotal || 0);
  });

  return {
    totals: {
      referrers: referrersSnap.size,
      referrals: referralsSnap.size,
      earned,
      paid,
      outstanding,
    },
  };
}

export async function listReferrers(limit = 200) {
  const snap = await adminDb
    .collection("referrers")
    .orderBy("createdAt", "desc")
    .limit(limit)
    .get();

  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
}

export async function listReferrals(params: { referrerId?: string; limit?: number }) {
  const limit = params.limit ?? 200;
  let q = adminDb.collection("referrals").orderBy("createdAt", "desc").limit(limit);

  if (params.referrerId) {
    q = adminDb
      .collection("referrals")
      .where("referrerId", "==", params.referrerId)
      .orderBy("createdAt", "desc")
      .limit(limit) as any;
  }

  const snap = await q.get();
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
}