import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Compass,
  CalendarDays,
  BookOpen,
  ShieldCheck,
  Sparkles,
  Heart,
  ChartNoAxesCombined,
  Clock3,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  PageShell,
  Section,
  FrameSection,
  DoodleBackground,
  IdCard,
  Pill,
  MoreLink,
} from "@/components/brand";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/siteConfig";
import { articles } from "@/data/site";
import { jalali, officeStatus, toFa } from "@/lib/academic";
import { ServiceSelector } from "@/components/service-selector";
const tools = [
  {
    to: "/compass",
    title: "قطب‌نمای تحصیلی",
    text: "علاقه‌ها و عادت‌هایتان را بشناسید.",
    icon: Compass,
    tag: "از خودتان شروع کنید",
  },
  {
    to: "/planner",
    title: "برنامه‌ریز مطالعه",
    text: "یک هفته واقع‌بینانه، قدم‌به‌قدم.",
    icon: CalendarDays,
    tag: "با ریتم شما",
  },
  {
    to: "/calm",
    title: "فضای آرام",
    text: "مکثی کوتاه برای روزهای پرفشار.",
    icon: Heart,
    tag: "حال شما مهم است",
  },
  {
    to: "/tools",
    title: "جعبه‌ابزار تحصیلی",
    text: "معدل، درصد و مسیر آزمون‌ها.",
    icon: ChartNoAxesCombined,
    tag: "نگاه روشن‌تر",
  },
  {
    to: "/library",
    title: "کتابخانه مطالعه",
    text: "روش‌های عملی برای یادگیری عمیق.",
    icon: BookOpen,
    tag: "کمتر، اما بهتر",
  },
  {
    to: "/timer",
    title: "تایمر تمرکز",
    text: "یک کار مشخص، یک بازه کوتاه.",
    icon: Clock3,
    tag: "همین حالا شروع کنید",
  },
] as const;
export function HomePage() {
  const [status, setStatus] = useState("زمان نوبت با هماهنگی مشاور");
  const [tip, setTip] = useState(siteConfig.tips[0] ?? "");
  useEffect(() => {
    const now = new Date();
    setStatus(officeStatus(now));
    const local = new Date(now.getTime() + 210 * 60000);
    const day = Math.floor(
      (Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) -
        Date.UTC(local.getUTCFullYear(), 0, 0)) /
        86400000,
    );
    setTip(siteConfig.tips[day % siteConfig.tips.length] ?? "");
  }, []);
  return (
    <PageShell>
      <div className="hero relative">
        <DoodleBackground />
        <FrameSection>
          <div className="hero-inner">
            <div>
              <div className="mb-6 flex flex-wrap items-center gap-3">
                <Pill>
                  <span className="size-1.5 rounded-full bg-primary" />
                  {status}
                </Pill>
                <span className="text-xs text-muted-foreground">
                  همراه شما، از مدرسه تا دانشگاه
                </span>
              </div>
              <p className="mb-3 text-xs text-primary">{siteConfig.department}</p>
              <h1 className="hero-title">
                مسیرتان را با <span className="hero-highlight">مشاوره‌ی درست</span> بسازید
              </h1>
              <p className="mt-5 text-sm leading-8 text-muted-foreground">
                از مشاوره تحصیلی و انتخاب رشته تا فرزندپروری، توسعه‌ی فردی و کوچینگ کسب‌وکار
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button
                  size="lg"
                  onClick={() =>
                    document
                      .getElementById("service-selector")
                      ?.scrollIntoView({
                        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                          ? "instant"
                          : "smooth",
                      })
                  }
                >
                  انتخاب خدمت
                  <ArrowLeft />
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="/book">رزرو نوبت</Link>
                </Button>
              </div>
              <div className="mt-7 flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="size-4 text-primary" />
                بدون ثبت‌نام · اطلاعات فقط روی دستگاه شما
              </div>
            </div>
            <div className="hero-badge pb-10">
              <IdCard
                photo={
                  siteConfig.counselorPhoto
                    ? `${import.meta.env.BASE_URL}${siteConfig.counselorPhoto}`
                    : undefined
                }
                name={siteConfig.counselor}
                line1="مشاور تحصیلی"
                line2="همراه دانش‌آموزان و والدین"
                line3="از شناخت تا انتخاب"
              />
            </div>
          </div>
        </FrameSection>
      </div>
      {siteConfig.announcements.map((a) => (
        <p key={a} className="mt-5 rounded-2xl border border-border p-5 text-sm">
          {a}
        </p>
      ))}
      {siteConfig.statistics.length > 0 && (
        <div className="grid grid-cols-2 gap-4 border-y border-border py-8">
          {siteConfig.statistics.map((s) => (
            <div key={s.label}>
              <strong className="text-3xl text-primary">{toFa(s.value)}</strong>
              <p className="mt-2 text-sm">{s.label}</p>
            </div>
          ))}
        </div>
      )}
      <ServiceSelector />
      <Section title="هر قدم، یک ابزار همراه">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool, i) => (
            <Link
              key={tool.to}
              to={tool.to}
              className={`brand-card tool-card ${i === 0 ? "border-primary/50" : ""}`}
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="tool-icon">
                  <tool.icon
                    className={i === 0 ? "text-primary" : "text-foreground"}
                    strokeWidth={1.5}
                  />
                </span>
                <span className="text-[10px] text-muted-foreground">{tool.tag}</span>
              </div>
              <h3 className="text-lg">{tool.title}</h3>
              <p className="mb-5 mt-2 text-sm leading-7 text-muted-foreground">{tool.text}</p>
              <ArrowLeft className="ms-auto mt-auto size-5 text-primary" />
            </Link>
          ))}
        </div>
      </Section>
      <Section>
        <div className="flex flex-col gap-6 border-y border-border py-8 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3 sm:w-44">
            <Sparkles className="size-7 text-primary" />
            <h2 className="text-lg">یادآوری امروز</h2>
          </div>
          <p className="flex-1 text-lg font-medium leading-9">{tip}</p>
        </div>
      </Section>
      <Section
        title="روایت تلاش‌ها و انتخاب‌ها"
        action={<MoreLink to="/stories">همه روایت‌ها</MoreLink>}
      >
        <p className="mb-5 text-sm text-muted-foreground">
          روایت‌های واقعی پس از دریافت رضایت منتشر می‌شوند؛ کارت فعلی نمونه است.
        </p>
        <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
          <div className="story-scroll">
            {siteConfig.stories.slice(0, 3).map((s) => (
              <IdCard key={s.id} {...s} />
            ))}
          </div>
          <div className="flex flex-col justify-center py-10 lg:ps-12">
            <p className="text-sm text-primary">هر مسیر، داستان خودش را دارد</p>
            <h3 className="mt-3 text-2xl leading-10">
              موفقیت فقط یک عدد نیست؛
              <br />
              ساختن مسیر مناسب شماست.
            </h3>
            <p className="mt-4 max-w-md text-sm leading-8 text-muted-foreground">
              از علاقه‌ها، عادت‌ها و تجربه‌های خودتان شروع کنید. در این مسیر، قرار نیست شبیه کسی
              دیگر باشید.
            </p>
            <Button asChild variant="outline" className="mt-6 self-start">
              <Link to="/compass">
                مسیر من از کجا شروع می‌شود؟
                <ArrowLeft />
              </Link>
            </Button>
          </div>
        </div>
      </Section>
      <Section title="از دفتر مشاور" action={<MoreLink to="/articles">همه مقاله‌ها</MoreLink>}>
        <div className="grid gap-4 md:grid-cols-3">
          {articles.slice(0, 3).map((a, i) => (
            <Link
              key={a.slug}
              to="/articles/$slug"
              params={{ slug: a.slug }}
              className="brand-card transition-colors hover:border-primary"
            >
              <span className="text-3xl font-black text-primary/70">
                {toFa(i + 1).padStart(2, "۰")}
              </span>
              <p className="mt-5 text-xs text-muted-foreground">
                {a.category} · {toFa(a.readMinutes)} دقیقه
              </p>
              <h3 className="mt-3 text-lg leading-8">{a.title}</h3>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{a.summary}</p>
              <ArrowLeft className="mt-6 size-4 text-primary" />
            </Link>
          ))}
        </div>
      </Section>
      <Section title="رویدادهای پیش رو">
        {siteConfig.events.length ? (
          siteConfig.events.map((e) => (
            <div key={e.title} className="border-b border-border py-5">
              <h3>{e.title}</h3>
              <p className="mt-2 text-sm text-primary">{jalali(e.date)}</p>
              <p className="mt-2 text-sm text-muted-foreground">{e.description}</p>
            </div>
          ))
        ) : (
          <div className="flex items-center gap-4 border-b border-border pb-5">
            <CalendarDays className="size-8 text-muted-foreground" />
            <p className="text-sm leading-7 text-muted-foreground">
              رویداد تازه‌ای اعلام نشده است. برای هماهنگی جلسه، با مشاور در ارتباط باشید.
            </p>
          </div>
        )}
      </Section>
      <Section title="پرسش‌هایی که شاید شما هم دارید">
        <Accordion type="single" collapsible>
          {siteConfig.faq.map((f, i) => (
            <AccordionItem key={f.q} value={String(i)}>
              <AccordionTrigger className="text-start text-sm leading-7">{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-8">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Section>
    </PageShell>
  );
}
