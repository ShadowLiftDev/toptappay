"use client";

import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export type ReferralStatusFilter = "all" | "pending" | "qualified" | "void";

export default function FiltersBar({
  query,
  onQueryChange,
  status,
  onStatusChange,
  onRefresh,
}: {
  query: string;
  onQueryChange: (v: string) => void;
  status: ReferralStatusFilter;
  onStatusChange: (v: ReferralStatusFilter) => void;
  onRefresh: () => void;
}) {
  return (
    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-col gap-2 md:flex-row md:items-center">
        <div className="w-full md:w-80">
          <Input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search name, email/phone, code…"
          />
        </div>

        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value as ReferralStatusFilter)}
          className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-white/20"
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="qualified">Qualified</option>
          <option value="void">Void</option>
        </select>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="secondary" onClick={onRefresh}>
          Refresh
        </Button>
      </div>
    </div>
  );
}