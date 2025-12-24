"use client";

import * as React from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md";

export function Button({
  className = "",
  variant = "primary",
  size = "md",
  disabled,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
}) {
  const base =
    "inline-flex items-center justify-center rounded-lg border transition-colors select-none " +
    "disabled:opacity-60 disabled:cursor-not-allowed";

  const sizes =
    size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm";

  const styles: Record<Variant, string> = {
    primary:
      "border-white/15 bg-white text-black hover:bg-white/90",
    secondary:
      "border-white/15 bg-white/10 text-white hover:bg-white/15",
    ghost:
      "border-transparent bg-transparent text-white hover:bg-white/10",
    danger:
      "border-red-400/40 bg-red-500/10 text-red-100 hover:bg-red-500/20",
  };

  return (
    <button
      disabled={disabled}
      className={[base, sizes, styles[variant], className].join(" ")}
      {...props}
    />
  );
}