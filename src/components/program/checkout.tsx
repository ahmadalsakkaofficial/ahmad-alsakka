import { useCallback, useEffect, useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import { trackMetaEvent } from "@/lib/authority-engine/analytics";

const p = siteConfig.program;

/** Any buy button on the page opens the on-site checkout through this event. */
export const OPEN_CHECKOUT = "program:open-checkout";

export type Tier = "core" | "vip";

const tierPrice = (t: Tier) => (t === "vip" ? p.vipPrice : p.price);

export function openCheckout(tier: Tier = "core") {
  trackMetaEvent("InitiateCheckout", { content_name: tier === "vip" ? "program-vip" : "program-14-days", value: Number(tierPrice(tier)), currency: "USD" });
  window.dispatchEvent(new CustomEvent(OPEN_CHECKOUT, { detail: tier }));
}

type Loaded = {
  Provider: typeof import("@stripe/react-stripe-js").EmbeddedCheckoutProvider;
  Checkout: typeof import("@stripe/react-stripe-js").EmbeddedCheckout;
  stripe: ReturnType<typeof import("@stripe/stripe-js").loadStripe>;
  clientSecret: string;
};

type State = { s: "idle" } | { s: "loading" } | { s: "ready"; l: Loaded } | { s: "fallback" };

function utm() {
  const q = new URLSearchParams(window.location.search);
  const out: Record<string, string> = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "fbclid"]) {
    const v = q.get(k);
    if (v) out[k] = v;
  }
  return out;
}

const tierLabel = (t: Tier) => (t === "vip" ? `${p.name} VIP · البرنامج + 4 جلسات شخصية` : `${p.name} · ${p.datesLabel}`);

/**
 * The payment sheet. Every buy button on the page opens it on top of the page,
 * so the Stripe form is on screen right away: no scrolling to find it.
 * If Stripe fails to load, it falls back to the Stripe payment link (or WhatsApp for VIP).
 */
export function CheckoutSheet() {
  const [open, setOpen] = useState(false);
  const [tier, setTier] = useState<Tier>("core");
  const [st, setSt] = useState<State>({ s: "idle" });

  const load = useCallback(async (t: Tier) => {
    setSt({ s: "loading" });
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...utm(), tier: t }),
      });
      const data = (await res.json()) as { clientSecret?: string; publishableKey?: string };
      if (!res.ok || !data.clientSecret || !data.publishableKey) throw new Error("no session");
      const [{ loadStripe }, { EmbeddedCheckoutProvider, EmbeddedCheckout }] = await Promise.all([
        import("@stripe/stripe-js"),
        import("@stripe/react-stripe-js"),
      ]);
      setSt({
        s: "ready",
        l: { Provider: EmbeddedCheckoutProvider, Checkout: EmbeddedCheckout, stripe: loadStripe(data.publishableKey), clientSecret: data.clientSecret },
      });
    } catch {
      setSt({ s: "fallback" });
    }
  }, []);

  // Which plan the current Stripe session belongs to, and whether it is usable.
  const sessionFor = useRef<Tier | null>(null);
  const stRef = useRef(st);
  stRef.current = st;

  useEffect(() => {
    const h = (e: Event) => {
      const t = ((e as CustomEvent).detail ?? "core") as Tier;
      setTier(t);
      setOpen(true);
      // Keep the open Stripe session when the same plan is reopened; start a new one when the plan changes.
      const cur = stRef.current.s;
      if (sessionFor.current !== t || cur === "idle" || cur === "fallback") {
        sessionFor.current = t;
        void load(t);
      }
    };
    window.addEventListener(OPEN_CHECKOUT, h);
    return () => window.removeEventListener(OPEN_CHECKOUT, h);
  }, [load]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  if (st.s === "idle") return null;
  const price = tierPrice(tier);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="الدفع"
      className={`fixed inset-0 z-[100] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center ${open ? "" : "hidden"}`}
      onClick={(e) => e.target === e.currentTarget && setOpen(false)}
    >
      <div className="flex max-h-[100dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-[22px] bg-[var(--ws-bg)] text-cream shadow-2xl sm:max-h-[92vh] sm:rounded-[22px] sm:border sm:border-white/10">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
          <div className="min-w-0 text-start">
            <p dir="rtl" className="truncate text-base font-bold">{tierLabel(tier)}</p>
            <p className="mt-0.5 text-sm text-cream/65">
              <span className="font-latin font-bold text-bronze" dir="ltr">${price}</span>
              {tier === "core" ? " · ضمان أول 7 أيام" : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="سكّر"
            className="focus-ring grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 text-xl leading-none text-cream hover:bg-white/20"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-4">
          {st.s === "ready" ? (
            <div className="overflow-hidden rounded-[16px] bg-white p-1 sm:p-3" dir="ltr">
              <st.l.Provider key={st.l.clientSecret} stripe={st.l.stripe} options={{ clientSecret: st.l.clientSecret }}>
                <st.l.Checkout />
              </st.l.Provider>
            </div>
          ) : st.s === "fallback" ? (
            <div className="py-10 text-center">
              <a
                href={tier === "vip" ? "https://wa.me/16475612817" : p.checkoutUrl}
                className="btn-shine focus-ring inline-flex w-full items-center justify-center rounded-[14px] bg-bronze px-8 py-4 text-lg font-bold text-[var(--ws-bg)] sm:w-auto"
              >
                {tier === "vip" ? "تواصل معنا عالواتساب لتكمّل" : `كمّل الدفع · ${price}$`}
              </a>
              <p className="mt-3 text-sm text-cream/60">بيفتحلك صفحة دفع آمنة من Stripe، وبترجع لهون بعد الدفع</p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 py-24 text-cream/70">
              <span className="h-8 w-8 animate-spin rounded-full border-2 border-bronze border-t-transparent" />
              <p className="text-sm">عم نجهّزلك صفحة الدفع</p>
            </div>
          )}
          <p className="mt-3 text-center text-xs leading-[1.8] text-cream/55">
            الدفع آمن عن طريق Stripe · بطاقة، Apple Pay أو Google Pay
            <br />
            إذا واجهتك أي مشكلة بالدفع، تواصل معنا على الواتساب <span dir="ltr">+1 647-561-2817</span>
          </p>
        </div>
      </div>
    </div>
  );
}

/** The pay button inside the price cards. It opens the same payment sheet. */
export function ProgramCheckout({ tier = "core" }: { tier?: Tier }) {
  const price = tierPrice(tier);
  return (
    <div className="mt-8">
      <button
        type="button"
        onClick={() => openCheckout(tier)}
        dir="rtl"
        className="btn-shine focus-ring inline-flex w-full items-center justify-center rounded-[14px] bg-bronze px-8 py-4 text-lg font-bold text-[var(--ws-bg)]"
      >
        {tier === "vip" ? `بدّي VIP · ${price}$` : `أكمل الدفع · ${price}$`}
      </button>
      <p className="mt-4 text-center text-sm text-cream/60">
        الدفع آمن عن طريق Stripe · بطاقة، Apple Pay أو Google Pay
        <br />
        إذا واجهتك أي مشكلة بالدفع، تواصل معنا على الواتساب <span dir="ltr">+1 647-561-2817</span>
      </p>
    </div>
  );
}
