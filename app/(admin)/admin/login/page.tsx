"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { getClientAuth } from "@/lib/firebase/firebase-client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

async function parseJsonSafe<T = any>(res: Response): Promise<T> {
  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) {
    const json = (await res.json()) as any;
    if (!res.ok) throw new Error(json?.error || `HTTP ${res.status}`);
    return json as T;
  }
  const text = await res.text();
  throw new Error(`Non-JSON (HTTP ${res.status}): ${text.slice(0, 200)}`);
}

export default function AdminLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);

    const em = email.trim();
    const pw = password.trim();
    if (!em || !pw) {
      setErr("Please enter both email and password.");
      return;
    }

    try {
      setLoading(true);

      // 1) Firebase sign in
      const auth = getClientAuth();
      const cred = await signInWithEmailAndPassword(auth, em, pw);
      const token = await cred.user.getIdToken();

      // 2) Establish server-side admin session (ttp_admin cookie)
      const res = await fetch("/api/admin/session", {
        method: "POST",
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      await parseJsonSafe(res);

      // 3) Redirect
      const next = searchParams.get("next");
      const target = next && next.startsWith("/admin") ? next : "/admin";
      router.push(target);
    } catch (e: any) {
      const msg =
        e?.code === "auth/invalid-credential" ||
        e?.code === "auth/wrong-password"
          ? "Invalid email or password."
          : e?.message || "Failed to sign in.";
      setErr(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-sm w-full rounded-2xl border border-white/10 bg-white/5 backdrop-blur p-6 shadow-lg">
        <div className="text-center mb-4">
          <p className="text-xs uppercase tracking-wide opacity-60">Admin Access</p>
          <h1 className="text-xl font-semibold mt-1">TopTapPay Admin Login</h1>
        </div>

        {err && (
          <p className="mb-3 text-xs text-red-400 bg-red-500/10 border border-red-500/30 rounded-md px-3 py-2">
            {err}
          </p>
        )}

        <form onSubmit={handleSubmit} className="grid gap-3 text-sm">
          <Input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@example.com"
            type="email"
          />

          <Input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            type="password"
          />

          <Button type="submit" disabled={loading}>
            {loading ? "Signing in…" : "Sign in to Admin"}
          </Button>
        </form>

        <p className="mt-4 text-[11px] text-center opacity-60">
          Admin access is restricted. If you believe you should have access,
          contact the organization owner.
        </p>
      </div>
    </main>
  );
}