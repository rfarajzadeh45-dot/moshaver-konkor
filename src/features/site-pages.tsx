import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, BookOpenCheck, Compass, Expand, HeartHandshake } from "lucide-react";
import { Card, ContactBar, FrameSection, PageShell, Section, SiteImage } from "@/components/brand";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ServiceIcon } from "@/components/service-selector";
import { siteConfig } from "@/config/siteConfig";
import { services } from "@/data/services";
import { CourseCatalogue } from "@/features/service-tools";

export function AboutPage() {
  return (
    <PageShell title="درباره ما" subtitle={siteConfig.about.subtitle}>
      <div className="about-hero">
        <FrameSection>
          <p className="mb-3 text-xs text-primary">{siteConfig.department}</p>
          <h2 className="text-2xl leading-relaxed">{siteConfig.counselor}</h2>
          {siteConfig.about.paragraphs.map((paragraph) => (
            <p key={paragraph} className="mt-5 max-w-2xl text-sm leading-9 text-muted-foreground">
              {paragraph}
            </p>
          ))}
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/book">رزرو نوبت</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/guide">راهنمای انتخاب خدمت</Link>
            </Button>
          </div>
        </FrameSection>
        <SiteImage
          src={siteConfig.counselorPhoto}
          alt={`پرتره ${siteConfig.counselor}`}
          className="about-portrait"
        />
      </div>

      <Section title="رویکرد ما در همراهی شما">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { icon: Compass, title: "شناخت مسیر", text: "شرایط فعلی، علاقه و هدف شما نقطه شروع تصمیم‌گیری است." },
            { icon: BookOpenCheck, title: "قدم‌های قابل اجرا", text: "به جای وعده‌های کلی، روی برنامه، تمرین و بازبینی قدم‌های کوچک تمرکز می‌کنیم." },
            { icon: HeartHandshake, title: "همراهی با احترام", text: "گفتگو بدون قضاوت و با توجه به نقش دانش‌آموز و خانواده پیش می‌رود." },
          ].map((item) => (
            <Card key={item.title}>
              <item.icon className="mb-5 size-7 text-primary" aria-hidden="true" />
              <h3>{item.title}</h3>
              <p className="mt-3 text-sm leading-8 text-muted-foreground">{item.text}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section title="خدمات آکادمی">
        <div className="grid gap-3 sm:grid-cols-2">
          {services.map((service) => (
            <Link
              key={service.slug}
              to="/services/$slug"
              params={{ slug: service.slug }}
              className="flex min-h-16 items-center gap-3 rounded-2xl border border-border p-4 text-sm transition-colors hover:border-primary"
            >
              <ServiceIcon service={service} className="size-6 shrink-0 text-primary" />
              <span>{service.title}</span>
              <ArrowLeft className="ms-auto size-4 shrink-0" />
            </Link>
          ))}
        </div>
      </Section>
      <Card><ContactBar /></Card>
    </PageShell>
  );
}

export function GalleryPage() {
  const [failed, setFailed] = useState<string[]>([]);
  const items = siteConfig.images.gallery.filter((item) => !failed.includes(item.src));
  return (
    <PageShell title="گالری تصویر" subtitle="پوسترها و تصاویر آکادمی؛ برای دیدن نسخه بزرگ، روی هر تصویر بزنید.">
      {items.length ? (
        <div className="gallery-grid">
          {items.map((item) => (
            <Dialog key={item.src}>
              <DialogTrigger asChild>
                <button type="button" className="gallery-item" aria-label={`بزرگ‌نمایی ${item.alt}`}>
                  <img
                    src={`${import.meta.env.BASE_URL}${item.src}`}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    onError={() => setFailed((current) => [...current, item.src])}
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
                  className="max-h-[70vh] w-full object-contain"
                />
              </DialogContent>
            </Dialog>
          ))}
        </div>
      ) : (
        <Card><p className="text-sm text-muted-foreground">هنوز تصویری برای نمایش اضافه نشده است.</p></Card>
      )}
    </PageShell>
  );
}

export function CoursesPage() {
  return (
    <PageShell
      title="دوره‌ها"
      subtitle="موضوع‌های رشد فردی، مدارس و سازمان‌ها؛ زمان برگزاری فقط پس از اعلام رسمی قطعی است."
    >
      <CourseCatalogue />
    </PageShell>
  );
}
