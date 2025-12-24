"use client";

import { Table, Th, Td, Tr, TableEmpty } from "@/components/ui/Table";

export type ReferrerRow = {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  referralCode: string | null;

  qualifiedCount: number;
  earnedTotal: number;
  outstandingTotal: number;
  paidTotal: number;

  createdAt?: number | null;
};

function money(n: number) {
  if (!Number.isFinite(n)) return "—";
  return `$${n.toLocaleString()}`;
}

export default function ReferrersTable({
  rows,
  loading,
  error,
  onSelect,
}: {
  rows: ReferrerRow[];
  loading?: boolean;
  error?: string | null;
  onSelect?: (row: ReferrerRow) => void;
}) {
  if (loading) return <div className="text-sm opacity-70">Loading…</div>;
  if (error) return <div className="text-sm text-red-200">{error}</div>;
  if (!rows || rows.length === 0) return <TableEmpty>No referrers found.</TableEmpty>;

  return (
    <Table>
      <thead>
        <tr>
          <Th>Referrer</Th>
          <Th>Contact</Th>
          <Th>Code</Th>
          <Th className="text-right">Qualified</Th>
          <Th className="text-right">Earned</Th>
          <Th className="text-right">Outstanding</Th>
          <Th className="text-right">Paid</Th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <Tr
            key={r.id}
            className={onSelect ? "cursor-pointer" : ""}
            onClick={() => onSelect?.(r)}
            title={onSelect ? "Click for details" : undefined}
          >
            <Td className="font-medium">{r.name || "—"}</Td>
            <Td className="opacity-80">
              {(r.email || r.phone) ? (
                <div className="space-y-0.5">
                  {r.email && <div className="truncate max-w-[220px]">{r.email}</div>}
                  {r.phone && <div className="truncate max-w-[220px]">{r.phone}</div>}
                </div>
              ) : (
                "—"
              )}
            </Td>
            <Td className="font-mono text-[12px]">{r.referralCode || "—"}</Td>
            <Td className="text-right">{r.qualifiedCount ?? 0}</Td>
            <Td className="text-right">{money(r.earnedTotal ?? 0)}</Td>
            <Td className="text-right">{money(r.outstandingTotal ?? 0)}</Td>
            <Td className="text-right">{money(r.paidTotal ?? 0)}</Td>
          </Tr>
        ))}
      </tbody>
    </Table>
  );
}
