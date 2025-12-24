"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import type { LeaderboardRow } from "@/components/public/LeaderboardTable";

function money(n: number) {
  if (!Number.isFinite(n)) return "—";
  return `$${n.toLocaleString()}`;
}

export default function MyStatsCard({
  myReferrerId,
  rows,
}: {
  myReferrerId: string | null;
  rows: LeaderboardRow[];
}) {
  const me = myReferrerId
    ? rows.find((r) => r.id === myReferrerId) || null
    : null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>My Stats</CardTitle>
        <CardDescription>
          Your totals appear after referrals are approved by admin.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!myReferrerId ? (
          <div className="text-sm opacity-70">Unlock the leaderboard to view your stats.</div>
        ) : !me ? (
          <div className="text-sm opacity-70">No stats found yet for your account.</div>
        ) : (
          <div className="grid gap-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="opacity-70">Name</span>
              <span className="font-medium">{me.name || "—"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="opacity-70">Qualified referrals</span>
              <span className="font-medium">{me.referrals ?? 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="opacity-70">Earned</span>
              <span className="font-medium">{money(me.earnedTotal ?? 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="opacity-70">Outstanding</span>
              <span className="font-medium">{money(me.outstandingTotal ?? 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="opacity-70">Paid</span>
              <span className="font-medium">{money(me.paidTotal ?? 0)}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}