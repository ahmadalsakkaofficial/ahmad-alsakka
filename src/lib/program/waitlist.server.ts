import { siteConfig } from "@/config/site";

const p = siteConfig.program;
export const WAITLIST_KEY = "program-waitlist";
const LIST_NAME = "قائمة انتظار خبرتك أونلاين";

export type WaitlistInput = { name: string; email: string; whatsapp: string; landingPageUrl?: string; eventId: string };

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export async function saveWaitlist(input: WaitlistInput) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("workshop_registrations" as never).insert({
    name: input.name,
    email: input.email,
    whatsapp: input.whatsapp || "-",
    country: "-",
    profession: "-",
    content_stage: "قائمة انتظار البرنامج",
    workshop_key: WAITLIST_KEY,
    landing_page_url: input.landingPageUrl || null,
    event_id: input.eventId,
  } as never);
  if (error) {
    console.error("waitlist insert failed", error);
    throw new Error("insert_failed");
  }
  const problems: string[] = [];
  const { brevo, emailShell } = await import("@/lib/workshop/brevo.server");
  try {
    const lists = await brevo("/contacts/lists?limit=50&offset=0");
    let listId: number | undefined = (lists.lists ?? []).find((l: { name: string }) => l.name === LIST_NAME)?.id;
    if (!listId) {
      const folders = await brevo("/contacts/folders?limit=10&offset=0");
      listId = (await brevo("/contacts/lists", { method: "POST", body: JSON.stringify({ name: LIST_NAME, folderId: folders.folders?.[0]?.id }) })).id;
    }
    await brevo("/contacts", { method: "POST", body: JSON.stringify({ email: input.email, attributes: { FIRSTNAME: input.name }, listIds: [listId], updateEnabled: true }) });
  } catch (e) {
    problems.push(`contact: ${(e as Error).message}`);
  }
  try {
    const first = esc(input.name.split(/\s+/)[0] ?? input.name);
    const w = siteConfig.workshop;
    await brevo("/smtp/email", {
      method: "POST",
      body: JSON.stringify({
        sender: { name: w.senderName, email: w.senderEmail },
        to: [{ email: input.email, name: input.name }],
        replyTo: { email: w.replyToEmail, name: w.senderName },
        subject: `انضفت لقائمة الانتظار ✅ ${p.name}`,
        htmlContent: emailShell(`
<p style="margin:0 0 14px">هلا ${first} 👋</p>
<p style="margin:0 0 14px">انضفت لقائمة انتظار برنامج <strong>${esc(p.name)}</strong>.</p>
<p style="margin:0 0 14px">أول ما نحدد موعد الدفعة الجاية، بيوصلك الخبر عالإيميل قبل ما نعلن لأي حدا.</p>
<p style="margin:0 0 14px">وإذا عندك سؤال، رد على هالإيميل وبوصلني.</p>
<p style="margin:0">أحمد</p>`),
        tags: [WAITLIST_KEY, "confirmation"],
      }),
    });
  } catch (e) {
    problems.push(`email: ${(e as Error).message}`);
  }
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  await db.from("workshop_registrations" as never).update({ email_status: problems.length ? problems.join(" | ").slice(0, 500) : "confirmation_sent" } as never).eq("event_id" as never, input.eventId as never);
  return { ok: true };
}
