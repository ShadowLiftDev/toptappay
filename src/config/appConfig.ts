export type RewardMode = "cash" | "points" | "count";
export type LeaderboardMode = "earned" | "referrals" | "points";

export const appConfig = {
  orgId: process.env.TOPTAPPAY_ORG_ID || "default-org",
  orgPrefix: process.env.TOPTAPPAY_ORG_PREFIX || "TTP",

  rewardMode: (process.env.TOPTAPPAY_REWARD_MODE as RewardMode) || "cash",
  leaderboardMode:
    (process.env.TOPTAPPAY_LEADERBOARD_MODE as LeaderboardMode) || "earned",

  // Simple “self-running” referral lifecycle
  statuses: ["submitted", "qualified", "paid", "void"] as const,
};