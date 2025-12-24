import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const ADMIN_COOKIE = "ttp_admin";

export const config = {
  matcher: ["/admin/:path*"],
};

export function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  // Always allow the login route
  if (path === "/admin/login") return NextResponse.next();

  // Gate everything else under /admin/*
  const hasAdmin = req.cookies.get(ADMIN_COOKIE)?.value;
  if (!hasAdmin) {
    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = "/admin/login";
    loginUrl.searchParams.set("next", path + req.nextUrl.search);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}