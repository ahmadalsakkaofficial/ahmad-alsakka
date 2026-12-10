import { siteConfig } from "@/config/site";

const API = "https://api.brevo.com/v3";
const w = siteConfig.workshop;

export async function brevo(path: string, init: RequestInit = {}) {
  const key = process.env["BREVO_API_KEY"];
  if (!key) throw new Error("missing BREVO_API_KEY");
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { "api-key": key, "content-type": "application/json", accept: "application/json", ...(init.headers ?? {}) },
  });
  const text = await res.text();
  const body = text ? JSON.parse(text) : {};
  if (!res.ok) throw new Error(`brevo ${path} ${res.status}: ${body?.message ?? text}`.slice(0, 300));
  return body;
}

let cachedListId: number | null = null;

async function workshopListId(): Promise<number> {
  if (cachedListId) return cachedListId;
  const lists = await brevo("/contacts/lists?limit=50&offset=0");
  const found = (lists.lists ?? []).find((l: { name: string }) => l.name === w.brevoListName);
  if (found) return (cachedListId = found.id);
  const folders = await brevo("/contacts/folders?limit=10&offset=0");
  let folderId: number | undefined = folders.folders?.[0]?.id;
  if (!folderId) folderId = (await brevo("/contacts/folders", { method: "POST", body: JSON.stringify({ name: "Webinars" }) })).id;
  const created = await brevo("/contacts/lists", { method: "POST", body: JSON.stringify({ name: w.brevoListName, folderId }) });
  return (cachedListId = created.id);
}

export async function addWorkshopContact(p: { name: string; email: string }) {
  const listId = await workshopListId();
  await brevo("/contacts", {
    method: "POST",
    body: JSON.stringify({ email: p.email, attributes: { FIRSTNAME: p.name }, listIds: [listId], updateEnabled: true }),
  });
}

export function workshopCalendarUrl() {
  if (!w.startIso) return "";
  const start = new Date(w.startIso);
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const q = new URLSearchParams({ action: "TEMPLATE", text: `ندوة أحمد السقا: ${w.title}`, dates: `${fmt(start)}/${fmt(end)}`, details: "رابط الندوة بيوصلك عالإيميل قبل ما نبلش" });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function emailShell(inner: string) {
  return `<!doctype html><html dir="rtl" lang="ar"><body style="margin:0;background:#f2eee6;font-family:Tahoma,Arial,sans-serif;color:#1f2937">
<div style="max-width:560px;margin:0 auto;padding:28px 18px">
<div style="background:#070707;border-radius:18px 18px 0 0;padding:22px 24px;color:#F5B942;font-size:14px;font-weight:bold">أحمد السقا · ندوة مجانية لايف</div>
<div style="background:#ffffff;border-radius:0 0 18px 18px;padding:26px 24px;font-size:16px;line-height:1.9;text-align:right">${inner}</div>
<p style="text-align:center;color:#8a8478;font-size:12px;margin-top:18px">وصلك هالإيميل لأنك سجّلت بالندوة على ahmad-alsakka.com</p>
</div></body></html>`;
}

export async function sendWorkshopConfirmation(p: { name: string; email: string }) {
  const first = esc(p.name.split(/\s+/)[0] ?? p.name);
  const cal = workshopCalendarUrl();
  const html = emailShell(`
<p style="margin:0 0 14px">هلا ${first} 👋</p>
<p style="margin:0 0 14px">تم تسجيلك بالندوة: <strong>${esc(w.title)}</strong></p>
<div style="background:#fff8e8;border-right:4px solid #F5B942;border-radius:10px;padding:14px 16px;margin:0 0 18px">
${w.dateLabel ? `<strong>${esc(w.dateLabel)}</strong><br>${esc(w.timeLabel)}<br>ساعة لايف، مجانية` : `<strong>الموعد الجاي لسا ما انحدد</strong><br>أول ما ينحدد بيوصلك عالإيميل قبل أي حدا<br>ساعة لايف، مجانية`}
</div>
${w.whatsappGroupUrl ? `<div style="background:#e9fbef;border:2px solid #25D366;border-radius:14px;padding:16px;margin:0 0 18px;text-align:center">
<p style="margin:0 0 6px;font-weight:bold;font-size:17px">أهم شي هلّق: ادخل جروب الواتساب</p>
<p style="margin:0 0 12px">رابط الندوة والتذكير بينزلوا بالجروب. للإعلانات بس، بلا دردشة، ورقمك ما بيبين لحدا.</p>
<a href="${w.whatsappGroupUrl}" style="background:#25D366;color:#070707;text-decoration:none;font-weight:bold;padding:13px 26px;border-radius:12px;display:inline-block">ادخل جروب الندوة</a>
</div>` : ""}
<p style="margin:0 0 14px">ورابط الدخول رح يوصلك عالإيميل قبل الندوة بيوم، ومرة تانية قبلها بساعة. إذا ما لقيته شيّك عالـ Spam أو Promotions.</p>
${cal ? `<p style="text-align:center;margin:22px 0"><a href="${cal}" style="background:#F5B942;color:#070707;text-decoration:none;font-weight:bold;padding:13px 26px;border-radius:12px;display:inline-block">حطّها بالكالندر</a></p>` : ""}
<p style="margin:0 0 14px">انت من أول الناس اللي سجّلوا بأول ندوة بعملها، وهالشي بيعنيلي كتير.</p>
<p style="margin:0 0 14px">🎟️ <strong>تذكرتك جاهزة باسمك:</strong> نزّلها وحطّها عالستوري واعملي تاغ <span dir="ltr">@ahmad.alsakka.official</span></p>
<p style="text-align:center;margin:0 0 22px"><a href="https://ahmad-alsakka.com/workshop/thank-you?n=${encodeURIComponent(p.name.split(/\s+/).slice(0, 2).join(" "))}" style="border:1px solid #F5B942;color:#070707;background:#fff8e8;text-decoration:none;font-weight:bold;padding:11px 22px;border-radius:12px;display:inline-block">افتح تذكرتك</a></p>
<p style="margin:0 0 14px">وقبل الندوة، فكّر بسؤال واحد: <strong>إذا حدا شاف حسابك اليوم، بيعرف بثانيتين شو بتعمل وليش يختاروك إنت؟</strong> جاوب عليه لحالك، ومنحكي فيه باللايف.</p>
<p style="margin:0">بشوفك هناك،<br>أحمد</p>`);
  await brevo("/smtp/email", {
    method: "POST",
    body: JSON.stringify({
      sender: { name: w.senderName, email: w.senderEmail },
      to: [{ email: p.email, name: p.name }],
      replyTo: { email: w.replyToEmail, name: w.senderName },
      subject: `تم تسجيلك ✅ ${w.title}`,
      htmlContent: html,
      tags: [w.key, "confirmation"],
    }),
  });
}
