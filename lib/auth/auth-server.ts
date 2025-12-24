import { headers as nextHeaders, cookies as nextCookies } from "next/headers";
import { getAuth } from "firebase-admin/auth";
import { adminDb } from "@/lib/firebase/firebase-admin";

const DEV_KEY = process.env.DEV_TEST_KEY || "";
const IS_PROD = process.env.NODE_ENV === "production";

type SimpleHeaders = { get(name: string): string | null };

function parseCookieHeader(header: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(";")) {
    const [k, ...rest] = part.split("=");
    const key = k?.trim();
    if (!key) continue;
    out[key] = decodeURIComponent(rest.join("=").trim() || "");
  }
  return out;
}

async function getHeaderCookieViews(req?: Request): Promise<{
  h: SimpleHeaders;
  readCookie: (name: string) => string;
}> {
  if (req) {
    const map = parseCookieHeader(req.headers.get("cookie"));
    return { h: { get: (n) => req.headers.get(n) }, readCookie: (n) => map[n] ?? "" };
  }

  const hRaw = await nextHeaders();
  const cRaw = await nextCookies();
  return {
    h: { get: (n) => hRaw.get(n) },
    readCookie: (name) => cRaw.get(name)?.value ?? "",
  };
}

export async function requireUser(req?: Request) {
  const { h, readCookie } = await getHeaderCookieViews(req);

  // DEV OVERRIDES disabled in prod
  if (!IS_PROD && DEV_KEY) {
    const devKeyHdr = h.get("x-dev-key");
    const devRoleHdr = (h.get("x-dev-role") || "owner").toLowerCase();
    if (devKeyHdr && devKeyHdr === DEV_KEY) return { uid: `__dev__:${devRoleHdr}` } as any;

    const devOn = readCookie("dev_testmode") === "on";
    const devKey = readCookie("dev_key");
    const devRole = (readCookie("dev_role") || "owner").toLowerCase();
    if (devOn && devKey === DEV_KEY) return { uid: `__dev__:${devRole}` } as any;
  }

  const raw = h.get("authorization") || "";
  const m = raw.match(/^Bearer\s+(.+)$/i);
  const token = m?.[1];
  if (!token) throw new Error("Missing or invalid authorization.");

  return await getAuth().verifyIdToken(token);
}

export type AdminRole = "owner" | "admin";

export async function requireAdminRole(
  orgId: string,
  uid: string,
  req?: Request
): Promise<AdminRole> {
  // dev user?
  if (!IS_PROD && uid.startsWith("__dev__")) {
    const roleFromUid = (uid.split(":")[1] || "owner") as AdminRole;
    if (roleFromUid === "owner" || roleFromUid === "admin") return roleFromUid;
    throw new Error("Forbidden");
  }

  const snap = await adminDb.doc(`orgs/${orgId}/roles/${uid}`).get();
  const role = (snap.exists ? (snap.data()?.role as any) : null) as AdminRole | null;

  if (!role || (role !== "owner" && role !== "admin")) throw new Error("Forbidden");
  return role;
}