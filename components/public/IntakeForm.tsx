"use client";

import { useMemo, useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

type Payload = {
  referrerName: string | null;
  referrerEmail: string | null;
  referrerPhone: string | null;

  referredName: string;
  referredEmail: string | null;
  referredPhone: string | null;

  businessName: string | null;
  accountAmount: number; // monthly volume
  posSystemType: string | null;
  externalAccountId: string | null;

  // NEW fee inputs + computed %
  currentFees: number | null;
  otherFees: number | null;
  miscFees: number | null;
  percentSavedPerMonth: number | null;
};

function toNumOrNull(v: string): number | null {
  const n = Number(v);
  if (!Number.isFinite(n)) return null;
  return n;
}

function fmtPct(v: number | null): string {
  if (v == null) return "—";
  return `${v.toFixed(2)}%`;
}

export default function IntakeForm() {
  // referrer
  const [referrerName, setReferrerName] = useState("");
  const [referrerEmail, setReferrerEmail] = useState("");
  const [referrerPhone, setReferrerPhone] = useState("");

  // referred portfolio / client
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [monthlyVolume, setMonthlyVolume] = useState(""); // was accountAmount
  const [posSystemType, setPosSystemType] = useState("");
  const [externalAccountId, setExternalAccountId] = useState("");

  // NEW fee inputs
  const [currentFees, setCurrentFees] = useState("");
  const [otherFees, setOtherFees] = useState("");
  const [miscFees, setMiscFees] = useState("");

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const calc = useMemo(() => {
    const mv = toNumOrNull(monthlyVolume);
    const cf = toNumOrNull(currentFees) ?? 0;
    const of = toNumOrNull(otherFees) ?? 0;
    const mf = toNumOrNull(miscFees) ?? 0;

    if (mv == null || mv <= 0) {
      return {
        ok: false,
        monthlyVolume: mv,
        totalFees: cf + of + mf,
        percent: null as number | null,
      };
    }

    const totalFees = cf + of + mf;

    // EXACT EQUATION REQUESTED:
    // (Monthly volume + Current Fees + Other Fees + Misc Fees) / Monthly Volume * 100
    const percent = ((mv + totalFees) / mv) * 100;

    return {
      ok: true,
      monthlyVolume: mv,
      totalFees,
      percent,
    };
  }, [monthlyVolume, currentFees, otherFees, miscFees]);

  async function submit() {
    try {
      setErr(null);
      setMsg(null);
      setLoading(true);

      if (!name.trim()) throw new Error("Referred client name is required");

      const mv = toNumOrNull(monthlyVolume);
      if (mv == null || mv <= 0) {
        throw new Error("Monthly volume must be greater than 0");
      }

      // Require at least one referrer identifier so we can gate later
      const hasRefContact = referrerEmail.trim() || referrerPhone.trim();
      if (!hasRefContact) {
        throw new Error("Referrer email or phone is required.");
      }

      const payload: Payload = {
        referrerName: referrerName.trim() || null,
        referrerEmail: referrerEmail.trim() || null,
        referrerPhone: referrerPhone.trim() || null,

        referredName: name.trim(),
        referredEmail: email.trim() || null,
        referredPhone: phone.trim() || null,

        businessName: businessName.trim() || null,
        accountAmount: mv,
        posSystemType: posSystemType.trim() || null,
        externalAccountId: externalAccountId.trim() || null,

        // NEW
        currentFees: toNumOrNull(currentFees),
        otherFees: toNumOrNull(otherFees),
        miscFees: toNumOrNull(miscFees),
        percentSavedPerMonth: calc.percent,
      };

      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = (await res.json()) as any;
      if (!res.ok) throw new Error(json?.error || "Failed to submit intake");

      setMsg("Submitted. This referral is pending until admin approves.");

      // clear form (leave fees optional—up to you; clearing them too)
      setName("");
      setEmail("");
      setPhone("");
      setBusinessName("");
      setMonthlyVolume("");
      setPosSystemType("");
      setExternalAccountId("");
      setCurrentFees("");
      setOtherFees("");
      setMiscFees("");
    } catch (e: any) {
      setErr(e?.message || "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-5">
      <header className="space-y-1">
        <h1 className="text-xl font-semibold">Intake</h1>
        <p className="text-sm opacity-70">
          Admin must qualify the referral before it counts toward payouts.
        </p>
      </header>

      {err && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-100">
          {err}
        </div>
      )}
      {msg && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100">
          {msg}
        </div>
      )}

      {/* Referrer */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold opacity-90">Referrer</h2>
        <Input
          label="Referrer Name (optional)"
          value={referrerName}
          onChange={(e) => setReferrerName(e.target.value)}
        />
        <div className="grid gap-3 md:grid-cols-2">
          <Input
            label="Referrer Email (required or phone)"
            value={referrerEmail}
            onChange={(e) => setReferrerEmail(e.target.value)}
          />
          <Input
            label="Referrer Phone (required or email)"
            value={referrerPhone}
            onChange={(e) => setReferrerPhone(e.target.value)}
          />
        </div>
      </div>

      {/* Referred portfolio */}
      <div className="space-y-3 border-t border-white/10 pt-4">
        <h2 className="text-sm font-semibold opacity-90">Referred Portfolio</h2>

        <Input
          label="Client Name *"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <div className="grid gap-3 md:grid-cols-2">
          <Input
            label="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            label="Phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <Input
          label="Business Name"
          value={businessName}
          onChange={(e) => setBusinessName(e.target.value)}
        />

        <div className="grid gap-3 md:grid-cols-2">
          <Input
            label="Monthly Volume *"
            value={monthlyVolume}
            onChange={(e) => setMonthlyVolume(e.target.value)}
            type="number"
          />
          <Input
            label="POS / System Type"
            value={posSystemType}
            onChange={(e) => setPosSystemType(e.target.value)}
          />
        </div>

        <Input
          label="External/Internal Account ID"
          value={externalAccountId}
          onChange={(e) => setExternalAccountId(e.target.value)}
        />
      </div>

      {/* NEW: Calculator */}
      <div className="space-y-3 border-t border-white/10 pt-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold opacity-90">Savings Calculator</h2>
          <div className="text-xs opacity-70">
            Result: <span className="font-semibold">{fmtPct(calc.percent)}</span>
          </div>
        </div>

        <p className="text-xs opacity-70">
          Equation: (Monthly Volume + Current Fees + Other Fees + Misc Fees) ÷ Monthly Volume × 100
        </p>

        <div className="grid gap-3 md:grid-cols-3">
          <Input
            label="Current Fees"
            value={currentFees}
            onChange={(e) => setCurrentFees(e.target.value)}
            type="number"
          />
          <Input
            label="Other Fees"
            value={otherFees}
            onChange={(e) => setOtherFees(e.target.value)}
            type="number"
          />
          <Input
            label="Misc Fees"
            value={miscFees}
            onChange={(e) => setMiscFees(e.target.value)}
            type="number"
          />
        </div>

        <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="opacity-70">Total Fees</span>
            <span className="font-semibold">
              ${Math.round(calc.totalFees).toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between mt-1">
            <span className="opacity-70">% Saved / Month</span>
            <span className="font-semibold">{fmtPct(calc.percent)}</span>
          </div>
        </div>
      </div>

      <Button onClick={submit} disabled={loading} className="w-full">
        {loading ? "Saving…" : "Submit Intake (Pending Approval)"}
      </Button>
    </div>
  );
}