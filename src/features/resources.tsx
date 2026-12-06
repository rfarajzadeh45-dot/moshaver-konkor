import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Printer, ArrowLeft, Check, X } from "lucide-react";
import { PageShell, Card, Section, Pill } from "@/components/brand";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { techniques, majorGroups, parentGuides } from "@/data/resources";
import { siteConfig } from "@/config/siteConfig";
import { toFa } from "@/lib/academic";
export function LibraryPage() {
  const [sheet, setSheet] = useState("");
  return (
    <PageShell
      title="کتابخانه مطالعه"
      subtitle="روش‌های ساده، تمرین‌های مداوم؛ یادگیری عمیق از همین‌جا شروع می‌شود."
    >
      {!sheet ? (
        <>
          <div className="grid gap-5 md:grid-cols-2">
            {techniques.map((t) => (
              <Card key={t.id}>
                <Pill>{t.tag}</Pill>
                <h2 className="mb-5 mt-4 text-xl">{t.title}</h2>
                <ol className="space-y-3">
                  {t.steps.map((s, i) => (
                    <li key={s} className="flex gap-3 text-sm leading-7">
                      <span className="text-primary">{toFa(i + 1)}.</span>
                      {s}
                    </li>
                  ))}
                </ol>
                {t.id === "pomodoro" && (
                  <Button asChild variant="link" className="mt-4">
                    <Link to="/timer">
                      شروع تایمر
                      <ArrowLeft />
                    </Link>
                  </Button>
                )}
              </Card>
            ))}
          </div>
          <Section title="برگه‌های قابل چاپ">
            <div className="flex flex-wrap gap-3">
              {["برنامه هفتگی", "برگه هدف", "دفتر غلط‌ها"].map((s) => (
                <Button variant="outline" key={s} onClick={() => setSheet(s)}>
                  <Printer />
                  {s}
                </Button>
              ))}
            </div>
          </Section>
          <Section title="منابع رسمی">
            <div className="space-y-3">
              {[
                ...siteConfig.officialLinks,
                ...siteConfig.resources.map((r) => ({ label: r.title, url: r.url })),
              ].map((r) => (
                <a
                  className="flex min-h-11 items-center gap-2 text-sm text-primary"
                  key={r.url}
                  href={r.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {r.label}
                  <ArrowLeft className="size-4" />
                </a>
              ))}
            </div>
          </Section>
        </>
      ) : (
        <>
          <div className="no-print mb-6 flex gap-3">
            <Button onClick={() => window.print()}>
              <Printer />
              چاپ برگه
            </Button>
            <Button variant="outline" onClick={() => setSheet("")}>
              بازگشت به کتابخانه
            </Button>
          </div>
          <h2 className="mb-6 text-2xl">{sheet}</h2>
          <p className="mb-6">نام: …………………………　 هفته / تاریخ: …………………………</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[500px] border-collapse text-start text-sm">
              <thead>
                <tr>
                  {(sheet === "برنامه هفتگی"
                    ? ["روز", "هدف اصلی", "مطالعه", "مرور", "استراحت"]
                    : sheet === "برگه هدف"
                      ? ["هدف", "قدم کوچک بعدی", "زمان", "نتیجه"]
                      : ["درس / سؤال", "علت اشتباه", "راه درست", "تاریخ مرور"]
                  ).map((h) => (
                    <th className="border border-border p-4 text-start" key={h}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 7 }, (_, i) => (
                  <tr key={i}>
                    {Array.from({ length: sheet === "برنامه هفتگی" ? 5 : 4 }, (_, j) => (
                      <td className="h-20 border border-border p-3" key={j}>
                        {sheet === "برنامه هفتگی" && j === 0
                          ? ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"][
                              i
                            ]
                          : ""}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </PageShell>
  );
}
export function ParentsPage() {
  return (
    <PageShell
      title="کنار فرزندتان، نه روبه‌روی او"
      subtitle="ویژه والدین؛ همراهی آرام و عملی در روزهای مدرسه و کنکور."
    >
      <Button asChild className="mb-8">
        <Link to="/book" search={{ topic: "نوبت اولیا" }}>
          رزرو نوبت اولیا
          <ArrowLeft />
        </Link>
      </Button>
      <div className="grid gap-5 md:grid-cols-2">
        {parentGuides.map((g) => (
          <Card key={g.title}>
            <h2 className="text-xl">{g.title}</h2>
            <p className="mt-4 text-sm leading-8 text-muted-foreground">{g.body}</p>
          </Card>
        ))}
      </div>
      <Section title="پرسش‌های والدین">
        <Accordion type="single" collapsible>
          {siteConfig.faq.map((f, i) => (
            <AccordionItem key={f.q} value={String(i)}>
              <AccordionTrigger className="text-start">{f.q}</AccordionTrigger>
              <AccordionContent className="leading-8 text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Section>
    </PageShell>
  );
}
export function MajorsPage() {
  const [type, setType] = useState("all");
  const [field, setField] = useState("all");
  const [compare, setCompare] = useState<string[]>([]);
  const types: Record<string, string> = {
    R: "عمل‌گرا",
    I: "پژوهشگر",
    A: "هنری",
    S: "اجتماعی",
    E: "پیش‌برنده",
  };
  const shown = majorGroups.filter(
    (g) => (type === "all" || g.type === type) && (field === "all" || g.field === field),
  );
  return (
    <PageShell
      title="مسیرها، رشته‌ها و آینده شغلی"
      subtitle="یک نگاه اولیه به مسیرهای ممکن؛ برای انتخاب نهایی، تجربه و گفتگو را کنار اطلاعات بگذارید."
    >
      <p className="mb-7 rounded-2xl border border-border p-5 text-sm leading-8 text-muted-foreground">
        اطلاعات کلی؛ برای جزئیات و ظرفیت‌ها به اطلاعیه‌های رسمی سازمان سنجش و مشاور مراجعه کنید.
      </p>
      <div className="mb-7 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="interest-filter">علاقه در قطب‌نما</label>
          <select id="interest-filter" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">همه علاقه‌ها</option>
            {Object.entries(types).map(([key, label]) => (
              <option value={key} key={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="field-filter">گروه تحصیلی</label>
          <select id="field-filter" value={field} onChange={(e) => setField(e.target.value)}>
            <option value="all">همه گروه‌ها</option>
            {[...new Set(majorGroups.map((g) => g.field))].map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((g) => (
          <Card key={g.id}>
            <Pill>{types[g.type]}</Pill>
            <h2 className="mt-4 text-lg">{g.title}</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">{g.suits}</p>
            <h3 className="mt-5 text-sm">رشته‌های نمونه</h3>
            <p className="mt-2 text-xs leading-7 text-muted-foreground">{g.majors}</p>
            <Button
              className="mt-6"
              variant={compare.includes(g.id) ? "default" : "outline"}
              disabled={!compare.includes(g.id) && compare.length >= 3}
              onClick={() =>
                setCompare((c) => (c.includes(g.id) ? c.filter((id) => id !== g.id) : [...c, g.id]))
              }
            >
              {compare.includes(g.id) ? <Check /> : <PlusIcon />}
              {compare.includes(g.id) ? "در مقایسه" : "مقایسه"}
            </Button>
          </Card>
        ))}
      </div>
      {!shown.length && (
        <p className="py-12 text-center text-muted-foreground">
          مسیر متناسب با این فیلتر ثبت نشده است.
        </p>
      )}
      {compare.length > 0 && (
        <Section title="مقایسه مسیرها">
          <div className="grid gap-4 md:grid-cols-3">
            {majorGroups
              .filter((g) => compare.includes(g.id))
              .map((g) => (
                <Card key={g.id}>
                  <div className="flex items-center justify-between">
                    <h3>{g.title}</h3>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="حذف از مقایسه"
                      onClick={() => setCompare((c) => c.filter((id) => id !== g.id))}
                    >
                      <X />
                    </Button>
                  </div>
                  <p className="mt-4 text-sm leading-8">{g.suits}</p>
                  <h4 className="mt-4 text-sm">فرصت‌های شغلی کلی</h4>
                  <p className="mt-2 text-sm leading-8 text-muted-foreground">{g.jobs}</p>
                </Card>
              ))}
          </div>
        </Section>
      )}
    </PageShell>
  );
}
function PlusIcon() {
  return <span aria-hidden="true">+</span>;
}
