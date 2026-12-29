import { BrandLogo } from "@/components/site/brand-logo";
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { siteConfig } from "@/config/site";
import { trackMetaEvent } from "@/lib/authority-engine/analytics";
import { InstagramIcon } from "@/components/site/icons";

const p = siteConfig.program;
const w = siteConfig.workshop;

export const Route = createFileRoute("/program_/thank-you")({
  validateSearch: (search: Record<string, unknown>): { session_id?: string } => ({
    session_id: typeof search.session_id === "string" ? search.session_id.slice(0, 120) : undefined,
  }),
  head: () => ({
    meta: [{ title: `أهلاً فيك بـ ${p.name} | أحمد السقا` }, { name: "robots", content: "noindex" }],
  }),
  component: ProgramThankYou,
});

function ProgramThankYou() {
  const { session_id } = Route.useSearch();

  const [vip, setVip] = useState(false);
  const [email, setEmail] = useState("");

  useEffect(() => {
    let cancelled = false;
    // Count each payment once: Stripe adds session_id to the redirect, and a reload must not count again.
    const key = `purchase:${session_id ?? "no-session"}`;
    const send = (value: number) => {
      try {
        if (sessionStorage.getItem(key)) return;
        sessionStorage.setItem(key, "1");
      } catch {
        /* storage blocked: still send once for this page view */
      }
      trackMetaEvent("Purchase", { content_name: "program-14-days", value, currency: "USD" }, session_id);
    };
    if (!session_id) return;
    fetch(`/api/checkout?session_id=${encodeURIComponent(session_id)}`)
      .then((r) => r.json() as Promise<{ status?: string; email?: string; amount?: number }>)
      .then((d) => {
        if (cancelled) return;
        if (d.email) setEmail(d.email);
        if ((d.amount ?? 0) >= Number(p.vipPrice)) setVip(true);
        // "unknown" means the server can't check (keys not set yet): trust the redirect.
        if (d.status === "complete" || d.status === "unknown") send(d.amount || Number(p.price));
      })
      .catch(() => !cancelled && send(Number(p.price)));
    return () => {
      cancelled = true;
    };
  }, [session_id]);

  const steps = [
    {
      t: "اكبس Join بصفحة الكوميونتي",
      d: "الكوميونتي خاصة بالطلاب بس. افتحها من الزر تحت واعمل حساب على Skool إذا ما عندك",
    },
    {
      t: "اكتب الإيميل يلي دفعت فيه",
      d: email ? `بيسألك سؤال واحد. اكتب ${email} لحتى أعرفك وأقبلك بسرعة` : "بيسألك سؤال واحد. اكتب نفس الإيميل يلي استعملته بالدفع، لحتى أعرفك وأقبلك بسرعة",
    },
    {
      t: `البرنامج بيبلّش ${p.datesLabel}`,
      d: "بتنقبل خلال ساعات. وكل يوم بيفتحلك درس قصير ومهمة وحدة",
    },
    ...(vip
      ? [{ t: "جلساتك الأربعة (VIP)", d: "رح نتواصل معك عالواتساب لنحجز مواعيد الجلسات. وإذا بدك تسبقنا: +1 647-561-2817" }]
      : []),
  ];

  return (
    <main className="flex min-h-screen items-center bg-panel px-5 py-16 text-cream">
      <div className="mx-auto w-full max-w-2xl">
        <BrandLogo className="mb-8" />
        <p className="text-base font-semibold text-bronze">تم الدفع</p>
        <h1 className="mt-4 text-4xl leading-[1.4] font-bold sm:text-6xl">أهلاً فيك بـ {p.name}</h1>
        <p className="mt-5 text-lg leading-[1.9] text-cream/75">إنت من الدفعة المؤسِّسة. أهم شي هلّق: ادخل الكوميونتي</p>

        <section className="mt-8 rounded-[22px] border-2 border-bronze bg-bronze/[0.08] p-7 text-center">
          <p className="text-base font-semibold text-bronze">خطوة وحدة ومهمة</p>
          <h2 className="mt-2 text-2xl leading-[1.5] font-bold sm:text-3xl">كل الدروس والملفات واللايفات بالكوميونتي</h2>
          <a
            href={p.skoolJoinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-shine focus-ring mt-6 inline-flex w-full items-center justify-center rounded-[14px] bg-bronze px-8 py-4 text-xl font-bold text-[#070707] sm:w-auto"
          >
            ادخل الكوميونتي
          </a>
        </section>

        <ol className="mt-12 space-y-4">
          {steps.map((s, i) => (
            <li key={s.t} className="glow-card rounded-[18px] border border-cream/15 bg-cream/[0.04] p-6">
              <span className="font-latin text-sm font-semibold tracking-[0.2em] text-bronze">0{i + 1}</span>
              <h2 className="mt-2 text-xl font-bold">{s.t}</h2>
              <p className="mt-2 text-base leading-[1.8] text-cream/70">{s.d}</p>
            </li>
          ))}
        </ol>

        <p className="mt-8 text-base leading-[1.9] text-cream/70">
          وصلك إيصال الدفع من Stripe عالإيميل. أي مشكلة بالدخول، ابعتلي عالواتساب
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={`https://wa.me/${w.whatsappNumber}?text=${encodeURIComponent(`دفعت بـ ${p.name}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring rounded-[12px] bg-surface px-6 py-3.5 text-base font-bold text-navy"
          >
            واتساب <span dir="ltr">+1 647-561-2817</span>
          </a>
          <a
            href={siteConfig.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-shine focus-ring inline-flex items-center gap-2.5 rounded-[12px] bg-gradient-to-r from-[#833ab4] via-[#e1306c] to-[#f77737] px-6 py-3.5 text-base font-bold text-white"
          >
            <InstagramIcon className="size-5" />
            تابعني على انستقرام
          </a>
          <Link to="/" className="focus-ring rounded-[12px] border border-cream/25 px-6 py-3.5 text-base font-bold text-cream hover:bg-cream/10">
            الموقع الرئيسي
          </Link>
        </div>
      </div>
    </main>
  );
}
