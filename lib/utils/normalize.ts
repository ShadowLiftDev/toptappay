export function normalizeEmail(email?: string | null): string | null {
  const v = (email || "").trim().toLowerCase();
  if (!v) return null;
  return v;
}

export function normalizePhone(phone?: string | null): string | null {
  const raw = (phone || "").trim();
  if (!raw) return null;

  // Keep digits only
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return null;

  // Basic US normalize:
  // 10 digits => +1XXXXXXXXXX
  // 11 digits starting with 1 => +1XXXXXXXXXX
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;

  // Fallback: store as +<digits> when possible
  return digits.startsWith("+") ? digits : `+${digits}`;
}