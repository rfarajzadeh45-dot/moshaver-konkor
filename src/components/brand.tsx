import { useState, type ReactNode } from "react";
import { Instagram, Phone, UserRound, HeartHandshake, ArrowLeft } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { siteConfig } from "@/config/siteConfig";
import { toFa, phoneDigits } from "@/lib/academic";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
// The brand monogram is a local file in public/brand/. It is painted with the
// surrounding text colour (currentColor) so it follows every theme automatically.
const MARK_URL = `url("${import.meta.env.BASE_URL}brand/mark.png")`;
export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("brand-mark", className)}
      style={{ WebkitMaskImage: MARK_URL, maskImage: MARK_URL }}
    />
  );
}
export function BrandLogo() {
  const [failed, setFailed] = useState(false);
  if (siteConfig.logo && !failed)
    return (
      <img
        src={`${import.meta.env.BASE_URL}${siteConfig.logo}`}
        alt="مجتبی حسینیان"
        className="h-10 max-w-32 object-contain"
        onError={() => setFailed(true)}
      />
    );
  return (
    <span className="inline-flex items-center gap-2">
      <BrandMark className="brand-mark-accent h-7 text-primary" />
      <span className="whitespace-nowrap text-[clamp(9px,2.8vw,13px)] font-black leading-tight">
        مجتبی حسینیان
        <span className="font-bold"> مشاوری به معنای واقعی</span>
        <span className="block text-[10px] font-medium text-muted-foreground"> mojtaba hosseiniyan</span>
      </span>
    </span>
  );
}
export function PageShell({ children, title, subtitle }: { children: ReactNode; title?: string | undefined; subtitle?: string | undefined }) {
  return (
    <div className="page-shell reveal">
      {title && (
        <div className="mb-10">
          <p className="mb-2 text-xs font-medium text-primary">آکادمی تحصیلی مجتبی حسینیان</p>
          <h1 className="page-title">{title}</h1>
          {subtitle && <p className="page-subtitle">{subtitle}</p>}
        </div>
      )}
      {children}
    </div>
  );
}
export function Section({ children, title, action }: { children: ReactNode; title?: string; action?: ReactNode }) {
  return (
    <section className="py-8">
      {title && (
        <div className="section-heading">
          <h2>{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={cn("brand-card", className)}>{children}</div>;
}
export function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-2 text-xs font-medium">
      {children}
    </span>
  );
}
export function DoodleBackground() {
  return <div className="doodle" aria-hidden="true" />;
}
export function FrameSection({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={cn("frame-section", className)}>
      {children}
      <div className="frame-seal">
        <span className="frame-seal-mark">
          <BrandMark className="h-4 shrink-0" />
          <span>{siteConfig.counselor}</span>
        </span>
        <span className="frame-seal-tag">مشاوری به معنای واقعی</span>
      </div>
      <span className="frame-label">{siteConfig.name}</span>
    </section>
  );
}
export function IdCard({
  photo,
  name,
  line1,
  line2,
  line3,
}: {
  photo?: string | undefined;
  name: string;
  line1: string;
  line2: string;
  line3: string;
}) {
  const [photoFailed, setPhotoFailed] = useState(false);
  return (
    <div className="id-card">
      <div className="id-avatar">
        {photo && !photoFailed ? (
          <img src={photo} alt={name} className="size-full object-cover" onError={() => setPhotoFailed(true)} />
        ) : (
          <UserRound className="size-14 text-muted-foreground" strokeWidth={1} />
        )}
      </div>
      <div className="rounded-full bg-primary px-3 py-3 font-black text-primary-foreground">{name}</div>
      {[line1, line2, line3].map((line, i) => (
        <div className="badge-pill" key={i}>
          {toFa(line)}
        </div>
      ))}
      <div className="id-tab">
        <span className="id-tab-mark">
          <BrandMark className="h-3.5 shrink-0" />
          <span>{siteConfig.counselor}</span>
        </span>
      </div>
    </div>
  );
}
export function ContactBar() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-sm">
      <a
        href={`https://instagram.com/${siteConfig.instagram}`}
        target="_blank"
        rel="noreferrer"
        className="flex items-center gap-2"
      >
        <Instagram className="size-4" />
        <span dir="ltr">{siteConfig.instagram}</span>
      </a>
      <a href={`tel:${phoneDigits(siteConfig.phone)}`} className="flex items-center gap-2">
        <Phone className="size-4" />
        <span dir="ltr">{siteConfig.phone}</span>
      </a>
    </div>
  );
}
export function HelpBlock() {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <HeartHandshake className="size-6 shrink-0 text-primary" />
        <div>
          <h3 className="text-sm">اگر همین حالا به کمک نیاز دارید</h3>
          <p className="mt-1 text-xs leading-6 text-muted-foreground">
            با مشاور مدرسه یا یک فرد مورد اعتماد صحبت کنید.
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {siteConfig.emergency.map((n) => (
          <Button asChild variant="outline" size="sm" key={n.phone}>
            <a href={`tel:${n.phone}`}>
              {toFa(n.phone)} · {n.name}
            </a>
          </Button>
        ))}
      </div>
    </div>
  );
}
export function PrivacyNote() {
  return (
    <p className="mt-5 text-xs leading-6 text-muted-foreground">
      اطلاعات فقط روی همین دستگاه می‌ماند؛ اشتراک‌گذاری تنها با انتخاب شماست.
    </p>
  );
}
export function MoreLink({
  to,
  children,
}: {
  to: "/articles" | "/stories" | "/library" | "/book";
  children: ReactNode;
}) {
  return (
    <Button asChild variant="ghost" size="sm">
      <Link to={to}>
        {children}
        <ArrowLeft />
      </Link>
    </Button>
  );
}
export function SiteImage({ src, alt, className = "" }: { src?: string | undefined; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return null;
  return (
    <img
      src={`${import.meta.env.BASE_URL}${src}`}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={cn("poster-img", className)}
      onError={() => setFailed(true)}
    />
  );
}
