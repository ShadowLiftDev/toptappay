"use client";

import Link from "next/link";
import { branding } from "@/src/brand/branding";

type Props = {
  href?: string;
  size?: "sm" | "md";
  showName?: boolean;
};

export default function AppLogo({
  href = "/",
  size = "md",
  showName = true,
}: Props) {
  const iconSize = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  const nameSize = size === "sm" ? "text-sm" : "text-base";

  return (
    <Link href={href} className="flex items-center gap-3">
      {branding.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={branding.logoUrl}
          alt={`${branding.name} logo`}
          className={`${iconSize} rounded-md object-contain`}
        />
      ) : (
        <div
          className={`${iconSize} rounded-md grid place-items-center border border-white/15 bg-white/5`}
          title={branding.name}
        >
          <span className="text-lg">{branding.accentEmoji || "✨"}</span>
        </div>
      )}

      {showName && (
        <div className="leading-tight">
          <div className={`font-semibold ${nameSize}`}>{branding.name}</div>
          {branding.tagline && (
            <div className="text-[11px] opacity-70 -mt-0.5">
              {branding.tagline}
            </div>
          )}
        </div>
      )}
    </Link>
  );
}