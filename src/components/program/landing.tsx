import { BrandLogo } from "@/components/site/brand-logo";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { submitProgramWaitlist } from "@/lib/program/waitlist.functions";
import { siteConfig } from "@/config/site";
import { trackMetaEvent } from "@/lib/authority-engine/analytics";
import { CheckoutPanel, openCheckout } from "@/components/program/checkout";
import { logos } from "@/components/site/logos";

const p = siteConfig.program;
/** Registration closed: the page collects a waitlist instead of payments. */
const WAITLIST = p.waitlist;

function goToWaitlist() {
  const el = document.getElementById("checkout");
  el?.scrollIntoView({ behavior: "auto", block: "start" });
  setTimeout(() => (document.getElementById("wl-name") as HTMLInputElement | null)?.focus({ preventScroll: true }), 300);
}
const buy = (tier?: "vip") => (WAITLIST ? goToWaitlist() : openCheckout(tier));

const stats = [
  { n: "63%", t: "من المرضى بيختاروا دكتور على دكتور تاني بسبب حضوره أونلاين", src: "Doctor.com، 2018" },
  { n: "59%", t: "من مدراء الشركات استبعدوا شركة أو مستشار لأنه ما لاقوا عنده محتوى بيفرجي خبرته", src: "Edelman–LinkedIn، 2026" },
  { n: "92%", t: "من الناس بيثقوا بتوصية من حدا بيعرفوه", src: "Nielsen" },
];

const systems = [
  { img: "system-01-meen-enta", t: "مين انت؟", right: "جملة وحدة: مين بتساعد، بشو، وشو الفرق بطريقتك", wrong: "«أنا دكتور أسنان عندي 15 سنة خبرة»: أي دكتور بيقدر يقولها" },
  { img: "system-02-bank-al-afkar", t: "بنك الأفكار", right: "أفكارك موجودة أصلاً: بالأسئلة اللي عملائك بيسألوك ياها كل يوم", wrong: "تسأل ChatGPT، أو تدوّر بالترندات وحسابات غيرك" },
  { img: "system-03-al-script", t: "السكربت", right: "4 أسطر: هوك بيوقّف، مشكلة بيحس فيها، جواب من خبرتك، وخطوة جاية", wrong: "«مرحبا، اليوم رح نحكي عن…»: بهالثانية الناس سحبت" },
  { img: "system-04-yawm-al-tasweer", t: "يوم التصوير", right: "يوم واحد بالشهر، 3 ساعات، محتوى شهر كامل. والموبايل بيكفي", wrong: "تصوّر كل يوم بين مريض ومريض… وبعد أسبوع بتوقف" },
  { img: "system-05-wajihat-hesabak", t: "واجهة حسابك", right: "3 أسطر بالبايو، و3 بوستات مثبّتة: مين أنا، إثبات، وكيف تشتغل معي", wrong: "بايو فيه ألقاب، ولا شي مثبّت، وآخر بوست من شهرين" },
  { img: "system-06-men-mutabe-la-ameel", t: "من متابع لعميل", right: "كل فيديو إله خطوة وحدة واضحة، ورد جاهز لما حدا يراسلك", wrong: "الفيديو بيخلص وما في شي بعده" },
  { img: "system-07-makinat-al-istimrar", t: "ماكينة الاستمرار", right: "يوم ثابت بتنزّل فيه، ونص ساعة بآخر الأسبوع بتشوف شو مشي وبتعيده", wrong: "بتبلّش من الصفر كل فيديو، وأول ما ينضغط شغلك بتوقف" },
];

const days = [
  { d: "1 و2", t: "مين انت؟", out: "جملة وحدة بتقول شو بتعمل ولمين، بيفهمها أي حدا بيفتح حسابك" },
  { d: "3 و4", t: "بنك الأفكار", out: "أفكار شهر كامل من أسئلة عملائك وشغلك اليومي" },
  { d: "5 و6", t: "السكربت", out: "سكربتات جاهزة بطريقة حكيك إنت، وأول تلت ثواني بتوقّف الناس" },
  { d: "7 و8", t: "يوم التصوير", out: "يوم تصوير واحد بالموبايل بيطلّع فيديوهات الشهر" },
  { d: "9 و10", t: "واجهة حسابك", out: "حسابك مرتب: البايو، المثبّتات، وشو بيلاقي العميل لما يدوّر عليك" },
  { d: "11 و12", t: "من متابع لعميل", out: "الطريق من الفيديو للرسالة للمكالمة، مكتوب وجاهز" },
  { d: "13 و14", t: "ماكينة الاستمرار", out: "خطة بسيطة حتى ما يوقف المحتوى أول ما ينضغط شغلك" },
];

const lives = ["الاثنين 14 ديسمبر", "الخميس 17 ديسمبر", "الثلاثاء 22 ديسمبر", "الثلاثاء 12 يناير"];

const blockers = [
  { q: "جربت ووقفت", a: "14 يوم مع ناس متلك، ونظام أسبوعي ما بيوقف" },
  { q: "بستحي من الكاميرا", a: "4 لايفات بشوف فيها تصويرك وبقلّك شو تغيّر" },
  { q: "ما بعرف شو احكي", a: "بنك أفكار لاختصاصك، وفريق محتوى على Claude بيكتب بلهجتك" },
  { q: "ما عندي وقت", a: "يوم تصوير واحد بالشهر، وسكربتات جاهزة" },
];

const outcomes = [
  { t: "جملتك جاهزة", d: "جملة وحدة بتقول مين إنت وشو بتعمل، بيفهمها أي حدا بيفتح حسابك" },
  { t: "أفكار شهر كامل", d: "من الأسئلة يلي عملائك بيسألوك ياها كل يوم" },
  { t: "سكربتات بطريقة حكيك", d: "مكتوبة وجاهزة للتصوير، وكل واحد بيبلش بهوك بيوقّف الناس" },
  { t: "فيديوهات الشهر مصوّرة", d: "بيوم تصوير واحد، وبالموبايل" },
  { t: "حسابك مرتّب", d: "البايو، والبوستات المثبّتة، وشو بيلاقي العميل لما يفوت على حسابك" },
  { t: "خطة لتكمّل بعدها", d: "يوم ثابت بالأسبوع، لحتى ما توقف أول ما ينضغط شغلك" },
];

const stories = [
  { img: "client-1", who: "مستشار", t: "بوست واحد جاب فوق 100K مشاهدة، ومنه إجاه 11 عميل، كل واحد بـ5,000$" },
  { img: "client-2", who: "موظف", t: "كان عم ينزّل محتوى ليترك شغله. الإدارة شافت خبرته: رفّعوه لمدير، وزادوا راتبه، وصار الوجه الإعلامي للشركة" },
  { img: "client-3", who: "صاحب خبرة بمجاله", t: "قال «ما متوقع نتيجة قبل سنة». بعد 3 شهور: «وين ما رحت بلاقي ناس بيعرفوني»" },
];

const stackCore = [
  { t: "الأنظمة السبعة، نظام نظام", v: 779 },
  { t: "4 لايفات معي لمراجعة شغلك (مسجّلة)", v: 480 },
  { t: "مجموعة المشتركين", v: 97 },
];

const bonuses = [
  { t: "فريق المحتوى على Claude", d: "بيطلّعلك أفكار، وبيكتب السكربت بلهجتك، والهوكات والكابشن. بيشتغل على أي حساب Claude، حتى المجاني", v: 297 },
  { t: "بنك أفكار لكل الاختصاصات", d: "أفكار جاهزة لكل مهنة: طب، محاماة، استشارات، عقارات، مالية، هندسة، وموظفين", v: 97 },
  { t: "بنك الهوكات الكامل", d: "50 هوك بقوالب جاهزة، بتعبّي الفراغ وبتصوّر", v: 47 },
  { t: "دليل التصوير بالموبايل", d: "إعدادات الآيفون، الضو، والكاميرا الخلفية", v: 47 },
  { t: "قوالب واجهة الحساب", d: "بايو، منشورات مثبّتة، وهايلايتس لكل مهنة", v: 47 },
  { t: "رسائل من المتابع للعميل", d: "ردود جاهزة للكومنت والرسائل لحد حجز المكالمة", v: 47 },
];

const stackTotal = [...stackCore, ...bonuses].reduce((a, x) => a + x.v, 0);
const fmt = (n: number) => n.toLocaleString("en-US");

const fits = [
  "عندك خبرة بمجالك وما حدا بيعرف عنها أونلاين",
  "بلّشت محتوى ووقفت، أو ما بلّشت أبداً",
  "دكتور، محامي، مستشار، صاحب شركة، أو موظف بدّه يكبّر اسمه",
];
const notFits = ["بدّك تصير انفلونسر أو تجيب متابعين وبس", "بدّك حدا يعمل الشغل عنك (هاد إله خدمة تانية)"];

const faqs = [
  WAITLIST
    ? { q: "إمتى الدفعة الجاية؟", a: "لسا ما انحدد الموعد. سجّل بقائمة الانتظار، وأول ما ينحدد بيوصلك الخبر قبل أي حدا." }
    : { q: "إمتى بيبلش وإمتى بيخلص؟", a: `${p.datesLabel}. واللايفات الأربعة: ${lives.join("، ")}، بوقت المسا حسب توقيت الخليج.` },
  { q: "قديش بدّه وقت باليوم؟", a: "تقريباً ساعة. كل يوم في درس قصير ومهمة وحدة، ويوم التصوير هو الأطول." },
  { q: "إذا فاتني لايف؟", a: "كل لايف بيتسجّل وبيضل عندك، فبتتفرج عليه بعدين." },
  { q: "بحتاج معدات؟", a: "لأ. الموبايل بيكفي، والدليل بيعلّمك الإضاءة والصوت والزاوية بدون معدات." },
  { q: "أنا موظف، بيمشي معي؟", a: "إي. في موظفين طبّقوا وصاروا الوجه الإعلامي لشركتهم. الأنظمة معمولة لحدا عنده شغل وعيلة." },
  { q: "مجالي ما إله محتوى", a: "مستشار هجرة وصل لمليون ونص مشاهدة. إذا الهجرة إلها محتوى، مجالك إله." },
  { q: "جربت كورس قبل وما زبط", a: "هون مو كورس تتفرج عليه وبس. كل يوم مهمة بتطبّقها على حسابك، وأنا بشوف شغلك باللايفات وبصلّحه." },
  { q: "مجالي بالخليج غير", a: "أغلب المسجّلين من الخليج، وأمثلة البرنامج معمولة على مهن الخليج وأسعاره." },
  { q: "لازم أطلع بوجهي؟", a: "أحسن إذا طلعت، بس مو شرط من أول يوم. منلاقي الطريقة اللي بتريحك." },
  { q: "شو الفرق بينه وبين الخدمة الكاملة؟", a: `بالخدمة الكاملة أنا وفريقي منعمل الشغل عنك، وسعرها ${p.servicePrice} دولار (3 شهور). هون إنت بتعمله، وأنا بمشي معك.` },
  { q: "واجهتني مشكلة بالدفع، شو بعمل؟", a: "تواصل معنا على الواتساب +1 647-561-2817 ومنساعدك." },
];

function glowMove(e: React.MouseEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

function BuyButton({ label = WAITLIST ? "سجّل بقائمة الانتظار" : `بدّي انضم · ${p.price}$` }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => buy()}
      className="btn-shine focus-ring inline-flex w-full items-center justify-center rounded-[14px] bg-bronze px-8 py-4 text-lg font-bold text-[var(--ws-bg)] shadow-[0_10px_40px_-10px_rgba(var(--acc),0.8)] transition-transform hover:-translate-y-0.5 sm:w-auto"
    >
      {label}
    </button>
  );
}

function Title({ a, b, sub }: { a: string; b: string; sub?: string }) {
  return (
    <div className="text-center">
      <h2 className="text-2xl leading-[1.5] font-bold text-cream sm:text-4xl">
        {a} <span className="text-bronze">{b}</span>
      </h2>
      {sub && <p className="mx-auto mt-4 max-w-2xl text-base leading-[1.9] text-cream/65 sm:text-lg">{sub}</p>}
    </div>
  );
}

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <ul className="mt-10 space-y-3">
      {faqs.map((f, i) => (
        <li key={f.q} className="glow-card rounded-[18px] border border-white/10 bg-white/[0.04]" onMouseMove={glowMove}>
          <button
            type="button"
            aria-expanded={open === i}
            onClick={() => setOpen(open === i ? null : i)}
            className="flex w-full items-center justify-between gap-4 px-6 py-5 text-start text-lg font-bold text-cream"
          >
            {f.q}
            <span className="text-bronze">{open === i ? "−" : "+"}</span>
          </button>
          {open === i && <p className="px-6 pb-5 text-base leading-[1.9] text-cream/75">{f.a}</p>}
        </li>
      ))}
    </ul>
  );
}

function ProofImg({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return <img src={`/images/proof/${src}.webp`} alt={alt} loading="lazy" className={`rounded-[14px] border border-white/10 object-cover shadow-[0_20px_50px_-25px_rgba(0,0,0,0.8)] ${className}`} />;
}

function useCloseCountdown() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!p.closesIso || now === null) return null;
  const diff = new Date(p.closesIso).getTime() - now;
  if (diff <= 0) return null;
  return { d: Math.floor(diff / 86400000), h: Math.floor(diff / 3600000) % 24, m: Math.floor(diff / 60000) % 60, s: Math.floor(diff / 1000) % 60 };
}

const pad2 = (n: number) => String(n).padStart(2, "0");

function Ticker() {
  const cd = useCloseCountdown();
  const items = WAITLIST ? [
    "الدفعة الأولى سكّرت",
    `${p.name} · برنامج لايف 14 يوم`,
    "الدفعة الجاية: الموعد بينعلن قريب",
    "سجّل بقائمة الانتظار وبتعرف قبل أي حدا ←",
  ] : [
    "🔴 التسجيل مفتوح · الدفعة المؤسِّسة",
    `${p.name} · ${p.datesLabel}`,
    cd ? `⏳ التسجيل بينتهي بعد ${cd.d} يوم و${pad2(cd.h)}:${pad2(cd.m)}:${pad2(cd.s)}` : `⏳ التسجيل بينتهي ${p.closesLabel}`,
    `استثمر بمستقبلك · ${p.price}$`,
    "سجّل مكانك هلّق ←",
  ];
  const row = (
    <div className="flex shrink-0 items-center gap-10 pe-10">
      {items.map((t, i) => (
        <span key={i} className="whitespace-nowrap">{t}</span>
      ))}
    </div>
  );
  return (
    <a href="#checkout" onClick={(e) => { e.preventDefault(); buy(); }} className="ticker block overflow-hidden bg-bronze py-3 text-sm font-bold text-[var(--ws-bg)] sm:text-base" aria-label="سجّل بالبرنامج">
      <div className="ticker-track flex w-max">{row}{row}{row}{row}</div>
    </a>
  );
}

function CloseCountdown({ className = "" }: { className?: string }) {
  const cd = useCloseCountdown();
  if (!cd) return null;
  const parts = [
    { v: cd.d, l: "يوم" },
    { v: cd.h, l: "ساعة" },
    { v: cd.m, l: "دقيقة" },
    { v: cd.s, l: "ثانية" },
  ];
  return (
    <div className={className} aria-label="الوقت الباقي لانتهاء التسجيل">
      <p className="text-sm font-medium text-cream/60">باقي على انتهاء التسجيل ({p.closesLabel})</p>
      <div className="mt-3 flex justify-center gap-3" dir="ltr">
        {[...parts].reverse().map((x) => (
          <div key={x.l} className="w-[4.6rem] rounded-[14px] border border-bronze/35 bg-white/[0.04] py-3 text-center shadow-[0_10px_30px_-18px_rgba(var(--acc),0.9)]">
            <div className="font-latin text-2xl font-bold tabular-nums text-cream">{pad2(x.v)}</div>
            <div className="text-xs text-cream/60">{x.l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MobileBar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const el = document.getElementById("checkout");
      const r = el?.getBoundingClientRect();
      const inCheckout = r ? r.top < window.innerHeight && r.bottom > 0 : false;
      setShow(window.scrollY > 500 && !inCheckout);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div className={`fixed inset-x-0 bottom-0 z-40 border-t border-bronze/30 bg-[color-mix(in_srgb,var(--ws-bg)_92%,transparent)] px-4 py-3 backdrop-blur transition-transform ${show ? "translate-y-0" : "translate-y-full"}`}>
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3">
        <div className="text-start leading-tight">
          {WAITLIST ? (
            <p className="text-base font-bold text-cream">الدفعة الجاية بينعلن موعدها قريب</p>
          ) : (
            <>
              <p className="font-latin text-2xl font-bold text-bronze" dir="ltr">${p.price}</p>
              <p className="text-xs text-cream/70">التسجيل بينتهي {p.closesLabel}</p>
            </>
          )}
        </div>
        <button type="button" onClick={() => buy()} className="focus-ring shrink-0 rounded-[12px] bg-bronze px-6 py-3 text-base font-bold text-[var(--ws-bg)]">
          {WAITLIST ? "قائمة الانتظار" : "سجّل هلّق"}
        </button>
      </div>
    </div>
  );
}

function WaitlistForm() {
  const submit = useServerFn(submitProgramWaitlist);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) return setError("اكتب اسمك");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("الإيميل مو صحيح");
    setBusy(true);
    const eventId = crypto.randomUUID();
    try {
      await submit({ data: { name: name.trim(), email: email.trim(), whatsapp: phone.trim(), landingPageUrl: window.location.origin + window.location.pathname, eventId } });
      trackMetaEvent("Lead", { content_name: "program-waitlist" }, eventId);
      setDone(true);
    } catch {
      setError("ما انحفظ التسجيل، جرّب مرة تانية");
    } finally {
      setBusy(false);
    }
  }

  const input = "focus-ring w-full rounded-[12px] border border-white/15 bg-white/[0.06] px-4 py-3.5 text-base text-cream placeholder:text-cream/40";

  if (done)
    return (
      <div className="rounded-[24px] border border-[#5BD38A]/40 bg-[#5BD38A]/10 p-8 text-center">
        <p className="text-2xl font-bold text-cream">انضفت لقائمة الانتظار ✅</p>
        <p className="mt-3 text-base leading-[1.8] text-cream/80">أول ما ينحدد موعد الدفعة الجاية بيوصلك الخبر عالإيميل قبل أي حدا</p>
      </div>
    );

  return (
    <form onSubmit={onSubmit} dir="rtl" className="rounded-[24px] border border-bronze/40 bg-[color-mix(in_srgb,var(--ws-panel)_90%,transparent)] p-7 text-center sm:p-9">
      <p className="text-sm font-semibold text-bronze">قائمة الانتظار</p>
      <h3 className="mt-2 text-2xl font-bold text-cream">بدّك تكون أول واحد يعرف؟</h3>
      <p className="mt-3 text-base leading-[1.8] text-cream/75">سجّل هون، وأول ما تفتح الدفعة الجاية بيوصلك الخبر قبل ما ينعلن</p>
      <div className="mt-6 space-y-3 text-start">
        <input id="wl-name" className={input} placeholder="اسمك" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        <input className={input} placeholder="إيميلك" type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <input className={input} placeholder="رقم الواتساب (اختياري)" type="tel" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
      </div>
      {error && <p className="mt-3 text-sm font-bold text-[#ff8a8a]">{error}</p>}
      <button type="submit" disabled={busy} className="btn-shine focus-ring mt-6 inline-flex w-full items-center justify-center rounded-[14px] bg-bronze px-8 py-4 text-lg font-bold text-[var(--ws-bg)] disabled:opacity-60">
        {busy ? "لحظة…" : "سجّلني بقائمة الانتظار"}
      </button>
    </form>
  );
}

export function ProgramLanding() {
  useEffect(() => {
    if (!WAITLIST) trackMetaEvent("ViewContent", { content_name: "program-14-days", value: Number(p.price), currency: "USD" });
  }, []);

  return (
    <main data-ws-theme className="ws-theme min-h-screen overflow-hidden bg-[var(--ws-bg)] text-cream">
      <Ticker />

      {/* 1. Hero */}
      <section className="relative px-5 pt-12 pb-12 sm:px-8 sm:pt-16">
        <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(var(--acc),0.28),transparent)] blur-2xl" />
        <div className="relative mx-auto w-full max-w-4xl text-center">
          <BrandLogo className="mb-8" />
          <div className="mb-5 flex items-center justify-center gap-3">
            <img src="/images/ahmad-pro-avatar.webp" alt="أحمد السقا" className="h-12 w-12 rounded-full border border-bronze/50 object-cover" />
            <p className="text-start text-sm leading-[1.6] text-cream/80 sm:text-base">
              <span className="font-bold text-cream">أحمد السقا</span>
              <br />
              12 سنة ورا الكاميرا · أكتر من 60 ألف مشترك على يوتيوب
            </p>
          </div>
          <p className="inline-flex items-center gap-2 rounded-full border border-bronze/40 bg-bronze/10 px-4 py-1.5 text-sm font-medium text-bronze">
            {WAITLIST ? "الدفعة الأولى سكّرت · سجّل للدفعة الجاية" : <>الدفعة المؤسِّسة · برنامج لايف 14 يوم · {p.datesLabel}</>}
          </p>
          <h1 className="mt-6 text-[2.3rem] leading-[1.35] font-bold text-cream sm:text-[3.6rem] sm:leading-[1.3]">
            ليش الأقل خبرة منك
            <br />
            <mark className="rounded-[10px] bg-bronze px-2 text-[var(--ws-bg)]">معروف أكتر</mark>؟
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-xl leading-[1.8] text-cream/85 sm:text-2xl">
            مو لأنه أشطر منك. لأنه أوضح. بـ 14 يوم منمشي على 7 أنظمة، لحتى الناس تعرف شو بتعمل وليش يختاروك إنت
          </p>
          {p.videoUrl && (
            <div className="relative mx-auto mt-8 w-full max-w-3xl overflow-hidden rounded-2xl border border-white/12 bg-black shadow-raised">
              <iframe src={p.videoUrl} title="فيديو البرنامج" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen className="aspect-video w-full" />
            </div>
          )}
          <div className="mt-8">
            <BuyButton />
          </div>
          <CloseCountdown className="mt-8" />
          <ul className="mt-6 flex flex-wrap justify-center gap-2 text-sm text-cream/80">
            {["عميلي مستشار هجرة وصل لـ 1.5M مشاهدة", "4 لايفات معي", "ضمان أول 7 أيام"].map((x) => (
              <li key={x} className="rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5">✓ {x}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* 1a. Logos */}
      <section className="border-y border-white/10 bg-white/[0.02] px-5 py-10 sm:px-8">
        <div className="mx-auto w-full max-w-5xl text-center">
          <p className="text-base font-semibold text-cream/80">اشتغلت مع عيادات وشركات ومؤسسات بين الإمارات وكندا</p>
          <ul className="mt-8 grid grid-cols-3 items-center gap-x-6 gap-y-7 sm:grid-cols-5">
            {logos.map((l) => (
              <li key={l.src} className="flex h-12 items-center justify-center">
                <img src={l.src} alt={l.name} title={l.name} loading="lazy" className="max-h-10 w-auto max-w-[110px] object-contain opacity-60 brightness-0 invert transition-opacity hover:opacity-100" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 1b. What you'll have */}
      <section className="px-5 py-14 sm:px-8">
        <div className="mx-auto w-full max-w-5xl">
          <Title a="شو رح يكون عندك" b="بآخر 14 يوم" />
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {outcomes.map((o) => (
              <li key={o.t} onMouseMove={glowMove} className="glow-card flex gap-4 rounded-[20px] border border-white/10 bg-white/[0.04] p-6">
                <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-bronze text-base font-bold text-[var(--ws-bg)]">✓</span>
                <div>
                  <h3 className="text-lg font-bold text-cream">{o.t}</h3>
                  <p className="mt-1 text-base leading-[1.8] text-cream/75">{o.d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 2. The gap */}
      <section className="px-5 py-16 sm:px-8">
        <div className="mx-auto w-full max-w-5xl">
          <div onMouseMove={glowMove} className="glow-card mx-auto max-w-3xl rounded-[22px] border border-white/10 bg-white/[0.04] p-8 text-center">
            <p className="text-xl leading-[1.9] text-cream/90 sm:text-2xl">
              دكتور شاطر عيادته نص فاضية… ودكتور أقل خبرة منه محجوز لشهر
            </p>
            <p className="mt-4 text-lg text-cream/70">
              الفرق ما كان بالخبرة. الفرق كان إنه التاني <span className="font-bold text-bronze">أوضح</span>
            </p>
          </div>
          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {stats.map((s) => (
              <li key={s.n} onMouseMove={glowMove} className="glow-card rounded-[20px] border border-white/10 bg-gradient-to-b from-white/[0.07] to-white/[0.02] p-6 text-center">
                <p className="font-latin text-5xl font-bold text-bronze" dir="ltr">{s.n}</p>
                <p className="mt-3 text-base leading-[1.8] text-cream/85">{s.t}</p>
                <p className="mt-3 text-xs text-cream/45">المصدر: {s.src}</p>
              </li>
            ))}
          </ul>
          <p className="mx-auto mt-10 max-w-2xl text-center text-xl leading-[1.9] text-cream/85">
            قبل ما حدا يحكي معك… بيكون قرر. وقراره مبني على شو لاقى عنك، أو شو ما لاقى
          </p>
        </div>
      </section>

      {/* 3. The mistake */}
      <section className="px-5 py-14 sm:px-8">
        <div className="mx-auto w-full max-w-4xl">
          <Title a="الغلط اللي" b="بيعلّموك ياه" />
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {["نزّل كل يوم", "الحق الترند", "اشتري كاميرا"].map((x) => (
              <span key={x} className="rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-lg text-cream/60 line-through decoration-bronze/70">
                {x}
              </span>
            ))}
          </div>
          <p className="mx-auto mt-8 max-w-2xl text-center text-lg leading-[1.9] text-cream/80">
            بتنزّل أسبوعين، ما بيصير شي، وبتوقف. المشكلة إنك بلّشت من الكاميرا… مو من السؤال الصح. ومو لازم تصير انفلونسر: الناس ما بدها انفلونسر، بدها حدا فاهم شغله، وواضح
          </p>
        </div>
      </section>

      {/* 4. Proof */}
      <section className="px-5 py-16 sm:px-8">
        <div className="mx-auto w-full max-w-6xl">
          <Title a="نفس الأنظمة" b="مع عملائي" sub="مو وعود. هدول أرقام حقيقية من حسابات اشتغلت عليها" />

          <div className="mt-10 rounded-[22px] border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <p className="text-sm font-semibold text-bronze">WestStep · مستشار هجرة</p>
            <h3 className="mt-2 text-xl font-bold sm:text-2xl">أول 15 فيديو: 3 فيهم عدّوا الـ100 ألف. وبعدين كمّل على نفس النظام ووصل للمليون</h3>
            <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-5">
              {["ws-1500k", "ws-340k", "ws-277k", "ws-158k", "ws-150k"].map((x) => (
                <ProofImg key={x} src={x} alt="فيديو من حساب WestStep مع عدد المشاهدات" className="aspect-[3/4] w-full" />
              ))}
            </div>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <div className="rounded-[22px] border border-white/10 bg-white/[0.03] p-6 sm:p-8">
              <p className="text-sm font-semibold text-bronze">AJI Canada · مستشار هجرة تاني</p>
              <h3 className="mt-2 text-xl font-bold">نفس النظام: 207K على الفيديو التعريفي من جوّا المكتب</h3>
              <div className="mt-6 grid grid-cols-3 gap-3">
                {["aji-207k", "aji-110k", "aji-83k"].map((x) => (
                  <ProofImg key={x} src={x} alt="فيديو من حساب AJI Canada مع عدد المشاهدات" className="aspect-[9/14] w-full" />
                ))}
              </div>
            </div>
            <div className="rounded-[22px] border border-white/10 bg-white/[0.03] p-6 sm:p-8">
              <p className="text-sm font-semibold text-bronze">رسالة من عميلنا محمود</p>
              <h3 className="mt-2 text-xl font-bold">ديسمبر عادةً شهر ميت عنده… وصار تقريباً fully booked</h3>
              <ProofImg src="mahmoud" alt="رسالة واتساب من محمود عن زيادة الحجوزات" className="mt-6 w-full object-contain" />
            </div>
          </div>

          <h3 className="mt-14 text-center text-xl font-bold sm:text-2xl">شو صار مع ناس طبّقوا فعلاً</h3>
          <ul className="mt-8 grid gap-5 md:grid-cols-3">
            {stories.map((s) => (
              <li key={s.img} onMouseMove={glowMove} className="glow-card flex flex-col rounded-[20px] border border-white/10 bg-white/[0.04] p-6">
                <p className="text-sm font-semibold text-bronze">{s.who}</p>
                <p className="mt-2 text-base leading-[1.85] text-cream/85">{s.t}</p>
                <ProofImg src={s.img} alt="رسالة من عميل" className="mt-5 w-full object-contain" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. The seven systems */}
      <section className="px-5 py-16 sm:px-8">
        <div className="mx-auto w-full max-w-6xl">
          <Title a="الأنظمة" b="السبعة" sub="ولا واحد فيهم بدّه تصير انفلونسر. كلهم بدّهن تصير أوضح" />
          <ol className="mt-10 grid gap-5 md:grid-cols-2">
            {systems.map((s, i) => (
              <li key={s.t} onMouseMove={glowMove} className="glow-card flex gap-5 rounded-[22px] border border-white/10 bg-white/[0.04] p-5 sm:p-6">
                <img src={`/images/systems/${s.img}.webp`} alt={`صورة نظام ${s.t}`} loading="lazy" className="h-36 w-28 shrink-0 rounded-[14px] object-cover sm:h-44 sm:w-32" />
                <div>
                  <span className="text-sm font-bold text-bronze">النظام {i + 1} من 7</span>
                  <h3 className="mt-1 text-xl font-bold">{s.t}</h3>
                  <p className="mt-3 text-base leading-[1.75] text-cream/85">
                    <span className="font-bold text-[#5BD38A]">الصح: </span>
                    {s.right}
                  </p>
                  <p className="mt-2 text-sm leading-[1.75] text-cream/55">
                    <span className="font-bold">الغلط: </span>
                    {s.wrong}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-10 text-center">
            <BuyButton />
          </div>
        </div>
      </section>

      {/* 6. How it works */}
      <section className="px-5 py-16 sm:px-8">
        <div className="mx-auto w-full max-w-6xl">
          <Title a="كيف بيمشي" b="البرنامج" sub="كل يوم: درس قصير + مهمة وحدة بتطبّقها على حسابك. وكل نظام إله يومين" />
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {days.map((x) => (
              <li key={x.t} onMouseMove={glowMove} className="glow-card rounded-[20px] border border-white/10 bg-gradient-to-b from-white/[0.07] to-white/[0.02] p-6">
                <span className="text-sm font-bold text-bronze">اليوم {x.d}</span>
                <h3 className="mt-2 text-xl font-bold text-cream">{x.t}</h3>
                <p className="mt-2 text-base leading-[1.8] text-cream/70">{x.out}</p>
              </li>
            ))}
            <li className="rounded-[20px] border border-bronze/40 bg-bronze/10 p-6">
              <span className="text-sm font-bold text-bronze">4 لايفات معي</span>
              <ul className="mt-3 space-y-1.5 text-base text-cream/85">
                {WAITLIST ? (
                  <li>• مواعيدها بتنعلن مع الدفعة الجاية</li>
                ) : (
                  lives.map((l) => <li key={l}>• {l}</li>)
                )}
              </ul>
              <p className="mt-3 text-sm text-cream/60">بشوف فيها شغلك وبصلّحه، وكلها متسجّلة</p>
            </li>
          </ol>

          <h3 className="mt-14 text-center text-xl font-bold sm:text-2xl">شو موقّفك لهلّق؟ هون الجواب</h3>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {blockers.map((b) => (
              <li key={b.q} onMouseMove={glowMove} className="glow-card rounded-[20px] border border-white/10 bg-white/[0.04] p-6">
                <p className="text-lg font-bold text-cream/60">«{b.q}»</p>
                <p className="mt-3 text-base leading-[1.8] text-cream/90">{b.a}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 6b. Reach */}
      <section className="px-5 py-16 sm:px-8">
        <div className="mx-auto w-full max-w-3xl text-center">
          <p className="text-sm font-semibold text-bronze">تخيّل</p>
          <h2 className="mt-2 text-2xl leading-[1.5] font-bold text-cream sm:text-4xl">هيك عدد ناس عم يشوفوك كل شهر</h2>
          <ProofImg src="insta-550k" alt="لوحة إنستغرام: 550.3K مشاهدة بآخر 30 يوم" className="mx-auto mt-8 w-full max-w-xl object-contain" />
          <p className="mx-auto mt-6 max-w-2xl text-xl leading-[1.8] text-cream/85">بدل 10 أو 20 شخص بس عم يحكوا عنك ويبعتولك عملاء</p>
        </div>
      </section>

      {/* 7. About */}
      <section className="px-5 py-16 sm:px-8">
        <div className="mx-auto grid w-full max-w-5xl items-center gap-10 md:grid-cols-[1fr_1.3fr]">
          <img src="/images/ahmad-pro-watch.webp" alt="أحمد السقا" loading="lazy" className="mx-auto aspect-[4/5] w-full max-w-sm rounded-[24px] object-cover object-[50%_40%]" />
          <div>
            <p className="text-sm font-semibold text-bronze">مين أنا</p>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">أحمد السقا</h2>
            <ul className="mt-6 space-y-3 text-lg leading-[1.8] text-cream/85">
              <li>• درست صيدلة، بس شغفي كان بالإعلام، فحوّلت وتخصصت بالإعلان</li>
              <li>• ماجستير إدارة الأعمال من جامعة Carleton</li>
              <li>• جريدة البيان · MotionArabia بدبي · وثائقيات للجزيرة</li>
              <li>• قناة يوتيوب وصلت لأكتر من 60 ألف مشترك</li>
              <li>• أكتر من 12 سنة ورا الكاميرا</li>
            </ul>
          </div>
        </div>
      </section>

      {/* 8. Fit */}
      <section className="px-5 py-14 sm:px-8">
        <div className="mx-auto grid w-full max-w-5xl gap-4 md:grid-cols-2">
          <div onMouseMove={glowMove} className="glow-card rounded-[20px] border border-bronze/35 bg-bronze/10 p-7">
            <h2 className="text-2xl font-bold text-cream">البرنامج إلك إذا</h2>
            <ul className="mt-5 space-y-3">
              {fits.map((f) => (
                <li key={f} className="flex gap-3 text-base leading-[1.8] text-cream/85">
                  <span className="text-bronze">✓</span>
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <div onMouseMove={glowMove} className="glow-card rounded-[20px] border border-white/10 bg-white/[0.04] p-7">
            <h2 className="text-2xl font-bold text-cream">مو إلك إذا</h2>
            <ul className="mt-5 space-y-3">
              {notFits.map((f) => (
                <li key={f} className="flex gap-3 text-base leading-[1.8] text-cream/70">
                  <span className="text-cream/40">✕</span>
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 9. Offer, price and on-site checkout */}
      <section id="checkout" className="relative scroll-mt-6 px-5 py-16 sm:px-8">
        <div aria-hidden className="pointer-events-none absolute bottom-0 left-1/2 h-[420px] w-[800px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(var(--acc),0.18),transparent)] blur-2xl" />
        <div className="relative mx-auto w-full max-w-6xl">
          <div className="mx-auto mb-8 max-w-2xl rounded-[20px] border border-white/10 bg-white/[0.04] p-6 text-center">
            <p className="text-lg font-bold">كم بيسوى عميل واحد إلك؟</p>
            <div className="mt-4 grid gap-3 text-base text-cream/80 sm:grid-cols-2">
              <p>استشارة محامي بدبي<br /><span className="font-bold text-cream">500 لـ 1,500 درهم</span></p>
              <p>زراعة سن بجدة<br /><span className="font-bold text-cream">1,500 لـ 5,000 ريال</span></p>
            </div>
            <p className="mt-4 text-base text-bronze">عميل واحد بيغطي سعر برنامج قد يغيّر مستقبلك</p>
          </div>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 [&>*]:min-w-0">
          <div className="glow-card glow-card--always rounded-[24px] lg:col-start-1 lg:row-start-1 border border-bronze/40 bg-[color-mix(in_srgb,var(--ws-panel)_90%,transparent)] p-7 text-center shadow-[0_30px_80px_-30px_rgba(var(--acc),0.55)] sm:p-10">
            <p className="text-sm font-semibold text-bronze">{WAITLIST ? "الدفعة الجاية · الموعد بينعلن قريب" : <>الدفعة المؤسِّسة · {p.datesLabel}</>}</p>
            <h2 className="mt-2 text-3xl font-bold text-cream">{p.name}</h2>
            <ul className="mt-6 space-y-2 text-start">
              {[...stackCore, ...bonuses].map((x) => (
                <li key={x.t} className="flex items-center justify-between gap-4 border-b border-white/10 pb-2 text-base text-cream/85">
                  <span>{x.t}</span>
                  <span className="font-latin text-cream/60" dir="ltr">${x.v}</span>
                </li>
              ))}
              <li className="flex items-center justify-between gap-4 pb-2 text-base text-cream/85">
                <span>وشهادة الدفعة المؤسِّسة للي بيخلّص</span>
                <span className="text-cream/60">✓</span>
              </li>
            </ul>
            {!WAITLIST && (<>
            <div className="mt-5 flex items-center justify-between text-lg font-bold text-cream">
              <span>القيمة كلها</span>
              <span className="font-latin text-cream/60 line-through decoration-bronze/70" dir="ltr">${fmt(stackTotal)}</span>
            </div>
            <div className="mt-6 font-latin text-7xl font-bold text-bronze" dir="ltr">${p.price}</div>
            <p className="mt-2 text-base text-cream/70">التسجيل بينتهي {p.closesLabel}</p>
            <CloseCountdown className="mt-6" />

            <div className="mt-6 rounded-[16px] border border-[#5BD38A]/40 bg-[#5BD38A]/10 p-5 text-start">
              <p className="font-bold text-[#5BD38A]">ضمان: اشتغل وشوف</p>
              <p className="mt-2 text-base leading-[1.8] text-cream/85">
                اعمل مهام أول 7 أيام بالكوميونتي، وإذا ما حسّيت إنه البرنامج مناسب إلك، برجعلك مصاريك كاملة. اطلبها لحد 20 ديسمبر
              </p>
            </div>
            </>)}
            {WAITLIST && (
              <p className="mt-6 text-base leading-[1.8] text-cream/75">السعر وموعد الدفعة الجاية بيوصلوا لقائمة الانتظار قبل ما ينعلنوا لحدا</p>
            )}

          </div>

          <div className="lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            {WAITLIST ? <WaitlistForm /> : <CheckoutPanel />}
          </div>

          {!WAITLIST && <div id="vip" className="scroll-mt-6 rounded-[24px] lg:col-start-1 lg:row-start-2 border border-white/15 bg-white/[0.04] p-7 text-center sm:p-10">
            <p className="text-sm font-semibold text-bronze">VIP · {p.vipSpots} أماكن بس</p>
            <h3 className="mt-2 text-2xl font-bold text-cream sm:text-3xl">البرنامج + 4 جلسات شخصية معي</h3>
            <p className="mx-auto mt-4 max-w-lg text-base leading-[1.8] text-cream/80">
              كل شي بالبرنامج، وفوقه 4 جلسات لحالنا خلال الشهر، منشتغل فيها على حسابك إنت بالتفصيل
            </p>
            <div className="mt-6 font-latin text-6xl font-bold text-cream" dir="ltr">${p.vipPrice}</div>
            <p className="mt-2 text-base text-cream/70">الجلسات لحالها بـ {p.vipPrice}$، يعني البرنامج بيجيك كأنه ببلاش</p>
            <button type="button" dir="rtl" onClick={() => buy("vip")} className="btn-shine focus-ring mt-8 inline-flex w-full items-center justify-center rounded-[14px] bg-bronze px-8 py-4 text-lg font-bold text-[var(--ws-bg)]">
              بدّي VIP · {p.vipPrice}$
            </button>
          </div>}
          </div>
        </div>
      </section>

      {/* 10. FAQ */}
      <section className="px-5 py-16 sm:px-8">
        <div className="mx-auto w-full max-w-3xl">
          <Title a="عندك" b="سؤال؟" />
          <Faq />
        </div>
      </section>

      {/* 11. Close */}
      <section className="px-5 pt-6 pb-32 sm:px-8 sm:pb-24">
        <div className="mx-auto w-full max-w-3xl text-center">
          <p className="text-2xl leading-[1.7] font-bold sm:text-3xl">
            الناس ما رح تعرف قديش إنت شاطر…
            <br />
            <span className="text-bronze">إذا إنت ما قلتلها</span>
          </p>
          <p className="mt-5 text-lg text-cream/75">{WAITLIST ? "سجّل بقائمة الانتظار، وأول ما تفتح الدفعة الجاية بتعرف قبل أي حدا" : "شوفك يوم 13، ومنفوت 2027 جاهزين"}</p>
          <div className="mt-8">
            <BuyButton />
          </div>
        </div>
      </section>
      <MobileBar />
    </main>
  );
}
