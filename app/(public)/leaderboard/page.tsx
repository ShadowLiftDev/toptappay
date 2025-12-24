"use client";

import { useEffect, useMemo, useState } from "react";
import BrandHeader from "@/components/brand/BrandHeader";
import GateModal from "@/components/public/GateModal";
import LeaderboardTable from "@/components/public/LeaderboardTable";
import MyStatsCard from "@/components/public/MyStatsCard";

type PublicLeaderboardRow = {
  referrerId: string;
  name: string | null;
  totalEarned: number;          // qualified only
  qualifiedCount: number;       // qualified only
};

type PublicLeaderboardResponse = {
  me?: {
    referrerId: string;
    name: string | null;
    totalEarned: number;
    qualifiedCount: number;
    rank: number | null;
  } | null;
  leaderboard: PublicLeaderboardRow[];
};

export default function LeaderboardPage() {
  const [gateOpen, setGateOpen] = useState(false);
  const [gateHint, setGateHint] = useState<string>(""); // optional prefill (email/phone)
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const [data, setData] = useState<PublicLeaderboardResponse | null>(null);

  async function load() {
    setLoading(true);
    setErr(null);

    try {
      const res = await fetch("/api/public/leaderboard", {
        method: "GET",
        cache: "no-store",
      });

      if (res.status === 401) {
        setGateOpen(true);
        setData(null);
        return;
      }

      const json = (await res.json()) as any;
      if (!res.ok) throw new Error(json?.error || "Failed to load leaderboard");

      setData(json as PublicLeaderboardResponse);
      setGateOpen(false);
    } catch (e: any) {
      setErr(e?.message || "Failed to load leaderboard");
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const leaderboard = data?.leaderboard ?? [];
  const me = data?.me ?? null;

  const topFive = useMemo(() => leaderboard.slice(0, 5), [leaderboard]);

  return (
    <main className="min-h-screen">
      <BrandHeader
        title="Referral Earnings Board"
        subtitle="Live rankings based on qualified referrals only."
      />

      <section className="mx-auto max-w-5xl px-4 pb-16 pt-6 space-y-4">
        {err && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-100">
            {err}
          </div>
        )}

        {/* My stats */}
        <MyStatsCard me={me} totalReferrers={leaderboard.length} loading={loading} />

        {/* Top 5 highlight */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">Top 5</h2>
            <button
              onClick={load}
              className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs hover:bg-white hover:text-black"
              disabled={loading}
            >
              {loading ? "Loading…" : "Refresh"}
            </button>
          </div>

          <div className="mt-3">
            <LeaderboardTable rows={topFive} />
          </div>
        </div>

        {/* Full leaderboard */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <h2 className="text-sm font-semibold">Full Leaderboard</h2>
          <p className="text-xs opacity-70 mt-1">
            Only qualified referrals count toward payouts and ranking.
          </p>

          <div className="mt-3">
            <LeaderboardTable rows={leaderboard} />
          </div>
        </div>
      </section>

      <GateModal
        open={gateOpen}
        initialValue={gateHint}
        onClose={() => setGateOpen(false)}
        onVerified={() => load()} // re-fetch after cookie is set
      />
    </main>
  );
}