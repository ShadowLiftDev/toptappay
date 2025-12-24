"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";

export type AdminSummary = {
  totals: {
    referrers: number;
    referrals: number;
    qualifiedReferrals: number;
    pendingReferrals: number;
    voidReferrals: number;
    totalEarned: number;
    totalOutstanding: number;
    totalPaid: number;
  };
};

function money(n: number) {
  if (!Number.isFinite(n)) return "—";
  return `$${n.toLocaleString()}`;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
      <div className="text-[11px] opacity-70">{label}</div>
      <div className="text-base font-semibold mt-0.5">{value}</div>
    </div>
  );
}

export default function KpiCards({
  summary,
}: {
  summary: AdminSummary | null;
}) {
  const t = summary?.totals;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Overview</CardTitle>
        <CardDescription>Totals reflect approved (qualified) referrals only.</CardDescription>
      </CardHeader>
      <CardContent>
        {!t ? (
          <div className="text-sm opacity-70">No summary data yet.</div>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Referrers" value={String(t.referrers ?? 0)} />
            <Stat label="Referrals" value={String(t.referrals ?? 0)} />
            <Stat label="Qualified" value={String(t.qualifiedReferrals ?? 0)} />
            <Stat label="Pending" value={String(t.pendingReferrals ?? 0)} />
            <Stat label="Voided" value={String(t.voidReferrals ?? 0)} />
            <Stat label="Total Earned" value={money(t.totalEarned ?? 0)} />
            <Stat label="Outstanding" value={money(t.totalOutstanding ?? 0)} />
            <Stat label="Paid" value={money(t.totalPaid ?? 0)} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}