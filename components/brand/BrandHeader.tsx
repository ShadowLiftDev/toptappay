"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AppLogo from "@/components/brand/AppLogo";

type NavItem = { href: string; label: string };

export default function BrandHeader({
  items,
  rightSlot,
}: {
  items?: NavItem[];
  rightSlot?: React.ReactNode;
}) {
  const pathname = usePathname();

  const nav: NavItem[] =
    items ??
    [
      { href: "/leaderboard", label: "Leaderboard" },
      { href: "/intake", label: "Intake" },
      { href: "/admin", label: "Admin" },
    ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-black/60 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between gap-3">
        <AppLogo />

        <nav className="hidden md:flex items-center gap-2 text-sm">
          {nav.map((it) => {
            const active = pathname === it.href;
            return (
              <Link
                key={it.href}
                href={it.href}
                className={`rounded-lg px-3 py-2 border transition-colors ${
                  active
                    ? "border-white/30 bg-white/10"
                    : "border-white/10 hover:border-white/20 hover:bg-white/5"
                }`}
              >
                {it.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {rightSlot}
          <div className="md:hidden flex items-center gap-2 text-xs">
            <Link
              href="/leaderboard"
              className="rounded-lg border border-white/10 px-2 py-1 hover:bg-white/5"
            >
              Board
            </Link>
            <Link
              href="/admin"
              className="rounded-lg border border-white/10 px-2 py-1 hover:bg-white/5"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}