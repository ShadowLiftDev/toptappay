"use client";

import * as React from "react";

export function Table({
  className = "",
  ...props
}: React.TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="w-full overflow-auto rounded-xl border border-white/10">
      <table
        className={["w-full text-sm", className].join(" ")}
        {...props}
      />
    </div>
  );
}

export function Th({
  className = "",
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={[
        "bg-black/30 px-3 py-2 text-left text-[11px] uppercase tracking-wide opacity-80",
        className,
      ].join(" ")}
      {...props}
    />
  );
}

export function Td({
  className = "",
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={["px-3 py-2 border-t border-white/5", className].join(" ")} {...props} />
  );
}

export function Tr({
  className = "",
  ...props
}: React.HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr className={["hover:bg-white/5", className].join(" ")} {...props} />
  );
}

export function TableEmpty({
  children = "No data.",
}: {
  children?: React.ReactNode;
}) {
  return (
    <div className="p-4 text-sm opacity-70">
      {children}
    </div>
  );
}