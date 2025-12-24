export type ValidationErrorMap = Record<string, string>;

export function isEmail(s: string): boolean {
  // simple, practical email check
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
}

export function requireOneOf(fields: Record<string, any>, keys: string[]) {
  for (const k of keys) {
    const v = fields[k];
    if (typeof v === "string" && v.trim()) return;
    if (v != null && v !== "") return;
  }
  throw new Error(`Missing one of: ${keys.join(", ")}`);
}

export function validateInt(
  value: any,
  opts: { min?: number; max?: number; allowNull?: boolean } = {},
): number | null {
  if (value == null || value === "") return opts.allowNull ? null : 0;
  const n = Number(value);
  if (!Number.isFinite(n)) throw new Error("Invalid number");
  const i = Math.trunc(n);

  if (opts.min != null && i < opts.min) throw new Error(`Must be ≥ ${opts.min}`);
  if (opts.max != null && i > opts.max) throw new Error(`Must be ≤ ${opts.max}`);
  return i;
}