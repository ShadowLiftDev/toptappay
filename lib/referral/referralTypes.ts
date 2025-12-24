import type { Timestamp as ClientTimestamp } from "firebase/firestore";
import type { Timestamp as AdminTimestamp } from "firebase-admin/firestore";

export type FirestoreTimestamp = ClientTimestamp | AdminTimestamp;

export type ReferrerStatus = "active" | "paused";
export type ReferralStatus = "submitted" | "qualified" | "paid" | "void";

export type RewardMode = "cash" | "points" | "count";

export interface ReferrerDoc {
  // identity
  name: string;
  email?: string | null;
  phone?: string | null;

  // referral identity
  referrerCode: string; // org-prefix-based code (NLB-XXXXXX)
  status: ReferrerStatus;

  // rollups (denormalized for speed)
  referralsCount: number;
  qualifiedCount: number;
  paidCount: number;

  earnedTotal: number;  // total earned (cash or points depending on rewardMode)
  paidTotal: number;    // total paid out
  outstandingTotal: number; // earnedTotal - paidTotal

  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;

  // Optional: TopTapPay-specific metadata (from intake)
  businessName?: string | null;
  accountAmount?: number | null; // portfolio/monthly volume
  posSystemType?: string | null;
}

export interface ReferralDoc {
  // linkage
  referrerId: string;    // referrers/{id}
  referrerCode: string;  // cached for easy lookup

  // referred “portfolio/client”
  referredName?: string | null;
  referredEmail?: string | null;
  referredPhone?: string | null;
  businessName?: string | null;

  // the amount/value that drives reward
  accountAmount?: number | null; // portfolio amount / monthly volume

  status: ReferralStatus;

  // payouts/rewards
  rewardMode: RewardMode;
  rewardAmount: number; // computed amount for this referral (cash/points/etc.)

  createdAt: FirestoreTimestamp;

  qualifiedAt?: FirestoreTimestamp;
  qualifiedByUid?: string | null;

  paidAt?: FirestoreTimestamp;
  paidByUid?: string | null;

  voidedAt?: FirestoreTimestamp;
  voidedByUid?: string | null;
  voidReason?: string | null;
}