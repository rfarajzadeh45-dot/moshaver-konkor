import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, ArrowLeft, Expand, Phone, Send } from "lucide-react";
import { type Service, services, audienceLabels } from "@/data/services";
import { siteConfig } from "@/config/siteConfig";
import {
  PageShell,
  FrameSection,
  DoodleBackground,
  Section,
  Card,
  Pill,
  HelpBlock,
  SiteImage,
} from "@/components/brand";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ServiceIcon } from "@/components/service-selector";
import { MessageComposer } from "@/components/message-composer";
import { ServiceTool } from "@/features/service-tools";
import { storage } from "@/lib/storage";
import { toFa, phoneDigits, whatsappPhone } from "@/lib/academic";
import { techniques } from "@/data/resources";
const extraTechniques = [
  {
    id: "mindmap",
    title: "نقشه ذهنی",
    tag: "ارتباط مفاهیم",
    steps: [
      "موضوع اصلی را در مرکز صفحه بنویسید.",
      "شاخه‌های اصلی را با واژه‌های کوتاه اضافه کنید.",
      "از حافظه ارتباط‌ها را توضیح دهید و سپس با منبع بررسی کنید.",
    ],
  },
  {
    id: "strategic",
    title: "تست‌زنی راهبردی",
    tag: "مدیریت آزمون",
    steps: [
      "سؤال‌ها را با توجه به زمان و دشواری مرور کنید.",
      "به سؤال‌های قابل حل پاسخ دهید و سؤال دشوار را علامت بزنید.",
      "پس از آزمون، علت پاسخ غلط و بی‌پاسخ را بررسی کنید.",
    ],
  },
];
export function ServicePage({ service }: { service: Service }) {
  const [mode, setMode] = useState(service.modes?.[0] ?? "");
  const [question, setQuestion] = useState("");
  useEffect(() => {
    storage.write("last-service", service.slug);
    setMode(service.modes?.[0] ?? "");
    setQuestion("");
  }, [service.slug]);
  const settings = siteConfig.services[service.slug];
  const details = {
    ...settings?.common,
    ...(mode === "آنلاین" ? settings?.online : settings?.inPerson),
  };
  const fields = [
    { key: "price", label: "هزینه" },
    { key: "duration", label: "مدت جلسه" },
    { key: "sessions", label: "جلسه‌ها" },
    { key: "address", label: "نشانی" },
    { key: "hours", label: "ساعت‌ها" },
    { key: "availability", label: "زمان هماهنگی" },
  ];
  const hasDetails = Object.values(details).some((v) => (Array.isArray(v) ? v.length > 0 : !!v));
  const booking = { service: service.slug, ...(mode ? { mode } : {}) };
  const serviceGallery = siteConfig.images.serviceGalleries[service.slug] ?? [];
  return (
    <>
      <div className="service-switcher no-print">
        <div className="mx-auto flex max-w-[1160px] gap-2 overflow-x-auto px-4 py-3">
          {services.map((s) => (
            <Button
              asChild
              size="sm"
              variant={s.slug === service.slug ? "default" : "outline"}
              key={s.slug}
            >
              <Link to="/services/$slug" params={{ slug: s.slug }}>
                {s.title}
              </Link>
            </Button>
          ))}
        </div>
      </div>
      <PageShell>
        <div className="no-print">
          <nav
            className="mb-6 flex items-center gap-2 text-xs text-muted-foreground"
            aria-label="مسیر صفحه"
          >
            <Link to="/" className="min-h-11 content-center hover:text-primary">
              خانه
            </Link>
            <span>‹</span>
            <span>{service.title}</span>
          </nav>
          <div className="relative isolate">
            <DoodleBackground />
            <FrameSection>
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <span className="tool-icon">
                  <ServiceIcon service={service} />
                </span>
                {service.audiences.map((a) => (
                  <Pill key={a}>{audienceLabels[a]}</Pill>
                ))}
              </div>
              <div className="service-hero-grid">
                <div className="min-w-0">
                  <h1 className="page-title">{service.title}</h1>
                  <p className="page-subtitle">{service.tagline}</p>
                </div>
                <SiteImage
                  src={siteConfig.images.services[service.slug]}
                  alt={service.title}
                  className="service-poster"
                />
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button asChild>
                  <Link to="/book" search={booking}>
                    رزرو نوبت برای این خدمت
                    <ArrowLeft />
                  </Link>
                </Button>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline">پرسش سریع</Button>
                  </DialogTrigger>
                  <DialogContent dir="rtl" className="max-h-[85vh] overflow-y-auto rounded-2xl">
                    <DialogTitle>پرسش درباره {service.title}</DialogTitle>
                    <DialogDescription>پیام فقط با انتخاب شما ارسال می‌شود.</DialogDescription>
                    <label htmlFor="quick-question">پرسش شما</label>
                    <textarea
                      id="quick-question"
                      value={question}
                      maxLength={500}
                      onChange={(e) => setQuestion(e.target.value)}
                      rows={3}
                    />
                    {question.trim() && (
                      <MessageComposer
                        message={`سلام، درباره خدمت «${service.title}»${mode ? ` (${mode})` : ""} پرسشی دارم:\n${question}`}
                      />
                    )}
                  </DialogContent>
                </Dialog>
              </div>
            </FrameSection>
          </div>
          <p className="max-w-3xl py-5 text-base leading-9 text-muted-foreground">
            {service.intro}
          </p>
          {service.detailsContent && (
            <>
              <div className="grid gap-4 pb-6 md:grid-cols-3">
                {service.detailsContent.highlights.map((item) => (
                  <Card key={item.title} className="flex flex-col gap-2">
                    <h3 className="text-base text-primary">{item.title}</h3>
                    <p className="text-sm leading-8 text-muted-foreground">{item.text}</p>
                  </Card>
                ))}
              </div>
              <Section title={service.detailsContent.whyTitle}>
                <div className="grid gap-3 md:grid-cols-2">
                  {service.detailsContent.whyItems.map((reason, i) => (
                    <div
                      key={reason}
                      className="flex items-start gap-3 rounded-2xl border border-border bg-secondary/40 p-4"
                    >
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-black text-primary-foreground">
                        {toFa(i + 1)}
                      </span>
                      <p className="text-sm leading-7">{reason}</p>
                    </div>
                  ))}
                </div>
                {service.detailsContent.whyFootnote && (
                  <p className="mt-4 text-xs font-medium text-primary">
                    {service.detailsContent.whyFootnote}
                  </p>
                )}
              </Section>
              <Section title={service.detailsContent.modelsTitle}>
                <div className="grid gap-4 lg:grid-cols-3">
                  {service.detailsContent.modelGroups.map((group) => (
                    <Card key={group.title} className="flex flex-col gap-4">
                      <h3 className="border-b border-border pb-3 text-base text-primary">
                        {group.title}
                      </h3>
                      <ul className="space-y-2.5">
                        {group.items.map((item) => (
                          <li key={item} className="flex items-start gap-2.5 text-sm leading-7">
                            <Check className="mt-1 size-4 shrink-0 text-primary" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </Card>
                  ))}
                </div>
              </Section>
              <Section title={service.detailsContent.planner.title}>
                <p className="max-w-3xl text-sm leading-8 text-muted-foreground">
                  {service.detailsContent.planner.intro}
                </p>
                <Card className="mt-5">
                  <h3 className="mb-3 text-sm text-primary">
                    {service.detailsContent.planner.dimensionsTitle}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {service.detailsContent.planner.dimensions.map((dim) => (
                      <Pill key={dim}>{dim}</Pill>
                    ))}
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">
                    {service.detailsContent.planner.dimensionsNote}
                  </p>
                </Card>
                <div className="mt-6">
                  <h3 className="mb-2 text-base">{service.detailsContent.planner.benefitsTitle}</h3>
                  <p className="mb-4 max-w-3xl text-sm leading-8 text-muted-foreground">
                    {service.detailsContent.planner.benefitsIntro}
                  </p>
                  <Accordion type="single" collapsible defaultValue="0">
                    {service.detailsContent.planner.benefits.map((b, i) => (
                      <AccordionItem key={b.title} value={String(i)}>
                        <AccordionTrigger className="text-start text-sm leading-7">
                          {toFa(i + 1)}. {b.title}
                        </AccordionTrigger>
                        <AccordionContent className="text-sm leading-8 text-muted-foreground">
                          {b.text}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
                <div className="mt-5 rounded-2xl border border-primary/30 bg-secondary/50 p-5">
                  <p className="mb-1 text-xs font-bold text-primary">کلام آخر</p>
                  <p className="text-sm leading-8">{service.detailsContent.planner.closing}</p>
                </div>
              </Section>
            </>
          )}
          {serviceGallery.length > 0 && (
            <Section title="پوسترها و راهنمای تصویری">
              <div className="gallery-grid">
                {serviceGallery.map((item) => (
                  <Dialog key={item.src}>
                    <DialogTrigger asChild>
                      <button type="button" className="gallery-item" aria-label={`بزرگ‌نمایی ${item.alt}`}>
                        <img
                          src={`${import.meta.env.BASE_URL}${item.src}`}
                          alt={item.alt}
                          loading="lazy"
                          decoding="async"
                        />
                        <span className="gallery-expand" aria-hidden="true"><Expand /></span>
                      </button>
                    </DialogTrigger>
                    <DialogContent dir="rtl" className="max-w-3xl rounded-3xl">
                      <DialogTitle>{item.alt}</DialogTitle>
                      <DialogDescription>تصویر کامل و بدون برش</DialogDescription>
                      <img
                        src={`${import.meta.env.BASE_URL}${item.src}`}
                        alt={item.alt}
                        className="max-h-[75vh] w-full rounded-2xl object-contain"
                      />
                    </DialogContent>
                  </Dialog>
                ))}
              </div>
            </Section>
          )}
          <Section title="این خدمت برای چه کسی است؟">
            <div className="grid gap-4 md:grid-cols-3">
              {service.forWho.map((w) => (
                <Card key={w}>
                  <p className="text-sm leading-8">{w}</p>
                </Card>
              ))}
            </div>
          </Section>
          <Section title="چه چیزی دریافت می‌کنید؟">
            <div className="grid gap-4 md:grid-cols-2">
              {service.outcomes.map((o) => (
                <div key={o} className="flex items-start gap-3 border-b border-border py-4">
                  <Check className="mt-1 size-5 shrink-0 text-primary" />
                  <p className="text-sm leading-8">{o}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-xs leading-7 text-muted-foreground">
              نتیجه‌ی مشخص تضمین نمی‌شود؛ پیشرفت به همراهی و تلاش شما بستگی دارد
            </p>
          </Section>
          <Section title="مراحل کار">
            <div className="max-w-3xl space-y-5 border-s border-border ps-7">
              {service.steps.map((step, i) => (
                <div key={step.title} className="relative">
                  <span className="absolute -start-[39px] flex size-6 items-center justify-center rounded-full bg-primary text-xs font-black text-primary-foreground">
                    {toFa(i + 1)}
                  </span>
                  <h3>{step.title}</h3>
                  <p className="mt-3 text-sm leading-8 text-muted-foreground">{step.text}</p>
                </div>
              ))}
            </div>
          </Section>
          <Section title="فرمت و جزئیات">
            {service.modes && (
              <div className="mb-6 flex gap-3">
                {service.modes.map((m) => (
                  <Button
                    key={m}
                    variant={mode === m ? "default" : "outline"}
                    aria-pressed={mode === m}
                    onClick={() => setMode(m)}
                  >
                    {m}
                  </Button>
                ))}
              </div>
            )}
            {hasDetails ? (
              <dl className="grid gap-4 sm:grid-cols-2">
                {fields.map((f) => {
                  const value = details[f.key as keyof typeof details];
                  return typeof value === "string" && value ? (
                    <div key={f.key} className="border-b border-border pb-4">
                      <dt className="mb-2 text-xs text-muted-foreground">{f.label}</dt>
                      <dd className="text-sm leading-8">{toFa(value)}</dd>
                    </div>
                  ) : null;
                })}
                {details.channels?.length ? (
                  <div>
                    <dt className="mb-2 text-xs text-muted-foreground">راه‌های جلسه آنلاین</dt>
                    <dd>{details.channels.join("، ")}</dd>
                  </div>
                ) : null}
              </dl>
            ) : (
              <p className="text-sm text-muted-foreground">در زمان رزرو هماهنگ می‌شود</p>
            )}
            {mode === "آنلاین" && (
              <div className="mt-5 text-sm leading-8">
                <h3 className="mb-2">پیش از جلسه آنلاین</h3>
                <p className="text-muted-foreground">
                  یک فضای آرام، اتصال مناسب و هدف کوتاه جلسه را آماده کنید. راه ارتباطی جلسه با
                  مشاور هماهنگ می‌شود.
                </p>
              </div>
            )}
          </Section>
          {service.slug === "academic-guidance" && (
            <div className="mb-8">
              <p className="mb-4 text-sm leading-8">
                قوانین و تاریخ‌های رسمی را از اطلاعیه‌های رسمی بررسی کنید
              </p>
              <div className="flex flex-wrap gap-3">
                <Button asChild variant="outline">
                  <a href={siteConfig.officialGuidance} target="_blank" rel="noreferrer">
                    درگاه رسمی هدایت تحصیلی
                  </a>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/compass">قطب‌نمای تحصیلی</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/majors">رشته‌ها و مسیرها</Link>
                </Button>
              </div>
            </div>
          )}
          {service.slug === "parents" && (
            <Section title="چه زمانی کمک بگیریم؟">
              <p className="mb-5 text-sm leading-8 text-muted-foreground">
                اگر غمگینی یا کناره‌گیری ماندگار، تغییر خواب یا خوردن، یا صحبت از آسیب به خود
                می‌بینید، برای گفتگو و دریافت کمک با مشاور تماس بگیرید. در صورت خطر فوری، همین حالا
                از خدمات کمک فوری استفاده کنید.
              </p>
              <HelpBlock />
            </Section>
          )}
          {service.slug === "business-coaching" && (
            <p className="mb-8 rounded-2xl border border-border p-5 text-sm leading-8">
              کوچینگ جایگزین مشاوره‌ی حقوقی، مالی یا درمان روان‌شناختی نیست. درآمد یا نتیجه مشخص
              تضمین نمی‌شود.
            </p>
          )}
          {service.slug === "study-methods" && (
            <Section title="روش‌های قابل تمرین">
              <Accordion type="single" collapsible>
                {[...techniques, ...extraTechniques].map((t) => (
                  <AccordionItem key={t.id} value={t.id}>
                    <AccordionTrigger className="text-start">
                      {t.title} — {t.tag}
                    </AccordionTrigger>
                    <AccordionContent>
                      <ol className="space-y-2">
                        {t.steps.map((step, i) => (
                          <li key={step} className="text-sm leading-8">
                            {toFa(i + 1)}. {step}
                          </li>
                        ))}
                      </ol>
                      <p className="mt-4 text-xs leading-7 text-muted-foreground">
                        اشتباه رایج:{" "}
                        {t.id === "recall"
                          ? "فقط دوباره خواندن، بدون تلاش برای یادآوری."
                          : t.id === "spacing"
                            ? "عقب انداختن همه مرورها تا شب امتحان."
                            : t.id === "interleaving"
                              ? "ترکیب تمرین‌ها پیش از یادگیری روش پایه."
                              : t.id === "mindmap"
                                ? "زیبا کردن نقشه بدون توضیح ارتباط مفاهیم."
                                : t.id === "pomodoro"
                                  ? "بستن جلسه‌ها به هم و حذف استراحت."
                                  : t.id === "errors"
                                    ? "ثبت راه‌حل بدون حل دوباره سؤال."
                                    : "اجرای ظاهری روش بدون بررسی فهم خودتان."}
                      </p>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Section>
          )}
        </div>
        <section className="service-tools py-8">
          <ServiceTool key={service.slug} service={service} />
        </section>
        <div className="no-print">
          <Section title="پرسش‌های شما">
            <Accordion type="single" collapsible>
              {service.faqs.map((f, i) => (
                <AccordionItem key={f.q} value={String(i)}>
                  <AccordionTrigger className="text-start text-sm leading-7">
                    {f.q}
                  </AccordionTrigger>
                  <AccordionContent className="leading-8 text-muted-foreground">
                    {f.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Section>
          <div className="flex flex-col gap-5 border-y border-border py-8 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl">برای قدم بعدی، کنار شما هستیم</h2>
            <Button asChild>
              <Link to="/book" search={booking}>
                رزرو نوبت
                <ArrowLeft />
              </Link>
            </Button>
          </div>
          <Section title="سایر خدمات">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {services
                .filter((s) => s.slug !== service.slug)
                .map((s) => (
                  <Link
                    key={s.slug}
                    to="/services/$slug"
                    params={{ slug: s.slug }}
                    className="flex items-center gap-3 rounded-2xl border border-border p-5 text-sm transition-colors hover:border-primary"
                  >
                    <ServiceIcon service={s} className="size-6 shrink-0 text-primary" />
                    <span>{s.title}</span>
                    <ArrowLeft className="ms-auto size-4 shrink-0" />
                  </Link>
                ))}
            </div>
          </Section>
        </div>
      </PageShell>
      <div className="service-mobile-cta no-print">
        <Button asChild>
          <Link to="/book" search={booking}>
            رزرو نوبت
          </Link>
        </Button>
        <Button asChild variant="outline" size="icon">
          <a href={`tel:${phoneDigits(siteConfig.phone)}`} aria-label="تماس">
            <Phone />
          </a>
        </Button>
        <Button asChild variant="outline" size="icon">
          <a
            href={`https://wa.me/${whatsappPhone(siteConfig.phone)}`}
            target="_blank"
            rel="noreferrer"
            aria-label="واتس‌اپ"
          >
            <Send />
          </a>
        </Button>
      </div>
    </>
  );
}
