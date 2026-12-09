export const siteConfig = {
  nameArabic: "أحمد السقا",
  nameShort: "أحمد",
  brandName: "The Authority Engine",
  instagramUrl: "https://instagram.com/ahmad.alsakka.official",
  tiktokUrl: "https://tiktok.com/@ahmadalsakka",
  youtubeUrl: "https://www.youtube.com/@AhmadAlsakkaOfficial",
  linkedinUrl: "https://www.linkedin.com/in/alsakkaahm/",
  instagramKeyword: "ENGINE",
  engagementLength: "3 شهور",
  startingInvestment: "3,000 USD بالشهر × 3 شهور",
  /** Paid 60-minute strategy session (USD; credited to month 1 if they join). */
  strategySessionPrice: "120 USD",
  /** Single booking link for meetings and consultations. */
  bookingUrl: "https://tr.ee/i_PWt_zpk2",
  strategySessionUrl: "https://tr.ee/i_PWt_zpk2",
  authorityEngine: {
    /** Add a YouTube, Vimeo, or Wistia embed URL when the final VSL is ready. */
    videoUrl: "",
    /** Add the Meta Pixel ID before launching paid ads. */
    metaPixelId: "1172223479093393",
  },
  workshop: {
    /** Internal key saved with each registration. Change it for every new workshop. */
    key: "workshop-2026-12-10",
    title: "ليش الأقل خبرة منك معروف أكتر؟",
    subtitle: "والأنظمة السبعة اللي بتخلي الناس تعرف شو بتعمل وليش يختاروك انت",
    /** Fill both when the date is decided, e.g. "السبت 12 كانون الأول" and "8 المسا بتوقيت السعودية". Empty = "الموعد بينعلن قريب". */
    dateLabel: "الخميس 10 ديسمبر",
    timeLabel: "8 م بتوقيت السعودية · 9 م بتوقيت الإمارات",
    /** ISO start time for the calendar button on the thank-you page, e.g. "2026-12-12T17:00:00Z". */
    startIso: "2026-12-10T17:00:00Z",
    /** Ahmad's WhatsApp number in international format without +, for the "save my number" button. */
    whatsappNumber: "16475612817",
    /** WhatsApp group for registrants (reminders + live link). Empty = hide the join step. */
    whatsappGroupUrl: "https://chat.whatsapp.com/FLOwYmwHyi29LMKAEHvg8u",
    /** Zoom (or live) join link. Empty = reminder emails say the link is coming. */
    meetingUrl: "https://us06web.zoom.us/j/81548067231?pwd=XJVQlcOtXF2y0uVHjfc7Eagopsu9X0.1",
    /** Short invite video (YouTube/Vimeo embed URL or .mp4). Empty = show the photo instead. */
    videoUrl: "https://www.youtube-nocookie.com/embed/CkqLrYHbhOc?rel=0&modestbranding=1&playsinline=1",
    /** Brevo contact list name for this workshop (created automatically if missing). */
    brevoListName: "ندوة 10 ديسمبر 2026",
    /** Sender shown on emails. Must be a verified sender/domain in Brevo. */
    senderName: "أحمد السقا",
    senderEmail: "ahmad@ahmad-alsakka.com",
    /** Replies to workshop emails land here. */
    replyToEmail: "ahmad.skaa@gmail.com",
  },
  program: {
    name: "خبرتك أونلاين",
    nameEn: "14 Days to Get Known",
    datesLabel: "من 13 لـ 26 ديسمبر",
    price: "197",
    /** VIP: the program + 4 one-to-one sessions, 10 places. Sold on the same on-site checkout. */
    vipPrice: "480",
    vipSpots: 10,
    /** The done-for-you service price shown for comparison. */
    servicePrice: "9,000",
    /** Founding price holds until registration closes. */
    closesLabel: "الأحد 13 ديسمبر",
    /** Registration closes: Sun Dec 13, 23:59 KSA. Drives the countdown. */
    closesIso: "2026-12-13T20:59:00Z",
    /** Payment link (Stripe or Skool). Empty = the buy buttons point to the free workshop instead. */
    checkoutUrl: "https://buy.stripe.com/00wfZg0M81mGdXR1A79Ve00",
    /** Private Skool group. Buyers press Join and answer the payment-email question; Ahmad approves. */
    skoolJoinUrl: "https://www.skool.com/expertise-online-ahmad-sakka-9155/about",
    /** Sales video (YouTube/Vimeo embed URL or .mp4). Empty = show the photo instead. */
    videoUrl: "https://www.youtube-nocookie.com/embed/Jc2y_BozxvQ?rel=0&modestbranding=1&playsinline=1",
  },
  location: "كندا",
  primaryAudience: "أصحاب المهن والخدمات العرب",
  /** Future-ready. Component renders nothing while empty. */
  testimonials: [] as Array<{ name: string; role: string; quote: string }>,
} as const;

export const navLinks = [
  { href: "#work", label: "الشغل" },
  { href: "#system", label: "البرنامج" },
  { href: "#about", label: "قصتي" },
  { href: "#faq", label: "الأسئلة" },
] as const;
