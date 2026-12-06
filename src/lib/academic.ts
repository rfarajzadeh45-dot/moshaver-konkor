import { siteConfig, type OfficeHour } from "@/config/siteConfig";
export const toFa = (value: string | number) =>
  String(value).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)] ?? d);
export const fromFa = (value: string) =>
  value.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
export const phoneDigits = (phone: string) => phone.replace(/\D/g, "");
export const whatsappPhone = (phone: string) => phoneDigits(phone).replace(/^0/, "98");
export const jalali = (date: Date | string, withTime = false) =>
  new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "long",
    day: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(new Date(date));
export const percent = (correct: number, wrong: number, total: number) =>
  total > 0 ? ((3 * correct - wrong) / (3 * total)) * 100 : 0;
export function nextSlots(
  hours: OfficeHour[] = siteConfig.officeHours,
  now = new Date(),
  occupied = siteConfig.occupiedSlots,
  closures = siteConfig.unavailableDates,
): string[] {
  const result: string[] = [];
  const local = new Date(now.getTime() + 210 * 60000);
  for (let offset = 0; offset < 60 && result.length < 8; offset++) {
    const day = new Date(
      Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + offset),
    );
    const date = day.toISOString().slice(0, 10);
    if (closures.includes(date)) continue;
    for (const h of hours.filter((h) => h.weekday === day.getUTCDay())) {
      const [sh = 0, sm = 0] = h.start.split(":").map(Number);
      const [eh = 0, em = 0] = h.end.split(":").map(Number);
      if (h.slotMinutes <= 0 || !Number.isFinite(h.slotMinutes)) continue;
      for (
        let min = sh * 60 + sm;
        min + h.slotMinutes <= eh * 60 + em && result.length < 8;
        min += h.slotMinutes
      ) {
        const stamp = new Date(day.getTime() + (min - 210) * 60000).toISOString();
        if (
          new Date(stamp) > now &&
          !occupied.some((x) => new Date(x).getTime() === new Date(stamp).getTime())
        )
          result.push(stamp);
      }
    }
  }
  return result.sort();
}
export function officeStatus(now: Date): string {
  const local = new Date(now.getTime() + 210 * 60000);
  const min = local.getUTCHours() * 60 + local.getUTCMinutes();
  const day = local.toISOString().slice(0, 10);
  const available =
    !siteConfig.unavailableDates.includes(day) &&
    siteConfig.officeHours.some((h) => {
      const [sh = 0, sm = 0] = h.start.split(":").map(Number);
      const [eh = 0, em = 0] = h.end.split(":").map(Number);
      return h.weekday === local.getUTCDay() && min >= sh * 60 + sm && min < eh * 60 + em;
    });
  if (available) return "اکنون در دسترس است";
  const slot = nextSlots(siteConfig.officeHours, now)[0];
  return slot ? `نوبت بعدی: ${jalali(slot, true)}` : "زمان نوبت با هماهنگی مشاور";
}
export function calendarText(iso: string, note: string, duration = 30) {
  const stamp = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  const escape = (s: string) =>
    s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Hosseiniyan//Academic//FA",
    "BEGIN:VEVENT",
    `UID:${stamp(new Date(iso))}@hosseiniyan.local`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(new Date(iso))}`,
    `DTEND:${stamp(new Date(new Date(iso).getTime() + duration * 60000))}`,
    "SUMMARY:درخواست نوبت مشاوره (نیازمند تأیید)",
    `DESCRIPTION:${escape(note)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
export function downloadFile(name: string, data: Blob | string, type = "text/plain") {
  const blob = typeof data === "string" ? new Blob([data], { type }) : data;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const el = document.createElement("textarea");
    el.value = text;
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand("copy");
    el.remove();
    return ok;
  }
}
export function pageHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} | ${siteConfig.name}` },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
