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
  goToPay();
}

/** Jump to the payment form, and keep correcting for a moment while images and the form load and move the page. */
function goToPay() {
  const align = () => {
    const el = document.getElementById("pay");
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    if (Math.abs(top - 16) > 24) window.scrollTo({ top: window.scrollY + top - 16, behavior: "instant" as ScrollBehavior });
  };
  align();
  for (const ms of [150, 400, 800, 1300, 2000]) window.setTimeout(align, ms);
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

/**
 * The payment form, always open on the page next to the price card.
 * It loads by itself when the page opens, so it is ready before anyone reaches it.
 * Every buy button scrolls straight to it. A switch on top picks the plan (programme or VIP).
 * If Stripe fails to load, it falls back to the Stripe payment link (or WhatsApp for VIP).
 */
export function CheckoutPanel() {
  const [tier, setTier] = useState<Tier>("core");
  const [st, setSt] = useState<State>({ s: "loading" });
  const req = useRef(0);

  const load = useCallback(async (t: Tier) => {
    const id = ++req.current;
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
      if (id !== req.current) return;
      setSt({
        s: "ready",
        l: { Provider: EmbeddedCheckoutProvider, Checkout: EmbeddedCheckout, stripe: loadStripe(data.publishableKey), clientSecret: data.clientSecret },
      });
    } catch {
      if (id === req.current) setSt({ s: "fallback" });
    }
  }, []);

  const tierRef = useRef(tier);
  const choose = useCallback(
    (t: Tier) => {
      if (t === tierRef.current) return;
      tierRef.current = t;
      setTier(t);
      void load(t);
    },
    [load],
  );

  useEffect(() => {
    void load("core");
    const h = (e: Event) => choose(((e as CustomEvent).detail ?? "core") as Tier);
    window.addEventListener(OPEN_CHECKOUT, h);
    return () => window.removeEventListener(OPEN_CHECKOUT, h);
  }, [load, choose]);

  const price = tierPrice(tier);

  return (
    <div id="pay" className="-mx-3 min-w-0 scroll-mt-4 rounded-[24px] border border-bronze/40 bg-[color-mix(in_srgb,var(--ws-panel)_90%,transparent)] p-2 sm:mx-0 shadow-[0_30px_80px_-30px_rgba(var(--acc),0.55)] sm:p-5">
      <p className="px-2 pt-2 text-center text-xl font-bold text-cream">ادفع وسجّل مكانك</p>
      <div className="mt-4 grid grid-cols-2 gap-2 rounded-[16px] bg-white/[0.06] p-1.5" role="tablist" aria-label="اختار الخطة">
        {(["core", "vip"] as Tier[]).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tier === t}
            onClick={() => {
              if (tier !== t) trackMetaEvent("InitiateCheckout", { content_name: t === "vip" ? "program-vip" : "program-14-days", value: Number(tierPrice(t)), currency: "USD" });
              choose(t);
            }}
            className={`focus-ring rounded-[12px] px-3 py-3 text-base font-bold transition-colors ${tier === t ? "bg-bronze text-[var(--ws-bg)]" : "text-cream/75 hover:bg-white/10"}`}
          >
            {t === "vip" ? "VIP" : "البرنامج"} · <span className="font-latin">{tierPrice(t)}$</span>
          </button>
        ))}
      </div>

      <div className="mt-4">
        {st.s === "ready" ? (
          <div className="min-w-0 overflow-hidden rounded-[16px] bg-white sm:p-3" dir="ltr">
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
          <div className="flex min-h-[520px] flex-col items-center justify-center gap-3 rounded-[16px] bg-white text-neutral-500">
            <span className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-700" />
            <p className="text-sm">عم نجهّزلك صفحة الدفع</p>
          </div>
        )}
      </div>

      <p className="mt-4 text-center text-sm leading-[1.8] text-cream/60">
        الدفع آمن عن طريق Stripe · بطاقة، Apple Pay أو Google Pay
        <br />
        إذا واجهتك أي مشكلة بالدفع، تواصل معنا على الواتساب <span dir="ltr">+1 647-561-2817</span>
      </p>
    </div>
  );
}
