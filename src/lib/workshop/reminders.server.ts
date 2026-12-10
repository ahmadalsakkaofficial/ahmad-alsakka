import { siteConfig } from "@/config/site";
import { brevo, emailShell, workshopCalendarUrl } from "./brevo.server";

const w = siteConfig.workshop;
// The Dec 10 webinar is over and the config now points at the next one (no date yet).
// Its follow-up emails (gift, replay) keep their own fixed key and start time.
const DEC10 = { key: "workshop-2026-12-10", startIso: "2026-12-10T17:00:00Z", title: "ليش الأقل خبرة منك معروف أكتر؟" };
type Kind = "day" | "today" | "hour" | "min10" | "live" | "gift" | "replay_absent" | "replay_attended";

// Dec 10 webinar replay: absent registrants get it right away, attendees on Dec 11 at 9am KSA.
const REPLAY_URL = "https://us06web.zoom.us/rec/share/EJBxxv49NJNtAdQbON1g2REMO2y0-k8dgLnW_7STpwcr-f2u9NN4_vJBQjswBjmZ.QK_pxEpS5uS79y-o";
const REPLAY_PASS = "pC2+A8F0";
const REPLAY_ATTENDED_AT = Date.parse("2026-12-11T06:00:00Z");
const ATTENDED = new Set<string>(["369manal111@businesskids.com", "abualfarajmo@gmail.com", "ahbhikmat@gmail.com", "ahmad.bilal@icloud.com", "ahmedashraf2162021@gmail.com", "asmaa.elhamamsy2012@yahoo.com", "asmaa.elkilany@yahoo.com", "asmaabubakr85@gmail.com", "asmaalmamari1999@gmail.com", "asmaarzq4@gmail.com", "badralqam@gmail.com", "bennouroumaima7@gmail.com", "fadifofo79@gmail.com", "h.ibraheem14@outlook.com", "hababelnour@gmail.com", "hadi.kaskas@gmail.com", "haroon.ad3ye@gmail.com", "harounelbahrawy@gmail.com", "hazem.askor@gmail.com", "hazemaljajeh23@gmail.com", "hebamuadamani@gmail.com", "houda_nour371@hotmail.com", "huda.khoder@gmail.com", "ibrahimelkilany932@gmail.com", "info@wfrlee.com", "mab611@hotmail.com", "mahfouz.marwa@yahoo.com", "marwashaa2018@gmail.com", "mm.elnagar@gmail.com", "mohamed_raiyan310@yahoo.com", "mohammedibrahim1790@gmail.com", "mohammednawar369@gmail.com", "monaelgammal2023@gmail.com", "monaomat907@gmail.com", "mr.aseel@live.com", "muhammad.alshaar87@gmail.com", "mzainy@wraptixautospa.ca", "nafa7711@gmail.com", "newghalia@gmail.com", "njalamri1@gmail.com", "osmanelgendy96@gmail.com", "ramhyasaki94@gmail.com", "rirrrs@gmail.com", "rnoooo127@gmail.com", "roqaiasadaf@gmail.com", "saeed2000ao@gmail.com", "sahar.idriss@gmail.com", "saharabdelhadi2005@gmail.com", "saleematfah@hotmail.com", "samer.othmann@gmail.com", "seham@azizcars.com", "shahadwalled@gmail.com", "sharaf3di@gmail.com", "sheikhsaeed.eman@gmail.com", "sima.kanawati@gmail.com", "soos50922@gmail.com", "tareq.72@live.com", "tariqsyk@gmail.com", "waheebsd@gmail.com", "walid.abid2@gmail.com", "zainabj20144@gmail.com", "zeinoba.me@gmail.com"]);

// Dec 10 webinar gift: attendees who stayed 45+ minutes (Zoom report matched to registrations).
const GIFT_FOLDER = "https://drive.google.com/drive/folders/17tICxDQpDCegWXtA_MG8TXywSW63GLaf?usp=sharing";
const GIFT_EMAILS = new Set<string>((["ibrahimelkilany932@gmail.com", "roqaiasadaf@gmail.com", "hazem.askor@gmail.com", "hazemaljajeh23@gmail.com", "rirrrs@gmail.com", "hadi.kaskas@gmail.com", "monaelgammal2023@gmail.com", "369manal111@businesskids.com", "njalamri1@gmail.com", "soos50922@gmail.com", "sahar.idriss@gmail.com", "saharabdelhadi2005@gmail.com", "mahfouz.marwa@yahoo.com", "marwashaa2018@gmail.com", "zainabj20144@gmail.com", "zeinoba.me@gmail.com", "saleematfah@hotmail.com", "huda.khoder@gmail.com", "fadifofo79@gmail.com", "newghalia@gmail.com", "saeed2000ao@gmail.com", "sheikhsaeed.eman@gmail.com", "ahmedashraf2162021@gmail.com", "nafa7711@gmail.com", "rnoooo127@gmail.com", "abualfarajmo@gmail.com", "osmanelgendy96@gmail.com", "ahbhikmat@gmail.com", "waheebsd@gmail.com", "asmaabubakr85@gmail.com", "badralqam@gmail.com", "sima.kanawati@gmail.com", "muhammad.alshaar87@gmail.com", "ramhyasaki94@gmail.com", "harounelbahrawy@gmail.com", "info@wfrlee.com", "ahmad.bilal@icloud.com", "walid.abid2@gmail.com", "mm.elnagar@gmail.com", "bennouroumaima7@gmail.com", "hababelnour@gmail.com", "houda_nour371@hotmail.com", "tareq.72@live.com", "tariqsyk@gmail.com", "monaomat907@gmail.com", "mab611@hotmail.com", "asmaa.elhamamsy2012@yahoo.com", "asmaa.elkilany@yahoo.com", "shahadwalled@gmail.com"] as string[]).map((e) => e.toLowerCase()));
const MIN = 60_000;

const timesHtml = `<div style="background:#fff8e8;border-right:4px solid #F5B942;border-radius:10px;padding:14px 16px;margin:0 0 18px;line-height:2">
<strong>${w.dateLabel}</strong><br>
8 م السعودية والكويت وقطر والأردن وسوريا · 9 م الإمارات وعُمان<br>
7 م مصر ولبنان وفلسطين · 5 م لندن (GMT) · 12 الظهر تورنتو ونيويورك</div>`;

const btn = (href: string, label: string) =>
  `<p style="text-align:center;margin:22px 0"><a href="${href}" style="background:#F5B942;color:#070707;text-decoration:none;font-weight:bold;padding:14px 28px;border-radius:12px;display:inline-block;font-size:17px">${label}</a></p>`;

function content(kind: Kind): { subject: string; html: string } {
  const link = w.meetingUrl;
  if (kind === "day") {
    return {
      subject: `بكرا منلتقي 👋 ${w.title}`,
      html: emailShell(`
<p style="margin:0 0 14px">هلا {{params.FIRST}}،</p>
<p style="margin:0 0 14px">بكرا الندوة: <strong>${w.title}</strong></p>
${timesHtml}
${link ? btn(link, "رابط الدخول للندوة") + `<p style="margin:0 0 14px">احفظ الرابط، ورح ابعتلك ياه مرة تانية قبل الندوة بساعة.</p>` : `<p style="margin:0 0 14px">رابط الدخول بيوصلك عالإيميل بكرا قبل الندوة بساعة.</p>`}
${workshopCalendarUrl() ? `<p style="margin:0 0 14px">إذا لسا ما حطيتها بالكالندر، <a href="${workshopCalendarUrl()}" style="color:#b7841f">حطّها من هون</a>.</p>` : ""}
${w.whatsappGroupUrl ? `<p style="margin:0 0 14px">لسا ما دخلت جروب الواتساب؟ رابط الندوة بينزل فيه كمان: <a href="${w.whatsappGroupUrl}" style="color:#1a9e4a;font-weight:bold">ادخل الجروب</a></p>` : ""}
<p style="margin:0 0 14px">وجهّز سؤال واحد: <strong>شو أكتر سؤال بيسألوك ياه عملاءك أو مرضاك؟</strong> رح نشتغل عليه باللايف.</p>
<p style="margin:0">بشوفك بكرا،<br>أحمد</p>`),
    };
  }
  if (kind === "today") {
    return {
      subject: `اليوم منلتقي 🔥 احفظ رابط الدخول`,
      html: emailShell(`
<p style="margin:0 0 14px">هلا {{params.FIRST}}،</p>
<p style="margin:0 0 14px">اليوم الندوة: <strong>${w.title}</strong></p>
${timesHtml}
${btn(link, "رابط الدخول للندوة")}
<p style="margin:0 0 14px">ما رح ابعت تسجيل، فاحضرها لايف. وفوت قبل بخمس دقايق لحتى تلحق أول شي.</p>
<p style="margin:0">بشوفك الليلة،<br>أحمد</p>`),
    };
  }
  if (kind === "hour") {
    return {
      subject: `بعد ساعة منبلّش 🔴 هاد رابط الدخول`,
      html: emailShell(`
<p style="margin:0 0 14px">هلا {{params.FIRST}}،</p>
<p style="margin:0 0 14px">بعد ساعة بالزبط منبلّش <strong>${w.title}</strong></p>
${btn(link, "ادخل للندوة")}
<p style="margin:0 0 8px"><strong>مشان تطلع بأكتر شي:</strong></p>
<p style="margin:0 0 14px">• فوت قبل بـ 5 دقايق<br>• جيب ورقة وقلم، رح نكتب سوا<br>• إذا فيك، افتح من الكمبيوتر</p>
<p style="margin:0">بشوفك هلّق،<br>أحمد</p>`),
    };
  }
  if (kind === "min10") {
    return {
      subject: `دقايق ومنبلّش 🔥`,
      html: emailShell(`
<p style="margin:0 0 14px">{{params.FIRST}}، بعد 10 دقايق منبلّش.</p>
<p style="margin:0 0 14px">فوت هلّق لحتى تلحق أول دقيقة. أول شي رح احكيه هو أهم شي بالندوة.</p>
${btn(link, "ادخل للندوة")}
<p style="margin:0">أحمد</p>`),
    };
  }
  if (kind === "replay_absent" || kind === "replay_attended") {
    const absent = kind === "replay_absent";
    return {
      subject: absent ? `فاتتك الندوة؟ هاد التسجيل 🎥` : `تسجيل الندوة 🎥 إذا بدك ترجع لأي جزء`,
      html: emailShell(`
<p style="margin:0 0 14px">هلا {{params.FIRST}}،</p>
<p style="margin:0 0 14px">${absent ? "كنت قايل ما رح ابعت تسجيل. بس كتير ناس قالولي ما لحقوا يحضروا، فقررت افتحه." : "شكراً إنك كنت معنا لايف 🙏 كتير ناس طلبوا التسجيل، فقررت افتحه، وحبيت يكون عندك كمان لترجع لأي جزء بدك ياه."}</p>
<p style="margin:0 0 14px">الندوة: <strong>${DEC10.title}</strong>، ومنمشي فيها على الأنظمة السبعة يلي بشتغل فيها مع عملائي.</p>
${btn(REPLAY_URL, "شوف التسجيل")}
<p style="margin:0 0 14px;text-align:center">رمز الدخول: <strong dir="ltr" style="font-size:18px">${REPLAY_PASS}</strong></p>
<p style="margin:0 0 14px">جيب ورقة وقلم، ووقّف الفيديو عند كل نظام واكتب جوابك.</p>
<p style="margin:0 0 14px">وإذا بدك نطبّقهم سوا 14 يوم، برنامج «خبرتك أونلاين» بيبلّش 13 ديسمبر، والتسجيل بينتهي الأحد 13 ديسمبر:<br><a href="https://ahmad-alsakka.com/program" style="color:#b7841f">ahmad-alsakka.com/program</a></p>
<p style="margin:0 0 14px">أي سؤال، ابعتلي واتساب: <span dir="ltr">+1 647-561-2817</span></p>
<p style="margin:0">أحمد</p>`),
    };
  }
  if (kind === "gift") {
    return {
      subject: `هديتك من الندوة 🎁 بنك الهوكات وورقة العمل`,
      html: emailShell(`
<p style="margin:0 0 14px">أهلاً {{params.FIRST}}،</p>
<p style="margin:0 0 14px">شكراً إنك ضليت معنا بالندوة 🙏<br>متل ما وعدت، هي الهدية: <strong>بنك الهوكات</strong> (30 جملة أولى جاهزة لمجالك)، و<strong>ورقة العمل للأنظمة السبعة</strong>.</p>
${btn(GIFT_FOLDER, "افتح الملفين")}
<p style="margin:0 0 14px">خطوة وحدة بس اعملها اليوم: اكتب جملتك، مين بتساعد وبشو وليش إنت.</p>
<p style="margin:0 0 14px">وإذا بدك نكمّل سوا 14 يوم، برنامج «خبرتك أونلاين» بيبلّش 13 ديسمبر، والتسجيل بينتهي الأحد 13 ديسمبر:<br><a href="https://ahmad-alsakka.com/program" style="color:#b7841f">ahmad-alsakka.com/program</a></p>
<p style="margin:0 0 14px">أي سؤال، ابعتلي واتساب: <span dir="ltr">+1 647-561-2817</span></p>
<p style="margin:0">أحمد</p>`),
    };
  }
  return {
    subject: `بلّشنا هلّق 🔴 فوت`,
    html: emailShell(`
<p style="margin:0 0 14px">{{params.FIRST}}، بلّشنا هلّق.</p>
${btn(link, "ادخل للندوة")}
<p style="margin:0">لحقنا،<br>أحمد</p>`),
  };
}

function dueKinds(now: number): Kind[] {
  const start = new Date(DEC10.startIso).getTime();
  const due: Kind[] = [];
  if (now >= start - 24 * 60 * MIN && now < start - 90 * MIN) due.push("day");
  if (w.meetingUrl && now >= start - 180 * MIN && now < start - 150 * MIN) due.push("today");
  if (w.meetingUrl && now >= start - 60 * MIN && now < start - 15 * MIN) due.push("hour");
  if (w.meetingUrl && now >= start - 12 * MIN && now < start) due.push("min10");
  if (w.meetingUrl && now >= start && now < start + 20 * MIN) due.push("live");
  if (now >= start + 120 * MIN && now < start + 48 * 60 * MIN) due.push("gift");
  if (now >= start + 180 * MIN && now < start + 72 * 60 * MIN) due.push("replay_absent");
  if (now >= REPLAY_ATTENDED_AT && now < REPLAY_ATTENDED_AT + 48 * 60 * MIN) due.push("replay_attended");
  return due;
}

export async function runWorkshopTick(now = Date.now()) {
  const kinds = dueKinds(now);
  if (!kinds.length) return { due: [] };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: regs, error } = await supabaseAdmin
    .from("workshop_registrations" as never)
    .select("event_id,name,email")
    .eq("workshop_key" as never, DEC10.key as never);
  if (error) throw new Error(`load registrations: ${error.message}`);
  const out: Record<string, number> = {};
  for (const kind of kinds) {
    const { data: sent } = await supabaseAdmin.from("workshop_reminders_sent" as never).select("event_id").eq("kind" as never, kind as never);
    const done = new Set(((sent ?? []) as { event_id: string }[]).map((r) => r.event_id));
    const seen = new Set<string>();
    const todo = ((regs ?? []) as { event_id: string; name: string; email: string }[]).filter((r) => {
      const key = r.email.trim().toLowerCase();
      if (done.has(r.event_id) || seen.has(key)) return false;
      if (kind === "gift" && !GIFT_EMAILS.has(key)) return false;
      if (kind === "replay_absent" && ATTENDED.has(key)) return false;
      if (kind === "replay_attended" && !ATTENDED.has(key)) return false;
      seen.add(key);
      return true;
    });
    if (!todo.length) {
      out[kind] = 0;
      continue;
    }
    const { subject, html } = content(kind);
    for (let i = 0; i < todo.length; i += 900) {
      const chunk = todo.slice(i, i + 900);
      let status = "sent";
      try {
        await brevo("/smtp/email", {
          method: "POST",
          body: JSON.stringify({
            sender: { name: w.senderName, email: w.senderEmail },
            replyTo: { email: w.replyToEmail, name: w.senderName },
            subject,
            htmlContent: html,
            tags: [DEC10.key, `reminder-${kind}`],
            messageVersions: chunk.map((r) => ({
              to: [{ email: r.email, name: r.name }],
              params: { FIRST: r.name.split(/\s+/)[0] || r.name },
            })),
          }),
        });
      } catch (e) {
        status = `error: ${(e as Error).message}`.slice(0, 300);
        console.error("reminder send failed", kind, status);
      }
      await supabaseAdmin
        .from("workshop_reminders_sent" as never)
        .upsert(chunk.map((r) => ({ event_id: r.event_id, kind, status })) as never, { onConflict: "event_id,kind" } as never);
    }
    out[kind] = todo.length;
  }
  return { due: kinds, sent: out };
}

export async function checkJobToken(request: Request) {
  const given = request.headers.get("x-job-token") ?? "";
  if (!given) return false;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin.from("job_tokens" as never).select("token").eq("name" as never, "workshop_tick" as never).maybeSingle();
  const token = (data as { token?: string } | null)?.token;
  return !!token && token === given;
}
