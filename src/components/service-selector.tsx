import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  GraduationCap,
  BookOpenCheck,
  Compass,
  Sparkles,
  HeartHandshake,
  Sprout,
  Briefcase,
  ArrowLeft,
} from "lucide-react";
import { services, type Service } from "@/data/services";
import { Button } from "@/components/ui/button";
import { storage } from "@/lib/storage";
import { siteConfig } from "@/config/siteConfig";
export const serviceIcons = {
  GraduationCap,
  BookOpenCheck,
  Compass,
  Sparkles,
  HeartHandshake,
  Sprout,
  Briefcase,
};
export function ServiceIcon({ service, className = "" }: { service: Service; className?: string }) {
  const Icon = serviceIcons[service.icon as keyof typeof serviceIcons] ?? Compass;
  return <Icon className={className} strokeWidth={1.5} aria-hidden="true" />;
}
export function ServiceSelector({ exclude }: { exclude?: string | undefined }) {
  const shown = services.filter((s) => s.slug !== exclude);
  const [last, setLast] = useState<Service | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const cards = gridRef.current?.querySelectorAll(".service-card") ?? [];
    if (!("IntersectionObserver" in window)) {
      cards.forEach((c) => c.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => (e.isIntersecting || e.boundingClientRect.top < 0) && (e.target.classList.add("is-in"), io.unobserve(e.target))),
      { threshold: 0.12 },
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const slug = storage.read("last-service", "", (v) => typeof v === "string");
    setLast(services.find((s) => s.slug === slug) ?? null);
  }, []);
  return (
    <section id="service-selector" className="scroll-mt-28 py-8">
      <div className="mb-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-black">چه خدمتی مدنظر دارید؟</h2>
          {last && (
            <Button asChild variant="outline" size="sm">
              <Link to="/services/$slug" params={{ slug: last.slug }}>
                ادامه‌ی مسیر
                <ArrowLeft />
              </Link>
            </Button>
          )}
        </div>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">خدمات آکادمی</p>
      </div>
      <div className="service-grid" ref={gridRef}>
        {shown.map((s, i) => (
          <Link
            key={s.slug}
            to="/services/$slug"
            params={{ slug: s.slug }}
            aria-label={s.title}
            className={`service-card ${siteConfig.images.services[s.slug] ? "service-has-img" : ""}`}
            style={{ transitionDelay: `${i * 60}ms` }}
          >
            <span className="service-icon">
              <ServiceIcon service={s} className="size-7" />
            </span>
            {siteConfig.images.services[s.slug] ? (
              <div className="service-media">
                <img
                  src={`${import.meta.env.BASE_URL}${siteConfig.images.services[s.slug]}`}
                  alt={s.title}
                  loading="lazy"
                  decoding="async"
                  className="service-card-img"
                />
              </div>
            ) : (
              <div className="service-card-copy">
                <h3>{s.title}</h3>
                <p>{s.tagline}</p>
                <ul className="service-card-points">
                  {s.outcomes.slice(0, 5).map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
                {s.modes && (
                  <div className="mt-3 flex gap-2">
                    {s.modes.map((m) => (
                      <span
                        key={m}
                        className="rounded-full border border-current px-3 py-1 text-[10px]"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
            <div className="service-card-foot">
              <span className="service-view">مشاهده</span>
              <ArrowLeft className="size-5" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
