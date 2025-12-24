import { adminDb } from "@/lib/firebase/firebase-admin";

export type LeaderboardRow = {
  referrerId: string;
  name: string | null;
  emailMasked: string | null;
  phoneMasked: string | null;
  referralsCount: number;
  earnedTotal: number;
  paidTotal: number;
  outstandingTotal: number;
};

function maskEmail(email?: string | null): string | null {
  if (!email) return null;
  const [u, d] = email.split("@");
  if (!u || !d) return null;
  const head = u.slice(0, 2);
  return `${head}***@${d}`;
}

function maskPhone(phone?: string | null): string | null {
  if (!phone) return null;
  const digits = phone.replace(/[^\d]/g, "");
  if (digits.length < 4) return "****";
  return `***-***-${digits.slice(-4)}`;
}

export async function getLeaderboard(limit = 50): Promise<LeaderboardRow[]> {
  const snap = await adminDb
    .collection("referrers")
    .orderBy("earnedTotal", "desc")
    .limit(limit)
    .get();

  return snap.docs.map((d) => {
    const x = d.data() as any;
    return {
      referrerId: d.id,
      name: x.name || null,
      emailMasked: maskEmail(x.email || null),
      phoneMasked: maskPhone(x.phone || null),
      referralsCount: Number(x.referralsCount || 0),
      earnedTotal: Number(x.earnedTotal || 0),
      paidTotal: Number(x.paidTotal || 0),
      outstandingTotal: Number(x.outstandingTotal || 0),
    };
  });
}