import { cookies } from "next/headers";

const COOKIE_ADMIN = "ttp_admin";
const COOKIE_GATE = "ttp_gate";

type CookieOptions = {
  maxAgeSeconds?: number;
  path?: string;
};

async function jar() {
  // Next 16 typings may treat cookies() as async
  return await cookies();
}

export async function setAdminSession(value: string, opts: CookieOptions = {}) {
  const c = await jar();
  c.set(COOKIE_ADMIN, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: opts.path ?? "/",
    maxAge: opts.maxAgeSeconds ?? 60 * 60 * 12, // 12h
  });
}

export async function getAdminSession(): Promise<string | null> {
  const c = await jar();
  return c.get(COOKIE_ADMIN)?.value ?? null;
}

export async function clearAdminSession() {
  const c = await jar();
  c.set(COOKIE_ADMIN, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function setGateSession(value: string, opts: CookieOptions = {}) {
  const c = await jar();
  c.set(COOKIE_GATE, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: opts.path ?? "/",
    maxAge: opts.maxAgeSeconds ?? 60 * 30, // 30m
  });
}

export async function getGateSession(): Promise<string | null> {
  const c = await jar();
  return c.get(COOKIE_GATE)?.value ?? null;
}

export async function clearGateSession() {
  const c = await jar();
  c.set(COOKIE_GATE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}