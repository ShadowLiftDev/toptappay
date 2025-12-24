"use client";

import { Button } from "@/components/ui/Button";

type ExportType = "summary" | "referrers" | "referrals";
type ExportFormat = "json" | "csv" | "pdf";

function linkFor(type: ExportType, format: ExportFormat) {
  return `/api/admin/export?type=${encodeURIComponent(type)}&format=${encodeURIComponent(format)}`;
}

export default function ExportButtons() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <a href={linkFor("summary", "json")}>
        <Button variant="secondary" size="sm">Summary JSON</Button>
      </a>
      <a href={linkFor("referrers", "csv")}>
        <Button variant="secondary" size="sm">Referrers CSV</Button>
      </a>
      <a href={linkFor("referrals", "csv")}>
        <Button variant="secondary" size="sm">Referrals CSV</Button>
      </a>

      {/* Optional - will 501 if pdf-lib not installed */}
      <a href={linkFor("summary", "pdf")}>
        <Button variant="ghost" size="sm">Summary PDF</Button>
      </a>
    </div>
  );
}