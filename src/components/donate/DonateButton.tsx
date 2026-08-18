"use client";

import { useEffect, useState } from "react";
import { HeartHandshake, Loader2, X } from "lucide-react";
import { PAY_LINK } from "@/lib/payments/razorpayPublic";
import { cn } from "@/lib/utils";

const PRESETS = [1, 3, 5, 10, 25];

type RazorpaySuccess = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

type RazorpayInstance = {
  open: () => void;
  on: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
};

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => RazorpayInstance;
  }
}

function loadCheckout(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("No window"));
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Could not load Razorpay")), {
        once: true,
      });
      return;
    }
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Could not load Razorpay"));
    document.body.appendChild(s);
  });
}

export function DonateButton({
  className,
  compact = false,
  startOpen = false,
}: {
  className?: string;
  compact?: boolean;
  startOpen?: boolean;
}) {
  const [open, setOpen] = useState(startOpen);
  const [dollars, setDollars] = useState(5);
  const [custom, setCustom] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const amountUsd = custom.trim() ? Number(custom) : dollars;

  const close = () => {
    if (busy) return;
    setOpen(false);
    setMsg(null);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) {
        setOpen(false);
        setMsg(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy]);

  const pay = async () => {
    setMsg(null);
    const usd = Math.round(amountUsd * 100) / 100;
    if (!Number.isFinite(usd) || usd < 1) {
      setMsg("Enter at least $1.");
      return;
    }
    setBusy(true);
    try {
      const orderRes = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: Math.round(usd * 100), currency: "USD" }),
      });
      const order = (await orderRes.json()) as {
        order_id?: string;
        amount?: number;
        currency?: string;
        error?: string;
      };
      if (!orderRes.ok || !order.order_id) {
        throw new Error(order.error || "Could not start donation.");
      }

      const key = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      if (!key) throw new Error("Donation key is missing.");

      await loadCheckout();
      if (!window.Razorpay) throw new Error("Razorpay checkout did not load.");

      const rzp = new window.Razorpay({
        key,
        amount: order.amount,
        currency: order.currency || "USD",
        name: "Aether Chess",
        description: "Support free analysis, Scout, and training",
        order_id: order.order_id,
        prefill: {},
        theme: { color: "#059669" },
        modal: {
          ondismiss: () => {
            setBusy(false);
            setMsg(null);
          },
        },
        handler: async (response: RazorpaySuccess) => {
          try {
            const verifyRes = await fetch("/api/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verified = (await verifyRes.json()) as { ok?: boolean; error?: string };
            if (!verifyRes.ok || !verified.ok) {
              throw new Error(verified.error || "Could not verify payment.");
            }
            setMsg("Thank you — your donation was received.");
            setBusy(false);
          } catch (e) {
            setBusy(false);
            setMsg(e instanceof Error ? e.message : "Verification failed.");
          }
        },
      });
      rzp.on("payment.failed", (resp) => {
        setBusy(false);
        setMsg(resp.error?.description || "Payment failed. Try another method.");
      });
      rzp.open();
    } catch (e) {
      setBusy(false);
      setMsg(e instanceof Error ? e.message : "Donation failed.");
    }
  };

  return (
    <>
      <button
        type="button"
        className={cn(
          compact
            ? "btn btn-ghost !p-2"
            : "flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-medium text-amber-200 hover:bg-amber-400/10 hover:text-amber-100",
          className,
        )}
        onClick={() => {
          setOpen(true);
          setMsg(null);
        }}
        aria-label="Donate"
      >
        <HeartHandshake size={compact ? 18 : 15} />
        {!compact && <span>Donate</span>}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-3 bg-black/60"
          onClick={close}
          role="presentation"
        >
          <div
            className="panel w-full max-w-md p-5 space-y-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="donate-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="section-title">Donate</div>
                <h2 id="donate-title" className="text-lg font-semibold mt-1">
                  Support Aether Chess
                </h2>
                <p className="text-sm text-[var(--text-muted)] mt-1">
                  Keep review, Scout, and training free. Amounts are in US dollars.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-ghost !p-2"
                aria-label="Close donate"
                onClick={close}
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {PRESETS.map((n) => (
                <button
                  key={n}
                  type="button"
                  className={cn("chip", !custom && dollars === n && "chip-active")}
                  onClick={() => {
                    setDollars(n);
                    setCustom("");
                  }}
                >
                  ${n}
                </button>
              ))}
            </div>
            <label className="block space-y-1">
              <span className="text-[10px] uppercase text-[var(--text-dim)]">Custom amount (USD)</span>
              <input
                className="input !py-2"
                inputMode="decimal"
                placeholder="e.g. 7.50"
                value={custom}
                onChange={(e) => setCustom(e.target.value.replace(/[^\d.]/g, ""))}
              />
            </label>

            <button
              type="button"
              className="btn btn-primary w-full"
              onClick={() => void pay()}
              disabled={busy}
            >
              {busy ? <Loader2 size={16} className="animate-spin" /> : <HeartHandshake size={16} />}
              Donate $
              {Number.isFinite(amountUsd) && amountUsd >= 1 ? amountUsd.toFixed(2) : "—"}
            </button>
            <button type="button" className="btn btn-ghost w-full !text-sm" onClick={close}>
              Back to site
            </button>
            <a
              href={PAY_LINK}
              target="_blank"
              rel="noreferrer"
              className="block text-center text-xs text-amber-300 hover:underline"
            >
              Or pay via razorpay.me/@aetherchess
            </a>
            {msg && <p className="text-xs text-amber-200">{msg}</p>}
          </div>
        </div>
      )}
    </>
  );
}
