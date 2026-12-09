import { useCallback, useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import { trackMetaEvent } from "@/lib/authority-engine/analytics";

const p = siteConfig.program;

/** Any buy button on the page opens the on-site checkout through this event. */
export const OPEN_CHECKOUT = "program:open-checkout";

export function openCheckout() {
  trackMetaEvent("InitiateCheckout", { content_name: "program-14-days", value: Number(p.price), currency: "USD" });
  document.getElementById("checkout")?.scrollIntoView({ behavior: "smooth", block: "start" });
  window.dispatchEvent(new Event(OPEN_CHECKOUT));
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

/** The pay section. Stripe's form renders inside the page; if anything fails, it falls back to the Stripe payment link. */
export function ProgramCheckout() {
  const [st, setSt] = useState<State>({ s: "idle" });

  const start = useCallback(async () => {
    if (st.s === "loading" || st.s === "ready") return;
    setSt({ s: "loading" });
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(utm()),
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
  }, [st.s]);

  useEffect(() => {
    const h = () => void start();
    window.addEventListener(OPEN_CHECKOUT, h);
    return () => window.removeEventListener(OPEN_CHECKOUT, h);
  }, [start]);

  return (
    <div className="mt-8">
      {st.s === "ready" ? (
        <div className="overflow-hidden rounded-[18px] bg-white p-2 sm:p-4" dir="ltr">
          <st.l.Provider stripe={st.l.stripe} options={{ clientSecret: st.l.clientSecret }}>
            <st.l.Checkout />
          </st.l.Provider>
        </div>
      ) : st.s === "fallback" ? (
        <div className="text-center">
          <a
            href={p.checkoutUrl}
            className="btn-shine focus-ring inline-flex w-full items-center justify-center rounded-[14px] bg-bronze px-8 py-4 text-lg font-bold text-[var(--ws-bg)] sm:w-auto"
          >
            كمّل الدفع · {p.price}$
          </a>
          <p className="mt-3 text-sm text-cream/60">بيفتحلك صفحة دفع آمنة من Stripe، وبترجع لهون بعد الدفع</p>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => {
            trackMetaEvent("InitiateCheckout", { content_name: "program-14-days", value: Number(p.price), currency: "USD" });
            void start();
          }}
          disabled={st.s === "loading"}
          className="btn-shine focus-ring inline-flex w-full items-center justify-center rounded-[14px] bg-bronze px-8 py-4 text-lg font-bold text-[var(--ws-bg)] disabled:opacity-70"
        >
          {st.s === "loading" ? "لحظة…" : `أكمل الدفع · ${p.price}$`}
        </button>
      )}
      <p className="mt-4 text-center text-sm text-cream/60">
        الدفع آمن عن طريق Stripe · بطاقة، Apple Pay أو Google Pay
        <br />
        إذا واجهتك أي مشكلة بالدفع، تواصل معنا على الواتساب <span dir="ltr">+1 647-561-2817</span>
      </p>
    </div>
  );
}
