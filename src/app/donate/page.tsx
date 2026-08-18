"use client";

import { HeartHandshake } from "lucide-react";
import { DonateButton } from "@/components/donate/DonateButton";
import { PAY_LINK } from "@/lib/payments/razorpayPublic";

export default function DonatePage() {
  return (
    <div className="max-w-lg mx-auto space-y-5 page-enter">
      <div>
        <div className="section-title flex items-center gap-2">
          <HeartHandshake size={12} /> Donate
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold mt-1">Keep Aether Chess free</h1>
        <p className="text-sm text-[var(--text-muted)] mt-2 leading-relaxed">
          Donations pay for hosting and keep game review, Scout, and training uncapped. Amounts
          are in US dollars, charged through Razorpay.
        </p>
      </div>
      <div className="panel p-5 space-y-3">
        <DonateButton startOpen />
        <p className="text-xs text-[var(--text-dim)]">
          Prefer a hosted page?{" "}
          <a href={PAY_LINK} target="_blank" rel="noreferrer" className="text-amber-300 hover:underline">
            razorpay.me/@aetherchess
          </a>
        </p>
      </div>
    </div>
  );
}
