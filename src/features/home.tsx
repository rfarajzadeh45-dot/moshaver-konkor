import { Link } from "@tanstack/react-router";
import { Expand } from "lucide-react";
import { PageShell, FrameSection, DoodleBackground, IdCard, Section } from "@/components/brand";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ServiceSelector } from "@/components/service-selector";
import { services } from "@/data/services";
import { siteConfig } from "@/config/siteConfig";

export function HomePage() {
  const banner = siteConfig.images.banner;
  const bannerService = services.find((s) => s.slug === siteConfig.bannerService) ?? null;
  const showBanner = Boolean(banner && bannerService);

  return (
    <PageShell>
      {showBanner && banner && bannerService && (
        <section className="site-banner-wrap">
          <Link
            to="/services/$slug"
            params={{ slug: bannerService.slug }}
            aria-label={bannerService.title}
            className="site-banner"
          >
            <img
              src={`${import.meta.env.BASE_URL}${banner}`}
              alt={bannerService.title}
              width={1920}
              height={818}
              className="site-banner-img"
            />
            <span className="service-view site-banner-view">مشاهده</span>
          </Link>
        </section>
      )}

      <ServiceSelector />

      <div
        className="hero hero-photo-bg relative mt-4"
        style={
          siteConfig.images.heroBackground
            ? {
                backgroundImage: `url(${import.meta.env.BASE_URL}${siteConfig.images.heroBackground})`,
              }
            : undefined
        }
      >
        <DoodleBackground />
        <FrameSection>
          <div className="hero-inner">
            <div>
              <p className="mb-3 text-xs text-primary">{siteConfig.department}</p>
              <h1 className="hero-title">
                مسیرتان را با <span className="hero-highlight">مشاوره‌ی درست</span> بسازید
              </h1>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link to="/book">رزرو نوبت</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/guide">کدام خدمت مناسب من است؟</Link>
                </Button>
              </div>
            </div>
            <div className="hero-badge pb-10">
              <IdCard
                photo={
                  siteConfig.counselorPhoto ? `${import.meta.env.BASE_URL}${siteConfig.counselorPhoto}` : undefined
                }
                name={siteConfig.counselor}
                line1="مشاور رتبه یک کنکور"
                line2="همراه دانش‌آموزان و والدین"
                line3="از شناخت تا انتخاب"
              />
            </div>
          </div>
        </FrameSection>
      </div>

      {siteConfig.images.topRankPhotos.length > 0 && (
        <Section title="رتبه یک کنکور">
          <div className="top-rank-grid">
            {siteConfig.images.topRankPhotos.map((item) => (
              <Dialog key={item.src}>
                <DialogTrigger asChild>
                  <button type="button" className="top-rank-item" aria-label={`بزرگ‌نمایی ${item.alt}`}>
                    <img
                      src={`${import.meta.env.BASE_URL}${item.src}`}
                      alt={item.alt}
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
    </PageShell>
  );
}
