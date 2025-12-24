"use client";

import { Table, Th, Td, Tr, TableEmpty } from "@/components/ui/Table";

export type LeaderboardRow = {
  id: string;
  name: string; // displayName
  referrals: number; // qualifiedCount
  earnedTotal: number;
  outstandingTotal: number;
  paidTotal: number;
};

function money(n: number) {
  if (!Number.isFinite(n)) return "—";
  return `$${n.toLocaleString()}`;
}

export default function LeaderboardTable({
  rows,
  loading,
  error,
}: {
  rows: LeaderboardRow[];
  loading?: boolean;
  error?: string | null;
}) {
  if (loading) return <div className="text-sm opacity-70">Loading…</div>;
  if (error) return <div className="text-sm text-red-200">{error}</div>;
  if (!rows || rows.length === 0) return <TableEmpty>No leaderboard data yet.</TableEmpty>;

  return (
    <Table>
      <thead>
        <tr>
          <Th>#</Th>
          <Th>Referrer</Th>
          <Th className="text-right">Qualified</Th>
          <Th className="text-right">Earned</Th>
          <Th className="text-right">Outstanding</Th>
          <Th className="text-right">Paid</Th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r, idx) => (
          <Tr key={r.id}>
            <Td className="opacity-70">{idx + 1}</Td>
            <Td className="font-medium">{r.name || "—"}</Td>
            <Td className="text-right">{r.referrals ?? 0}</Td>
            <Td className="text-right">{money(r.earnedTotal ?? 0)}</Td>
            <Td className="text-right">{money(r.outstandingTotal ?? 0)}</Td>
            <Td className="text-right">{money(r.paidTotal ?? 0)}</Td>
          </Tr>
        ))}
      </tbody>
    </Table>
  );
}