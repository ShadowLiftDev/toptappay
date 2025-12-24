export type Tier = {
  trigger: number;      // minimum amount
  rewardAmount: number; // cash payout (or points)
  label: string;
};

export function calcTierReward(amount: number, tiers: Tier[]): Tier | null {
  if (!Number.isFinite(amount) || amount <= 0) return null;
  // choose highest tier where trigger <= amount
  const sorted = [...tiers].sort((a, b) => a.trigger - b.trigger);
  let best: Tier | null = null;
  for (const t of sorted) {
    if (amount >= t.trigger) best = t;
  }
  return best;
}