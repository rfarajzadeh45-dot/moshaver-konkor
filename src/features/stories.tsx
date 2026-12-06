import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Sparkles } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { PageShell, IdCard, Pill } from "@/components/brand";
import { Button } from "@/components/ui/button";
export function StoriesPage() {
  const [year, setYear] = useState("all");
  const [field, setField] = useState("all");
  const [university, setUniversity] = useState("all");
  const visible = siteConfig.stories.filter(
    (s) =>
      (year === "all" || s.year === year) &&
      (field === "all" || s.field === field) &&
      (university === "all" || s.university === university),
  );
  return (
    <PageShell
      title="روایت مسیرهای تحصیلی"
      subtitle="پشت هر مسیر، تلاش‌ها، انتخاب‌ها و همراهی‌های بسیاری هست."
    >
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Pill>
          <Sparkles className="size-4" />
          قبولین کنکور
        </Pill>
        <Button asChild variant="outline">
          <Link to="/studio">
            استودیو استوری
            <ArrowLeft />
          </Link>
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            id: "year",
            label: "سال",
            value: year,
            set: setYear,
            options: [...new Set(siteConfig.stories.map((s) => s.year))],
          },
          {
            id: "field",
            label: "رشته",
            value: field,
            set: setField,
            options: [...new Set(siteConfig.stories.map((s) => s.field))],
          },
          {
            id: "university",
            label: "دانشگاه",
            value: university,
            set: setUniversity,
            options: [...new Set(siteConfig.stories.map((s) => s.university))],
          },
        ].map((filter) => (
          <div key={filter.id}>
            <label htmlFor={filter.id}>{filter.label}</label>
            <select
              id={filter.id}
              value={filter.value}
              onChange={(e) => filter.set(e.target.value)}
            >
              <option value="all">همه</option>
              {filter.options.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </div>
        ))}
      </div>
      <p className="mt-6 text-xs leading-6 text-muted-foreground">
        کارت‌های نمونه با عنوان «نام دانش‌آموز» صرفاً نمونه هستند و نتیجه واقعی نیستند. انتشار نام و
        عکس تنها با رضایت دانش‌آموز و والدین انجام می‌شود.
      </p>
      <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((s) => (
          <IdCard key={s.id} {...s} />
        ))}
      </div>
      {!visible.length && (
        <p className="py-16 text-center text-muted-foreground">
          روایتی با این فیلترها ثبت نشده است.
        </p>
      )}
    </PageShell>
  );
}
