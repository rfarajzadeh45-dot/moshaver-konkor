import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ShieldCheck, Sparkles } from "lucide-react";
import { Card, PageShell } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { ServiceIcon } from "@/components/service-selector";
import { recommendServices } from "@/lib/service-recommendations.functions";
import {
  guideFields,
  guideGrades,
  guideInputSchema,
  localServiceRecommendation,
  type GuideInput,
  type RecommendationResult,
} from "@/lib/service-recommendations";
import { services } from "@/data/services";

const initialForm: GuideInput = {
  grade: "دوازدهم",
  field: "تجربی",
  weeklyHours: "",
  situation: "",
  goal: "",
};

export function ServiceGuidePage() {
  const [form, setForm] = useState<GuideInput>(initialForm);
  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const requestRecommendation = useServerFn(recommendServices);

  const update = (key: keyof GuideInput, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError("");
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validated = guideInputSchema.safeParse(form);
    if (!validated.success) {
      setError(validated.error.issues[0]?.message ?? "لطفاً اطلاعات را کامل کنید.");
      return;
    }
    setPending(true);
    setError("");
    try {
      const response = await requestRecommendation({ data: validated.data });
      setResult(response);
    } catch {
      const fallback = localServiceRecommendation(validated.data);
      setResult({
        ...fallback,
        notice: "اتصال سرویس برقرار نشد؛ پیشنهاد پشتیبان داخل سایت نمایش داده شده است.",
      });
    } finally {
      setPending(false);
    }
  };

  return (
    <PageShell
      title="کدام خدمت مناسب شماست؟"
      subtitle="شرایط تحصیلی و هدف کنکورتان را بنویسید تا از میان خدمات واقعی سایت، گزینه‌های نزدیک‌تر به نیازتان پیشنهاد شود."
    >
      <div className="guide-layout">
        <Card>
          <form onSubmit={submit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="guide-grade">پایه تحصیلی</label>
                <select id="guide-grade" value={form.grade} onChange={(event) => update("grade", event.target.value)}>
                  {guideGrades.map((grade) => <option key={grade}>{grade}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="guide-field">رشته یا گروه آزمایشی</label>
                <select id="guide-field" value={form.field} onChange={(event) => update("field", event.target.value)}>
                  {guideFields.map((field) => <option key={field}>{field}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="guide-hours">میانگین مطالعه در هفته (ساعت، اختیاری)</label>
              <input
                id="guide-hours"
                inputMode="decimal"
                maxLength={10}
                value={form.weeklyHours}
                onChange={(event) => update("weeklyHours", event.target.value)}
                placeholder="مثلاً ۳۰"
              />
            </div>
            <div>
              <label htmlFor="guide-situation">شرایط تحصیلی فعلی</label>
              <textarea
                id="guide-situation"
                rows={5}
                maxLength={800}
                required
                value={form.situation}
                onChange={(event) => update("situation", event.target.value)}
                placeholder="مثلاً درس‌های قوی و ضعیف، وضعیت آزمون‌ها، عادت مطالعه یا مشکل اصلی که این روزها دارید..."
              />
              <p className="mt-2 text-xs text-muted-foreground">بدون نام، شماره تماس یا اطلاعات شناسایی بنویسید.</p>
            </div>
            <div>
              <label htmlFor="guide-goal">هدف کنکور یا تحصیلی</label>
              <textarea
                id="guide-goal"
                rows={3}
                maxLength={300}
                required
                value={form.goal}
                onChange={(event) => update("goal", event.target.value)}
                placeholder="مثلاً انتخاب رشته آگاهانه، بهبود درصد آزمون یا رسیدن به یک رشته و دانشگاه مشخص..."
              />
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" size="lg" disabled={pending}>
              <Sparkles />
              {pending ? "در حال بررسی اطلاعات..." : "پیشنهاد خدمت مناسب"}
            </Button>
          </form>
        </Card>

        <aside className="guide-note">
          <ShieldCheck className="size-7 text-primary" aria-hidden="true" />
          <h2 className="mt-4 text-lg">حریم خصوصی شما</h2>
          <p className="mt-3 text-sm leading-8 text-muted-foreground">
            این فرم نام و راه تماس نمی‌خواهد و پاسخ‌ها در مرورگر یا پایگاه داده ذخیره نمی‌شوند. متن فقط برای تولید پیشنهاد ارسال می‌شود. اگر سرویس هوش مصنوعی در دسترس نباشد، راهنمای محلی سایت پاسخ می‌دهد.
          </p>
        </aside>
      </div>

      {pending && (
        <div role="status" className="mt-8 rounded-2xl border border-border p-5 text-sm">
          در حال مقایسه هدف شما با هفت خدمت آکادمی؛ لطفاً همین صفحه را باز نگه دارید.
        </div>
      )}

      {result && !pending && (
        <section className="mt-10" aria-live="polite">
          <div className="mb-6">
            <p className="text-xs text-primary">{result.source === "ai" ? "پیشنهاد هوش مصنوعی" : "پیشنهاد پشتیبان داخل سایت"}</p>
            <h2 className="mt-2 text-2xl">خدمات پیشنهادی برای شما</h2>
            <p className="mt-3 max-w-3xl text-sm leading-8 text-muted-foreground">{result.summary}</p>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            {result.recommendations.map((recommendation) => {
              const service = services.find((item) => item.slug === recommendation.slug);
              if (!service) return null;
              return (
                <Card key={recommendation.slug} className="flex flex-col">
                  <ServiceIcon service={service} className="size-8 text-primary" />
                  <h3 className="mt-5 text-lg leading-8">{service.title}</h3>
                  <p className="mt-3 text-sm leading-8 text-muted-foreground">{recommendation.reason}</p>
                  <div className="my-5 border-y border-border py-4 text-sm leading-8">
                    <span className="block text-xs text-primary">قدم اول</span>
                    {recommendation.firstStep}
                  </div>
                  <Button asChild variant="outline" className="mt-auto">
                    <Link to="/services/$slug" params={{ slug: service.slug }}>
                      مشاهده این خدمت
                      <ArrowLeft />
                    </Link>
                  </Button>
                </Card>
              );
            })}
          </div>
          <p className="mt-5 text-xs leading-7 text-muted-foreground">{result.notice}</p>
          <Button asChild className="mt-6">
            <Link to="/book">رزرو نوبت برای گفتگو با مشاور</Link>
          </Button>
        </section>
      )}
    </PageShell>
  );
}
