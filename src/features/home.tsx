import { Link } from "@tanstack/react-router";
import { PageShell, FrameSection, DoodleBackground, IdCard } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/siteConfig";
import { ServiceSelector } from "@/components/service-selector";
export function HomePage() {
  return (
    <PageShell>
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
