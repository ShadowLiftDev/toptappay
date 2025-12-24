"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import ExportButtons from "@/components/admin/ExportButtons";
import FiltersBar, { type ReferralStatusFilter } from "@/components/admin/FiltersBar";
import KpiCards, { type AdminSummary } from "@/components/admin/KpiCards";
import ReferrersTable, { type ReferrerRow } from "@/components/admin/ReferrersTable";
import ReferralsTable, { type ReferralRow } from "@/components/admin/ReferralsTable";

import { getIdToken } from "@/lib/firebase/firebase-client";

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

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(false);

  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [referrers, setReferrers] = useState<ReferrerRow[]>([]);
  const [referrals, setReferrals] = useState<ReferralRow[]>([]);

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ReferralStatusFilter>("all");

  const [error, setError] = useState<string | null>(null);
  const [actionPendingId, setActionPendingId] = useState<string | null>(null);

  async function authedFetch(url: string, init?: RequestInit) {
    const token = await getIdToken();
    if (!token) throw new Error("Not signed in. Please log into the admin console.");

    return fetch(url, {
      ...(init || {}),
      cache: "no-store",
      headers: {
        ...(init?.headers || {}),
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async function loadAll() {
    setLoading(true);
    setError(null);

    try {
      const [sRes, rrRes, rfRes] = await Promise.all([
        authedFetch("/api/admin/summary"),
        authedFetch("/api/admin/referrers"),
        authedFetch("/api/admin/referrals"),
      ]);

      const s = await parseJsonSafe<AdminSummary>(sRes);
      const rr = await parseJsonSafe<{ referrers: ReferrerRow[] }>(rrRes);
      const rf = await parseJsonSafe<{ referrals: ReferralRow[] }>(rfRes);

      setSummary(s ?? null);
      setReferrers(rr?.referrers ?? []);
      setReferrals(rf?.referrals ?? []);
    } catch (e: any) {
      console.error("Admin load error:", e);
      setError(e?.message || "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleReferralAction(referralId: string, action: "qualify" | "void") {
    setActionPendingId(referralId);
    setError(null);

    try {
      const res = await authedFetch("/api/admin/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ referralId, action }),
      });

      const json = await parseJsonSafe<{ status?: string; qualifiedAt?: number }>(res);

      // update table row fast
      setReferrals((cur) =>
        cur.map((r) => {
          if (r.id !== referralId) return r;
          const nextStatus = json.status ?? (action === "qualify" ? "qualified" : "void");
          return {
            ...r,
            status: nextStatus,
            qualifiedAt:
              json.qualifiedAt ??
              (action === "qualify" ? Date.now() : r.qualifiedAt),
          };
        }),
      );

      // refresh summary + referrers (qualified affects totals)
      const [sRes, rrRes] = await Promise.all([
        authedFetch("/api/admin/summary"),
        authedFetch("/api/admin/referrers"),
      ]);
      setSummary(await parseJsonSafe<AdminSummary>(sRes));
      setReferrers((await parseJsonSafe<{ referrers: ReferrerRow[] }>(rrRes)).referrers ?? []);
    } catch (e: any) {
      console.error("Referral action error:", e);
      setError(e?.message || "Failed to update referral");
    } finally {
      setActionPendingId(null);
    }
  }

  const filteredReferrers = useMemo(() => {
    const t = query.trim().toLowerCase();
    if (!t) return referrers;
    return referrers.filter((r) =>
      [r.name, r.email, r.phone, r.referralCode, r.id]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(t)),
    );
  }, [referrers, query]);

  const filteredReferrals = useMemo(() => {
    const t = query.trim().toLowerCase();
    return referrals
      .filter((r) => {
        if (status === "all") return true;
        return String(r.status).toLowerCase() === status;
      })
      .filter((r) => {
        if (!t) return true;
        return [
          r.code,
          r.status,
          r.referrerName,
          r.referrerId,
          r.referredName,
          r.referredEmail,
          r.referredPhone,
        ]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(t));
      });
  }, [referrals, query, status]);

  return (
    <main className="min-h-screen">
      <section className="mx-auto max-w-6xl p-6 space-y-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
            <p className="text-xs opacity-70 mt-1">
              Referrals do not count until an admin approves (qualifies) them.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ExportButtons />
            <Link
              href="/api/public/gate/logout"
              className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm hover:bg-white/10"
              title="Clears public gate cookie (ttp_gate)."
            >
              Gate Logout
            </Link>
          </div>
        </div>

        <KpiCards summary={summary} />

        <FiltersBar
          query={query}
          onQueryChange={setQuery}
          status={status}
          onStatusChange={setStatus}
          onRefresh={loadAll}
        />

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
            {error}
          </div>
        )}

        <div className="grid gap-6">
          <div>
            <h2 className="text-sm font-semibold mb-2">Referrers</h2>
            <ReferrersTable rows={filteredReferrers} loading={loading} error={null} />
          </div>

          <div>
            <h2 className="text-sm font-semibold mb-2">Referrals</h2>
            <ReferralsTable
              rows={filteredReferrals}
              loading={loading}
              error={null}
              onApprove={(id) => handleReferralAction(id, "qualify")}
              onVoid={(id) => handleReferralAction(id, "void")}
              actionPendingId={actionPendingId}
            />
          </div>
        </div>
      </section>
    </main>
  );
}