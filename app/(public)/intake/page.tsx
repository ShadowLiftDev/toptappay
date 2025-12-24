"use client";

import BrandHeader from "@/components/brand/BrandHeader";
import IntakeForm from "@/components/public/IntakeForm";

export default function IntakePage() {
  return (
    <main className="min-h-screen">
      <BrandHeader
        title="New Portfolio Intake"
        subtitle="Create a referral record. Admin must approve before it counts."
      />

      <section className="mx-auto max-w-2xl px-4 pb-16 pt-6">
        <IntakeForm />
      </section>
    </main>
  );
}