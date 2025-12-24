"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import BrandHeader from "@/components/brand/BrandHeader";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

function money(n: number) {
  if (!Number.isFinite(n)) return "—";
  return `$${Math.round(n).toLocaleString()}`;
}

function pct(n: number) {
  if (!Number.isFinite(n)) return "—";
  return `${n.toFixed(2)}%`;
}

function toNumber(v: string) {
  const n = Number(String(v).replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : 0;
}

/**
 * Percent of monthly volume currently lost to fees:
 * (Current Fees + Other Fees + Misc Fees) / Monthly Volume * 100
 *
 * This matches: "You would save X% of your monthly volume by switching"
 */
function calcPercentSaved(
  monthlyVolume: number,
  currentFees: number,
  otherFees: number,
  miscFees: number,
) {
  if (!monthlyVolume || monthlyVolume <= 0) return 0;
  const fees = currentFees + otherFees + miscFees;
  return (fees / monthlyVolume) * 100;
}

export default function PublicLandingPage() {
  // Calculator state (strings so users can type commas)
  const [monthlyVolume, setMonthlyVolume] = useState("");
  const [currentFees, setCurrentFees] = useState("");
  const [otherFees, setOtherFees] = useState("");
  const [miscFees, setMiscFees] = useState("");

  // Parsed numbers (safe for commas)
  const mv = useMemo(() => toNumber(monthlyVolume), [monthlyVolume]);
  const cf = useMemo(() => toNumber(currentFees), [currentFees]);
  const of = useMemo(() => toNumber(otherFees), [otherFees]);
  const mf = useMemo(() => toNumber(miscFees), [miscFees]);

  // Totals
  const totalFees = useMemo(() => cf + of + mf, [cf, of, mf]);

  const monthlySavings = totalFees;
  const yearlySavings = monthlySavings * 12;

  // After-switch assumption (TopTapPay replaces fees)
  const afterMonthlyFees = 0;

  // % of monthly volume currently lost to fees
  const percentSaved = useMemo(
    () => calcPercentSaved(mv, cf, of, mf),
    [mv, cf, of, mf],
  );

  // Keep the UI cards, but make the math consistent
  const estimatedMonthly = monthlySavings;
  const estimatedYearly = yearlySavings;

  return (
    <main className="min-h-screen bg-black text-white">
      {/* Top Header */}
      <div className="border-b border-white/10 bg-black/60 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
          <BrandHeader />
          <div className="text-xs opacity-70 hidden sm:block">
            Partner Program
          </div>
        </div>
      </div>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="relative overflow-hidden rounded-3xl border border-amber-400/30 bg-gradient-to-b from-black via-black to-amber-500/5 p-6 sm:p-10 shadow-[0_0_60px_rgba(245,158,11,0.12)]">
          <div
            className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full blur-3xl opacity-30"
            style={{
              background:
                "radial-gradient(circle at center, rgba(245,158,11,0.9), transparent 60%)",
            }}
            aria-hidden="true"
          />

          <div className="grid gap-4 text-center">
            <h1 className="text-2xl sm:text-4xl font-semibold text-amber-200">
              See What Your Business Could Keep{" "}
              <span className="text-white/90">
                With the Right Payment Strategy.
              </span>
            </h1>
            <p className="text-sm sm:text-base text-white/70">
              Calculate your savings, refer a business, or switch your own
              processing — no pressure, no contracts.
            </p>
          </div>

          {/* Action tiles */}
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <Card className="border-amber-400/20 bg-white/5 hover:bg-white/10 transition">
              <CardHeader>
                <CardTitle className="text-amber-200 flex items-center gap-2">
                  <span aria-hidden>🧮</span> Calculate My Savings
                </CardTitle>
                <CardDescription className="text-white/65">
                  Estimate your savings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => {
                    document
                      .getElementById("savings-calculator")
                      ?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                  }}
                >
                  Open Calculator
                </Button>
              </CardContent>
            </Card>

            <Card className="border-amber-400/20 bg-white/5 hover:bg-white/10 transition">
              <CardHeader>
                <CardTitle className="text-amber-200 flex items-center gap-2">
                  <span aria-hidden>🤝</span> Refer a Business
                </CardTitle>
                <CardDescription className="text-white/65">
                  Earn for every referral
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/intake">
                  <Button className="w-full">Submit a Referral</Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="border-amber-400/20 bg-white/5 hover:bg-white/10 transition">
              <CardHeader>
                <CardTitle className="text-amber-200 flex items-center gap-2">
                  <span aria-hidden>🏪</span> Switch My Business
                </CardTitle>
                <CardDescription className="text-white/65">
                  Upgrade &amp; save today
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/intake">
                  <Button variant="secondary" className="w-full">
                    Get Started
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Calculator */}
      <section
        id="savings-calculator"
        className="mx-auto max-w-6xl px-4 pb-10"
      >
        <Card className="border-amber-400/20 bg-white/5">
          <CardHeader className="text-center">
            <CardTitle className="text-amber-200">Savings Calculator</CardTitle>
            <CardDescription className="text-white/70">
              Enter your monthly volume and fees to calculate how much of your
              volume you keep by switching.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <div className="grid gap-3 md:grid-cols-4">
              <div className="grid gap-1">
                <label className="text-xs opacity-70">Monthly Volume</label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={monthlyVolume}
                  onChange={(e) => setMonthlyVolume(e.target.value)}
                  placeholder="30,000"
                />
              </div>

              <div className="grid gap-1">
                <label className="text-xs opacity-70">Current Fees</label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={currentFees}
                  onChange={(e) => setCurrentFees(e.target.value)}
                  placeholder="750"
                />
              </div>

              <div className="grid gap-1">
                <label className="text-xs opacity-70">Other Fees</label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={otherFees}
                  onChange={(e) => setOtherFees(e.target.value)}
                  placeholder="120"
                />
              </div>

              <div className="grid gap-1">
                <label className="text-xs opacity-70">Misc Fees</label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={miscFees}
                  onChange={(e) => setMiscFees(e.target.value)}
                  placeholder="60"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              <div className="text-xs opacity-70">
                Formula:{" "}
                <span className="font-mono">(MV + CF + OF + MF) / MV × 100</span>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  onClick={() => {
                    setMonthlyVolume("");
                    setCurrentFees("");
                    setOtherFees("");
                    setMiscFees("");
                  }}
                >
                  Reset
                </Button>
                <Link href="/intake">
                  <Button>Send This As a Referral</Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Before / After + Summary */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {/* BEFORE */}
          <div className="rounded-xl border border-red-400/40 bg-red-500/10 p-4">
            <p className="text-xs uppercase tracking-wide text-red-300">
              Before TopTapPay
            </p>
            <p className="text-sm opacity-80 mt-1">Monthly Fees</p>
            <p className="text-2xl font-bold text-red-300">
              {money(monthlySavings)}
            </p>
            <p className="text-xs opacity-70 mt-1">Fees deducted from your volume</p>
          </div>

          {/* AFTER */}
          <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-4">
            <p className="text-xs uppercase tracking-wide text-emerald-300">
              After TopTapPay
            </p>
            <p className="text-sm opacity-80 mt-1">Monthly Fees</p>
            <p className="text-2xl font-bold text-emerald-300">
              {money(afterMonthlyFees)}
            </p>
            <p className="text-xs opacity-70 mt-1">No processing fee drag</p>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-amber-400/40 bg-black/70 p-5 text-center space-y-2">
          <p className="text-sm opacity-80">You would save approximately</p>

          <p className="text-4xl font-bold text-amber-300">
            {mv > 0 ? pct(percentSaved) : "—"}
          </p>

          <p className="text-sm opacity-80">
            of your monthly volume by switching
          </p>

          <p className="text-xs opacity-70 mt-2">
            That’s{" "}
            <span className="font-semibold text-amber-200">
              {money(monthlySavings)}
            </span>{" "}
            per month (
            <span className="font-semibold text-amber-200">
              {money(yearlySavings)}
            </span>{" "}
            per year).
          </p>
        </div>

        {/* Results band (like the mock) */}
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <Card className="border-amber-400/20 bg-white/5">
            <CardHeader>
              <CardTitle className="text-sm text-white/80">
                Estimated Monthly Fees
              </CardTitle>
              <CardDescription className="text-white/60">
                Based on your fee inputs
              </CardDescription>
            </CardHeader>
            <CardContent className="text-3xl font-semibold text-amber-200">
              {money(estimatedMonthly)}
              <span className="text-sm font-normal text-white/60">
                {" "}
                / month
              </span>
            </CardContent>
          </Card>

          <Card className="border-amber-400/20 bg-white/5">
            <CardHeader>
              <CardTitle className="text-sm text-white/80">
                Estimated Yearly Fees
              </CardTitle>
              <CardDescription className="text-white/60">
                Monthly × 12
              </CardDescription>
            </CardHeader>
            <CardContent className="text-3xl font-semibold text-amber-200">
              {money(estimatedYearly)}
              <span className="text-sm font-normal text-white/60">
                {" "}
                / year 
              </span>
            </CardContent>
          </Card>

          <Card className="border-amber-400/20 bg-white/5">
            <CardHeader>
              <CardTitle className="text-sm text-white/80">
                % Saved Per Month
              </CardTitle>
              <CardDescription className="text-white/60">
                Percent of volume currently lost to fees
              </CardDescription>
            </CardHeader>
            <CardContent className="text-3xl font-semibold text-amber-200">
              {mv > 0 ? pct(percentSaved) : "—"}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Trust strip */}
      <section className="mx-auto max-w-6xl px-4 pb-12">
        <div className="rounded-3xl border border-white/10 bg-white/5 px-6 py-8">
          <div className="text-center">
            <div className="text-xs uppercase tracking-wide text-white/60">
              Trusted by restaurants, retail &amp; services
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-black/40 px-4 py-4 text-center">
              <div className="text-sm font-semibold text-amber-200">Clover</div>
              <div className="text-xs text-white/60 mt-1">
                POS compatibility
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/40 px-4 py-4 text-center">
              <div className="text-sm font-semibold text-amber-200">Toast</div>
              <div className="text-xs text-white/60 mt-1">
                Restaurant-ready
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/40 px-4 py-4 text-center">
              <div className="text-sm font-semibold text-amber-200">Square</div>
              <div className="text-xs text-white/60 mt-1">Fast onboarding</div>
            </div>
          </div>

          <div className="mt-7 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-black/40 p-5">
              <div className="text-sm font-semibold text-amber-200">
                Know a business that accepts cards?
              </div>
              <div className="text-xs text-white/70 mt-1">
                Refer businesses, we do the rest. Earn commissions on qualified
                referrals.
              </div>
              <div className="mt-3">
                <Link href="/intake">
                  <Button>Submit a Referral</Button>
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/40 p-5">
              <div className="text-sm font-semibold text-amber-200">
                Get a full breakdown
              </div>
              <div className="text-xs text-white/70 mt-1">
                Bring your statements — we’ll map fees and show opportunities
                clearly.
              </div>
              <div className="mt-3">
                <Link href="/intake">
                  <Button variant="secondary">Get Full Breakdown</Button>
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/40 p-5">
              <div className="text-sm font-semibold text-amber-200">
                Ready to switch your business?
              </div>
              <ul className="text-xs text-white/70 mt-2 space-y-1">
                <li>✓ No long-term contracts</li>
                <li>✓ Works with many POS systems</li>
                <li>✓ White-glove support</li>
              </ul>
              <div className="mt-3">
                <Link href="/intake">
                  <Button variant="secondary">Get Started</Button>
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-center gap-3 text-xs text-white/60">
            <Link className="underline hover:text-white" href="/leaderboard">
              View Leaderboard
            </Link>
            <span className="opacity-40">•</span>
            <Link className="underline hover:text-white" href="/admin/login">
              Admin Login
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 py-8 text-center text-xs text-white/50">
        Powered by Amanzai • Referral Partner Program
      </footer>
    </main>
  );
}