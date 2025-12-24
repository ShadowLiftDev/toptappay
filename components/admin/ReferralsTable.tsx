"use client";

import { Table, Th, Td, Tr, TableEmpty } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";

export type ReferralRow = {
  id: string;
  code: string | null;
  status: "pending" | "qualified" | "void" | string;

  referrerId: string | null;
  referrerName: string | null;

  referredName: string | null;
  referredEmail: string | null;
  referredPhone: string | null;

  accountAmount: number | null;
  createdAt: number | null;
  qualifiedAt: number | null;
};

function money(n: number | null) {
  if (n == null || !Number.isFinite(n)) return "—";
  return `$${n.toLocaleString()}`;
}

function fmt(ts: number | null) {
  if (!ts) return "—";
  try {
    return new Date(ts).toLocaleString();
  } catch {
    return "—";
  }
}

export default function ReferralsTable({
  rows,
  loading,
  error,
  onApprove,
  onVoid,
  actionPendingId,
}: {
  rows: ReferralRow[];
  loading?: boolean;
  error?: string | null;
  onApprove?: (referralId: string) => void;
  onVoid?: (referralId: string) => void;
  actionPendingId?: string | null;
}) {
  if (loading) return <div className="text-sm opacity-70">Loading…</div>;
  if (error) return <div className="text-sm text-red-200">{error}</div>;
  if (!rows || rows.length === 0) return <TableEmpty>No referrals found.</TableEmpty>;

  return (
    <Table>
      <thead>
        <tr>
          <Th>Code</Th>
          <Th>Status</Th>
          <Th>Referrer</Th>
          <Th>Referred</Th>
          <Th className="text-right">Amount</Th>
          <Th>Created</Th>
          <Th>Qualified</Th>
          <Th className="text-right">Action</Th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => {
          const isQualified = r.status === "qualified";
          const isVoid = r.status === "void";
          const canAct = !isQualified && !isVoid;

          const pending = actionPendingId === r.id;

          return (
            <Tr key={r.id}>
              <Td className="font-mono text-[12px]">{r.code || "—"}</Td>
              <Td className="capitalize">{r.status}</Td>
              <Td>{r.referrerName || "—"}</Td>
              <Td className="opacity-80">
                <div className="space-y-0.5">
                  <div className="font-medium">{r.referredName || "—"}</div>
                  {(r.referredEmail || r.referredPhone) && (
                    <div className="text-xs opacity-70">
                      {r.referredEmail || r.referredPhone}
                    </div>
                  )}
                </div>
              </Td>
              <Td className="text-right">{money(r.accountAmount)}</Td>
              <Td>{fmt(r.createdAt)}</Td>
              <Td>{fmt(r.qualifiedAt)}</Td>
              <Td className="text-right">
                {canAct ? (
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      size="sm"
                      onClick={() => onApprove?.(r.id)}
                      disabled={pending}
                    >
                      {pending ? "Saving…" : "Approve"}
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => onVoid?.(r.id)}
                      disabled={pending}
                    >
                      Void
                    </Button>
                  </div>
                ) : (
                  <span className="text-xs opacity-70">
                    {isQualified ? "Approved" : "Voided"}
                  </span>
                )}
              </Td>
            </Tr>
          );
        })}
      </tbody>
    </Table>
  );
}