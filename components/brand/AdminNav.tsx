"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/settings", label: "Settings" },
];

export default function AdminNav({ rightSlot }: { rightSlot?: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {items.map((it) => {
          const active = pathname === it.href;
          return (
            <Link
              key={it.href}
              href={it.href}
              className={`rounded-lg px-3 py-2 text-sm border transition-colors ${
                active
                  ? "border-white/30 bg-white/10"
                  : "border-white/10 hover:border-white/20 hover:bg-white/5"
              }`}
            >
              {it.label}
            </Link>
          );
        })}
      </div>
      <div className="flex items-center gap-2">{rightSlot}</div>
    </div>
  );
}