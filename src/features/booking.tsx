import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { z } from "zod";
import {
  CalendarPlus,
  Check,
  Copy,
  ArrowLeft,
  ArrowRight,
  Phone,
  Send,
  Instagram,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { useLocalState } from "@/lib/storage";
import {
  calendarText,
  copyText,
  downloadFile,
  jalali,
  nextSlots,
  phoneDigits,
  toFa,
  whatsappPhone,
} from "@/lib/academic";
import { PageShell, Card, PrivacyNote, Pill } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { services } from "@/data/services";
import { MessageComposer } from "@/components/message-composer";
import { useAuth } from "@/components/auth-context";
import { createBooking } from "@/lib/portal.functions";
export const topics = [...services.map((s) => s.title), "موضوع دیگر"];
const schema = z.object({
  topic: z.string().max(100),
  grade: z.string(),
  slot: z.string().max(200),
  note: z.string().max(500),
  name: z.string().max(80),
  mode: z.string(),
});
export function BookingPage({
  topic = "",
  service = "",
  mode = "",
}: {
  topic?: string;
  service?: string;
  mode?: string;
}) {
  const [draft, setDraft, saved] = useLocalState(
    "booking",
    { topic: "", grade: "", slot: "", note: "", name: "", mode: "حضوری" },
    (v) => schema.safeParse(v).success,
  );
  const [step, setStep] = useState(0);
  const [slots, setSlots] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [warning, setWarning] = useState("");
  useEffect(() => {
    setSlots(nextSlots());
  }, []);
  useEffect(() => {
    const selected = services.find((s) => s.slug === service);
    const legacy: Record<string, string> = {
      "نوبت اولیا": "parents",
      "انتخاب رشته و مسیر": "academic-guidance",
      "برنامه‌ریزی درسی و کنکور": "academic-counseling",
      "تمرکز و انگیزه": "study-methods",
    };
    const matched = selected ?? services.find((s) => s.slug === legacy[topic]);
    if (matched)
      setDraft((d) => ({ ...d, topic: matched.title, mode: mode || matched.modes?.[0] || "" }));
    else if (topic) setDraft((d) => ({ ...d, topic }));
  }, [topic, service, mode]);
  const selectedService = services.find((s) => s.title === draft.topic);
  const validSlot = slots.includes(draft.slot);
  const when = validSlot ? jalali(draft.slot, true) : draft.slot;
  const message = `سلام، وقت بخیر ${siteConfig.counselor}.\nبرای خدمت «${draft.topic}» درخواست نوبت مشاوره دارم.${selectedService?.modes?.length ? `\nفرمت: ${draft.mode}` : ""}\nپایه تحصیلی: ${draft.grade}\nزمان پیشنهادی: ${when || "با هماهنگی شما"}${draft.name ? `\nنام: ${draft.name}` : ""}${draft.note ? `\nتوضیح: ${draft.note}` : ""}\nلطفاً زمان نهایی را تأیید کنید. با سپاس.`;
  const advance = () => {
    if (step === 0 && !draft.topic) {
      setError("لطفاً موضوع گفتگو را انتخاب کنید.");
      return;
    }
    if (step === 1 && !draft.grade) {
      setError("لطفاً پایه تحصیلی را انتخاب کنید.");
      return;
    }
    if (step === 2 && !draft.slot.trim()) {
      setError("زمان دلخواه یا «با هماهنگی مشاور» را وارد کنید.");
      return;
    }
    setError("");
    setStep((s) => s + 1);
  };
  const submitRequest = async () => {
    setSubmitting(true);
    setError("");
    setWarning("");
    try {
      const result = await createBooking({ data: {
        serviceSlug: selectedService?.slug ?? "other",
        topic: draft.topic,
        grade: draft.grade,
        slot: when || draft.slot,
        note: draft.note,
        name: draft.name,
        mode: draft.mode,
      } });
      setSubmitted(true);
      setWarning(result.warning);
    } catch {
      setError("ثبت درخواست انجام نشد؛ اتصال را بررسی کنید و دوباره تلاش کنید.");
    } finally {
      setSubmitting(false);
    }
  };
  const titles = [
    "موضوع گفتگو",
    "پایه یا نقش شما",
    "زمان پیشنهادی",
    "یادداشت کوتاه",
    "نام شما",
    "پیام آماده ارسال",
  ];
  return (
    <PageShell
      title="رزرو و پیگیری نوبت"
      subtitle="با حساب کاربری درخواست را ثبت کنید تا وضعیت تأیید، زمان قطعی و لینک جلسه در حساب شما نمایش داده شود."
    >
      <div className="mx-auto max-w-3xl">
        <div className="mb-7 flex items-center gap-2">
          {titles.slice(0, 5).map((t, i) => (
            <div key={t} className="flex-1">
              <div
                className={`mb-2 h-1 rounded-full ${i <= step ? "bg-primary" : "bg-secondary"}`}
              />
              <span className="hidden text-xs text-muted-foreground sm:block">{t}</span>
            </div>
          ))}
        </div>
        <Card>
          <Pill>{step < 5 ? `گام ${toFa(step + 1)} از ۵` : "آماده ارسال"}</Pill>
          <h2 className="mb-7 mt-5 text-2xl">{titles[step]}</h2>
          {step === 0 && (
            <>
              <div className="triage">
                {topics.map((t) => (
                  <Button
                    variant={draft.topic === t ? "default" : "outline"}
                    key={t}
                    onClick={() =>
                      setDraft((d) => ({
                        ...d,
                        topic: t,
                        mode: services.find((s) => s.title === t)?.modes?.[0] ?? "",
                      }))
                    }
                  >
                    {t}
                  </Button>
                ))}
              </div>
              {selectedService?.modes && (
                <div className="mt-6 flex gap-3">
                  {selectedService.modes.map((m) => (
                    <Button
                      key={m}
                      variant={draft.mode === m ? "default" : "outline"}
                      aria-pressed={draft.mode === m}
                      onClick={() => setDraft((d) => ({ ...d, mode: m }))}
                    >
                      {m}
                    </Button>
                  ))}
                </div>
              )}
            </>
          )}
          {step === 1 && (
            <div className="triage">
              {["نهم", "دهم", "یازدهم", "دوازدهم", "اولیا", "بزرگسال", "مدیر / سازمان"].map((g) => (
                <Button
                  key={g}
                  variant={draft.grade === g ? "default" : "outline"}
                  onClick={() => setDraft((d) => ({ ...d, grade: g }))}
                >
                  {g}
                </Button>
              ))}
            </div>
          )}
          {step === 2 && (
            <>
              <div className="triage">
                {slots.map((s) => (
                  <Button
                    key={s}
                    variant={draft.slot === s ? "default" : "outline"}
                    onClick={() => setDraft((d) => ({ ...d, slot: s }))}
                  >
                    {jalali(s, true)}
                  </Button>
                ))}
              </div>
              {!slots.length && (
                <p className="mb-5 text-sm leading-7 text-muted-foreground">
                  ساعت‌های حضور هنوز اعلام نشده است. زمان دلخواهتان را بنویسید یا هماهنگی را به
                  مشاور بسپارید.
                </p>
              )}
              <label htmlFor="slot" className="mt-5">
                زمان دلخواه
              </label>
              <input
                id="slot"
                value={validSlot ? when : draft.slot}
                maxLength={200}
                placeholder="مثلاً عصر شنبه یا با هماهنگی مشاور"
                onChange={(e) => setDraft((d) => ({ ...d, slot: e.target.value }))}
              />
              <Button
                className="mt-3"
                variant="ghost"
                onClick={() => setDraft((d) => ({ ...d, slot: "با هماهنگی مشاور" }))}
              >
                با هماهنگی مشاور
              </Button>
            </>
          )}
          {step === 3 && (
            <>
              <label htmlFor="note">توضیح کوتاه (اختیاری)</label>
              <textarea
                id="note"
                value={draft.note}
                maxLength={500}
                rows={4}
                placeholder="فقط آنچه برای هماهنگی لازم است؛ جزئیات خصوصی را در جلسه بگویید."
                onChange={(e) => setDraft((d) => ({ ...d, note: e.target.value }))}
              />
            </>
          )}
          {step === 4 && (
            <>
              <label htmlFor="name">نام (اختیاری)</label>
              <input
                id="name"
                value={draft.name}
                maxLength={80}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
              />
            </>
          )}
          {step === 5 && (
            <>
              {user ? (
                <div className="mb-7 rounded-3xl border border-primary p-5">
                  <h3 className="mb-2 text-lg">ثبت درخواست برای بررسی مشاور</h3>
                  <p className="mb-4 text-sm leading-7 text-muted-foreground">مشخصات پروفایل و این درخواست برای مدیر ارسال می‌شود. نوبت تا زمان تأیید مشاور قطعی نیست.</p>
                  {!submitted ? (
                    <Button size="lg" className="w-full" disabled={submitting} onClick={() => void submitRequest()}><Send />{submitting ? "در حال ثبت…" : "ثبت درخواست و ارسال برای مشاور"}</Button>
                  ) : (
                    <div role="status" className="rounded-2xl bg-secondary p-4"><p className="font-bold text-primary">درخواست شما با موفقیت ثبت شد.</p>{warning && <p className="mt-2 text-sm leading-7">{warning}</p>}<Button asChild className="mt-4"><Link to="/dashboard">مشاهده وضعیت در حساب من</Link></Button></div>
                  )}
                </div>
              ) : (
                <div className="mb-7 rounded-3xl border border-primary p-5"><p className="mb-4 text-sm leading-7">برای ثبت درخواست و دیدن تأیید، شمارش معکوس و لینک جلسه، ابتدا وارد حساب شوید.</p><Button asChild><Link to="/auth">ورود یا ثبت‌نام</Link></Button></div>
              )}
              <details className="rounded-2xl bg-secondary p-4"><summary className="cursor-pointer text-sm">ارسال دستی پیام بدون حساب</summary><div className="mt-4"><MessageComposer message={message} /></div></details>
              {validSlot && (
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() =>
                    downloadFile(
                      "counseling-request.ics",
                      calendarText(draft.slot, message),
                      "text/calendar;charset=utf-8",
                    )
                  }
                >
                  <CalendarPlus />
                  افزودن به تقویم
                </Button>
              )}
            </>
          )}
          {error && (
            <p role="alert" className="mt-4 text-sm text-primary">
              {error}
            </p>
          )}
          <div className="mt-8 flex justify-between border-t border-border pt-5">
            <Button
              variant="ghost"
              disabled={step === 0}
              onClick={() => {
                setError("");
                setStep((s) => s - 1);
              }}
            >
              <ArrowRight />
              قبلی
            </Button>
            {step < 5 && (
              <Button onClick={advance}>
                {step === 4 ? "آماده کردن پیام" : "ادامه"}
                <ArrowLeft />
              </Button>
            )}
          </div>
        </Card>
        <PrivacyNote />
        {!saved && <p role="status">انتخاب‌ها در این مرورگر ذخیره نمی‌شوند.</p>}
        {draft.topic === "استرس امتحان" && (
          <Button asChild variant="link">
            <Link to="/calm">رفتن به فضای آرام</Link>
          </Button>
        )}
        {draft.topic === "انتخاب رشته و مسیر" && (
          <Button asChild variant="link">
            <Link to="/compass">شروع قطب‌نمای تحصیلی</Link>
          </Button>
        )}
      </div>
    </PageShell>
  );
}
