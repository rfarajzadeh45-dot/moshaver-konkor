import { useEffect, useState } from "react";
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
import { services, audienceLabels, type Audience, type Service } from "@/data/services";
import { Button } from "@/components/ui/button";
import { storage } from "@/lib/storage";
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
export function ServiceSelector() {
  const [audience, setAudience] = useState<Audience | "all">("all");
  const [last, setLast] = useState<Service | null>(null);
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
        <p className="mt-3 text-sm leading-7 text-muted-foreground">
          یک گزینه را انتخاب کنید تا صفحه‌ی همان موضوع باز شود
        </p>
      </div>
      <div className="mb-10 flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={audience === "all" ? "default" : "outline"}
          aria-pressed={audience === "all"}
          onClick={() => setAudience("all")}
        >
          همه
        </Button>
        {Object.entries(audienceLabels).map(([key, label]) => (
          <Button
            size="sm"
            key={key}
            variant={audience === key ? "default" : "outline"}
            aria-pressed={audience === key}
            onClick={() => setAudience(key as Audience)}
          >
            {label}
          </Button>
        ))}
      </div>
      <div className="service-grid">
        {services.map((s, i) => (
          <Link
            key={s.slug}
            to="/services/$slug"
            params={{ slug: s.slug }}
            aria-label={s.title}
            className={`service-card ${i === 0 ? "service-featured" : ""} ${audience !== "all" && !s.audiences.includes(audience) ? "service-dimmed" : ""}`}
          >
            <span className="service-icon">
              <ServiceIcon service={s} className="size-7" />
            </span>
            <div className="service-card-copy">
              <h3>{s.title}</h3>
              <p>{s.tagline}</p>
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
