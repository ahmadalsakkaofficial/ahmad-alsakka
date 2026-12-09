import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { siteConfig } from "@/config/site";

const p = siteConfig.program;
const STRIPE_API = "https://api.stripe.com/v1";

function secretKey() {
  return process.env["STRIPE_SECRET_KEY"] ?? "";
}

async function stripe(path: string, init: { method: "GET" | "POST"; body?: URLSearchParams }) {
  const res = await fetch(`${STRIPE_API}${path}`, {
    method: init.method,
    headers: {
      Authorization: `Bearer ${secretKey()}`,
      ...(init.body ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
    },
    body: init.body,
  });
  const json = (await res.json()) as Record<string, unknown> & { error?: { message?: string } };
  return { ok: res.ok, json };
}

function sessionParams(uiMode: string, origin: string, ref: Record<string, string>, vip: boolean) {
  const b = new URLSearchParams();
  b.set("ui_mode", uiMode);
  b.set("mode", "payment");
  b.set("line_items[0][quantity]", "1");
  b.set("line_items[0][price_data][currency]", "usd");
  b.set("line_items[0][price_data][unit_amount]", String(Number(vip ? p.vipPrice : p.price) * 100));
  b.set("line_items[0][price_data][product_data][name]", vip ? `${p.name} VIP` : p.name);
  b.set(
    "line_items[0][price_data][product_data][description]",
    vip ? `البرنامج + 4 جلسات شخصية مع أحمد · ${p.datesLabel}` : `برنامج لايف 14 يوم · ${p.datesLabel}`,
  );
  b.set("metadata[tier]", vip ? "vip" : "core");
  b.set("return_url", `${origin}/program/thank-you?session_id={CHECKOUT_SESSION_ID}`);
  b.set("customer_creation", "always");
  b.set("allow_promotion_codes", "true");
  b.set("locale", "auto");
  for (const [k, v] of Object.entries(ref)) if (v) b.set(`metadata[${k}]`, v.slice(0, 200));
  return b;
}

export const Route = createFileRoute("/api/checkout")({
  server: {
    handlers: {
      /** Create an embedded Checkout Session for the program. The price is fixed here, never taken from the client. */
      POST: async ({ request }) => {
        if (!secretKey()) return Response.json({ error: "not_configured" }, { status: 503 });
        const origin = new URL(request.url).origin;
        let ref: Record<string, string> = {};
        let vip = false;
        try {
          const body = (await request.json()) as Record<string, unknown>;
          vip = body["tier"] === "vip";
          for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "fbclid"]) {
            if (typeof body[k] === "string") ref[k] = body[k] as string;
          }
        } catch {
          ref = {};
        }
        // Newer API versions call it embedded_page; older account versions only know embedded.
        let r = await stripe("/checkout/sessions", { method: "POST", body: sessionParams("embedded_page", origin, ref, vip) });
        if (!r.ok && /ui_mode|embedded_page/i.test(`${r.json.error?.message ?? ""} ${(r.json.error as { param?: string } | undefined)?.param ?? ""}`)) {
          r = await stripe("/checkout/sessions", { method: "POST", body: sessionParams("embedded", origin, ref, vip) });
        }
        if (!r.ok) {
          const e = r.json.error as { message?: string; code?: string; type?: string; param?: string } | undefined;
          console.error("stripe session failed", e?.message);
          // Stripe's error text names the problem (key type, parameter) and never contains the key itself.
          return Response.json(
            { error: "stripe_error", code: e?.code ?? e?.type ?? "", param: e?.param ?? "", detail: (e?.message ?? "").slice(0, 300) },
            { status: 502 },
          );
        }
        return Response.json({
          clientSecret: r.json["client_secret"],
          publishableKey: process.env["STRIPE_PUBLISHABLE_KEY"] ?? "",
        });
      },
      /** Status of a finished session, for the thank-you page. */
      GET: async ({ request }) => {
        const id = new URL(request.url).searchParams.get("session_id") ?? "";
        if (!secretKey() || !/^cs_[A-Za-z0-9_]+$/.test(id)) return Response.json({ status: "unknown" });
        const r = await stripe(`/checkout/sessions/${id}`, { method: "GET" });
        if (!r.ok) return Response.json({ status: "unknown" });
        const details = r.json["customer_details"] as { email?: string } | null;
        return Response.json({
          status: r.json["status"],
          email: details?.email ?? "",
          amount: Number(r.json["amount_total"] ?? 0) / 100,
          currency: String(r.json["currency"] ?? "usd").toUpperCase(),
        });
      },
    },
  },
});
