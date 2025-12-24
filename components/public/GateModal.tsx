"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

function parseEmailOrPhone(value: string): { email?: string; phone?: string } {
  const v = value.trim();
  // super-light heuristic: contains @ => email, else phone
  if (v.includes("@")) return { email: v };
  return { phone: v };
}

export default function GateModal({
  open,
  onClose,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void; // call when gate is set
}) {
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function handleSubmit() {
    const v = value.trim();
    if (!v) {
      setErr("Enter your email or phone number.");
      return;
    }

    setLoading(true);
    setErr(null);

    try {
      const payload = parseEmailOrPhone(v);

      const res = await fetch("/api/public/gate/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(json?.error || "We couldn’t verify that entry.");
      }

      onSuccess();
      onClose();
    } catch (e: any) {
      setErr(e?.message || "Failed to verify.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Unlock the Leaderboard"
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? "Verifying…" : "Continue"}
          </Button>
        </div>
      }
    >
      <div className="space-y-3">
        <p className="text-sm opacity-75">
          Enter the email or phone number you used when you signed up as a referrer.
        </p>

        {err && (
          <div className="rounded-lg border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-100">
            {err}
          </div>
        )}

        <div className="space-y-1">
          <label className="text-xs opacity-70">Email or phone</label>
          <Input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="name@email.com or 555-123-4567"
            autoComplete="email"
          />
        </div>

        <p className="text-xs opacity-60">
          This is a simple gate to protect sensitive information. No spam.
        </p>
      </div>
    </Modal>
  );
}