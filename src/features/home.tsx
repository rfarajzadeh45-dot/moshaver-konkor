import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { PageShell, FrameSection, DoodleBackground, IdCard } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { ServiceSelector, ServiceIcon } from "@/components/service-selector";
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
              width={1600}
              height={401}
              className="site-banner-img"
            />
            <div className="site-banner-bar">
              <span className="site-banner-icon">
                <ServiceIcon service={bannerService} className="size-5" />
              </span>
              <div className="site-banner-copy">
                <h2>{bannerService.title}</h2>
                <p>{bannerService.tagline}</p>
              </div>
              {bannerService.modes && (
                <div className="site-banner-modes">
                  {bannerService.modes.map((m) => (
                    <span key={m}>{m}</span>
                  ))}
                </div>
              )}
              <span className="service-view">مشاهده</span>
              <ArrowLeft className="site-banner-arrow size-5" />
            </div>
          </Link>
        </section>
      )}

      <ServiceSelector exclude={showBanner ? bannerService?.slug : undefined} />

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
    </PageShell>
  );
}
