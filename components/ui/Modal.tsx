"use client";

import * as React from "react";

export function Modal({
  open,
  title,
  children,
  onClose,
  footer,
  widthClass = "max-w-lg",
}: {
  open: boolean;
  title?: string;
  children: React.ReactNode;
  onClose: () => void;
  footer?: React.ReactNode;
  widthClass?: string;
}) {
  React.useEffect(() => {
    if (!open) return;

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4"
      onClick={onClose}
    >
      <div
        className={[
          "w-full rounded-2xl border border-white/15 bg-black/60 backdrop-blur",
          "shadow-xl",
          widthClass,
        ].join(" ")}
        onClick={(e) => e.stopPropagation()}
      >
        {(title || onClose) && (
          <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10">
            <div className="text-sm font-semibold">{title || ""}</div>
            <button
              onClick={onClose}
              className="rounded-lg border border-white/10 px-2 py-1 text-xs hover:bg-white/10"
              aria-label="Close modal"
            >
              Close
            </button>
          </div>
        )}

        <div className="px-4 py-4">{children}</div>

        {footer && (
          <div className="px-4 py-3 border-t border-white/10">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}