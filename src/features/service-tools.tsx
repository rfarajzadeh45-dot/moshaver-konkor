import { useEffect, useState } from "react";
import { Link, ClientOnly } from "@tanstack/react-router";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from "recharts";
import { toJalaali, toGregorian, jalaaliMonthLength } from "jalaali-js";
import { z } from "zod";
import { Copy, Printer, Download, Check, Plus, Trash2 } from "lucide-react";
import { Card, PrivacyNote, Pill } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { NumberInput } from "@/components/number-input";
import { MessageComposer } from "@/components/message-composer";
import { useLocalState } from "@/lib/storage";
import { calendarText, copyText, downloadFile, jalali, toFa } from "@/lib/academic";
import { siteConfig } from "@/config/siteConfig";
import { type Service } from "@/data/services";
import { QuizEngine } from "@/features/compass";
import { talentQuiz } from "@/data/compass";
export const academicAreas = [
  { name: "برنامه‌ریزی", tip: "یک هدف کوچک برای فردا بنویسید." },
  { name: "تمرکز", tip: "در هر جلسه فقط یک کار روشن انتخاب کنید." },
  { name: "مرور و تثبیت", tip: "یک مرور کوتاه برای روز بعد بگذارید." },
  { name: "تحلیل آزمون", tip: "علت یک اشتباه را در دفتر غلط‌ها ثبت کنید." },
  { name: "مدیریت زمان", tip: "زمان مطالعه و استراحت را کنار هم بنویسید." },
  { name: "آرامش در امتحان", tip: "پیش از مطالعه چند نفس آرام بکشید." },
];
export const businessAreas = [
  { name: "شفافیت هدف", tip: "خواسته اصلی را در یک جمله روشن بنویسید." },
  { name: "مشتری و بازار", tip: "با یک مشتری درباره نیاز واقعی او گفتگو کنید." },
  { name: "محصول یا خدمت", tip: "فایده اصلی خدمت برای مشتری را مشخص کنید." },
  { name: "فروش و بازاریابی", tip: "یک مسیر ارتباط با مشتری را بازبینی کنید." },
  { name: "مالی", tip: "برای بررسی مالی از فرد متخصص کمک بگیرید." },
  { name: "تیم و مدیریت", tip: "مسئولیت یک کار مشترک را روشن کنید." },
  { name: "سیستم‌ها و فرآیندها", tip: "یک کار تکراری را مرحله‌به‌مرحله ثبت کنید." },
  { name: "تعادل کار و زندگی", tip: "زمانی مشخص برای استراحت و زندگی شخصی بگذارید." },
];
export function WheelAssessment({
  title,
  areas,
  service,
}: {
  title: string;
  areas: { name: string; tip: string }[];
  service: string;
}) {
  const fallback = Object.fromEntries(areas.map((a) => [a.name, 5]));
  const [scores, setScores, saved] = useLocalState<Record<string, number>>(
    `wheel:${service}`,
    fallback,
    (v) => z.record(z.string(), z.number().min(1).max(10)).safeParse(v).success,
  );
  const lowest = [...areas]
    .sort((a, b) => (scores[a.name] ?? 5) - (scores[b.name] ?? 5))
    .slice(0, 2);
  return (
    <Card>
      <h2 className="mb-6 text-xl">{title}</h2>
      <div className="grid gap-8 md:grid-cols-2">
        <div className="space-y-5">
          {areas.map((a, i) => (
            <div key={a.name}>
              <label htmlFor={`wheel-${service}-${i}`} className="flex justify-between">
                <span>{a.name}</span>
                <span className="text-primary">{toFa(scores[a.name] ?? 5)} از ۱۰</span>
              </label>
              <input
                id={`wheel-${service}-${i}`}
                type="range"
                min="1"
                max="10"
                value={scores[a.name] ?? 5}
                className="accent-primary"
                onChange={(e) => setScores((s) => ({ ...s, [a.name]: Number(e.target.value) }))}
              />
            </div>
          ))}
        </div>
        <div className="h-80" dir="ltr">
          <ClientOnly>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={areas.map((a) => ({ name: a.name, score: scores[a.name] ?? 5 }))}>
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis dataKey="name" tick={{ fill: "var(--foreground)", fontSize: 10 }} />
                <Radar
                  dataKey="score"
                  stroke="var(--primary)"
                  fill="var(--primary)"
                  fillOpacity={0.2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </ClientOnly>
        </div>
      </div>
      <div className="mt-7 space-y-3">
        {lowest.map((a) => (
          <p key={a.name} className="text-sm leading-8">
            <strong>{a.name}:</strong> {a.tip}
          </p>
        ))}
      </div>
      <p className="mt-5 text-xs leading-7 text-muted-foreground">
        این امتیازها برداشت شما از وضعیت فعلی‌اند؛ تشخیص، رتبه‌بندی یا قضاوت قطعی نیستند.
      </p>
      <div className="no-print mt-6 flex flex-wrap gap-3">
        <Button asChild>
          <Link to="/book" search={{ service }}>
            رزرو نوبت
          </Link>
        </Button>
        <Button variant="outline" onClick={() => window.print()}>
          <Printer />
          چاپ ارزیابی
        </Button>
      </div>
      <PrivacyNote />
      {!saved && <p role="status">ذخیره در این مرورگر ممکن نیست.</p>}
    </Card>
  );
}
function JalaliSelect({
  date,
  onChange,
}: {
  date: { jy: number; jm: number; jd: number };
  onChange: (d: { jy: number; jm: number; jd: number }) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {[
        { key: "jy", label: "سال", values: Array.from({ length: 5 }, (_, i) => 1405 + i) },
        { key: "jm", label: "ماه", values: Array.from({ length: 12 }, (_, i) => i + 1) },
        {
          key: "jd",
          label: "روز",
          values: Array.from({ length: jalaaliMonthLength(date.jy, date.jm) }, (_, i) => i + 1),
        },
      ].map((s) => (
        <div key={s.key}>
          <label htmlFor={`review-${s.key}`}>{s.label}</label>
          <select
            id={`review-${s.key}`}
            value={date[s.key as keyof typeof date]}
            onChange={(e) => {
              const next = { ...date, [s.key]: Number(e.target.value) };
              next.jd = Math.min(next.jd, jalaaliMonthLength(next.jy, next.jm));
              onChange(next);
            }}
          >
            {s.values.map((n) => (
              <option value={n} key={n}>
                {toFa(n)}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}
export function ReviewSchedule() {
  const [topic, setTopic] = useLocalState("review-topic", "", (v) => typeof v === "string");
  const [date, setDate] = useState({ jy: 1405, jm: 9, jd: 15 });
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    setDate(toJalaali(new Date()));
  }, []);
  const g = toGregorian(date.jy, date.jm, date.jd);
  const start = new Date(
    `${g.gy}-${String(g.gm).padStart(2, "0")}-${String(g.gd).padStart(2, "0")}T17:00:00+03:30`,
  );
  const dates = [1, 3, 7, 14, 30].map((n) => ({
    n,
    date: new Date(start.getTime() + n * 86400000),
  }));
  const message =
    `برنامه مرور: ${topic}\n` +
    dates.map((d) => `${toFa(d.n)} روز بعد: ${jalali(d.date)}`).join("\n");
  return (
    <Card>
      <h2 className="mb-6 text-xl">برنامه‌ی مرور هوشمند</h2>
      <label htmlFor="review-topic">موضوع مطالعه</label>
      <input
        id="review-topic"
        value={topic}
        maxLength={100}
        onChange={(e) => setTopic(e.target.value)}
        placeholder="مثلاً فصل اول زیست"
      />
      <div className="mt-5">
        <label>تاریخ مطالعه</label>
        <JalaliSelect date={date} onChange={setDate} />
      </div>
      <div className="my-6 space-y-3">
        {dates.map((d) => (
          <div
            key={d.n}
            className="flex justify-between rounded-2xl border border-border p-4 text-sm"
          >
            <span>{toFa(d.n)} روز بعد</span>
            <strong>{jalali(d.date)}</strong>
          </div>
        ))}
      </div>
      <p className="mb-5 text-xs leading-7 text-muted-foreground">
        این فاصله‌ها پیشنهاد شروع‌اند؛ با میزان یادآوری خودتان تنظیم کنید. یادآور تقویم ساعت ۱۷
        تهران است.
      </p>
      <div className="no-print flex flex-wrap gap-3">
        <Button
          variant="outline"
          disabled={!topic.trim()}
          onClick={async () => setCopied(await copyText(message))}
        >
          {copied ? <Check /> : <Copy />}
          {copied ? "کپی شد" : "کپی برنامه"}
        </Button>
        <Button variant="outline" onClick={() => window.print()}>
          <Printer />
          چاپ
        </Button>
        <Button
          variant="outline"
          disabled={!topic.trim()}
          onClick={() => {
            const chunks = dates.map((d) =>
              calendarText(d.date.toISOString(), `مرور ${topic}`, 20).replace(
                "SUMMARY:درخواست نوبت مشاوره (نیازمند تأیید)",
                `SUMMARY:مرور ${topic.replace(/[\r\n,;]/g, " ")}`,
              ),
            );
            const first = chunks[0];
            if (!first) return;
            const merged =
              first.replace("END:VCALENDAR", "") +
              chunks
                .slice(1)
                .map((c) => c.slice(c.indexOf("BEGIN:VEVENT"), c.indexOf("END:VCALENDAR")))
                .join("") +
              "END:VCALENDAR";
            downloadFile("study-reviews.ics", merged, "text/calendar;charset=utf-8");
          }}
        >
          <Download />
          تقویم مرورها
        </Button>
      </div>
    </Card>
  );
}
const matrixSchema = z
  .object({
    criteria: z
      .array(
        z.object({
          name: z.string(),
          weight: z.number().int().min(1).max(5),
          scores: z.array(z.number().int().min(1).max(10)).min(2).max(4),
        }),
      )
      .min(3)
      .max(6),
    options: z.array(z.string()).min(2).max(4),
  })
  .refine((d) => d.criteria.every((c) => c.scores.length === d.options.length));
export function DecisionMatrix() {
  const [matrix, setMatrix] = useLocalState(
    "decision-matrix",
    {
      criteria: [
        { name: "علاقه", weight: 5, scores: [5, 5] },
        { name: "توانایی و تجربه", weight: 4, scores: [5, 5] },
        { name: "شرایط و امکانات", weight: 3, scores: [5, 5] },
      ],
      options: ["گزینه اول", "گزینه دوم"],
    },
    (v) => matrixSchema.safeParse(v).success,
  );
  const totalWeight = matrix.criteria.reduce((n, c) => n + c.weight, 0);
  const totals = matrix.options.map((name, i) => ({
    name,
    value: Math.round(
      (matrix.criteria.reduce((n, c) => n + (c.scores[i] ?? 1) * c.weight, 0) / totalWeight) * 10,
    ),
  }));
  const best = [...totals].sort((a, b) => b.value - a.value);
  return (
    <Card>
      <h2 className="mb-6 text-xl">ماتریس تصمیم‌گیری</h2>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-start text-sm">
          <thead>
            <tr>
              <th className="p-2 text-start">معیار</th>
              <th className="p-2 text-start">وزن</th>
              {matrix.options.map((o, i) => (
                <th className="p-2" key={i}>
                  <label className="sr-only" htmlFor={`option-${i}`}>
                    نام گزینه
                  </label>
                  <input
                    id={`option-${i}`}
                    value={o}
                    maxLength={40}
                    onChange={(e) =>
                      setMatrix((m) => ({
                        ...m,
                        options: m.options.map((x, j) => (j === i ? e.target.value : x)),
                      }))
                    }
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.criteria.map((c, i) => (
              <tr key={i}>
                <td className="p-2">
                  <label className="sr-only" htmlFor={`criterion-${i}`}>
                    معیار
                  </label>
                  <input
                    id={`criterion-${i}`}
                    value={c.name}
                    maxLength={60}
                    onChange={(e) =>
                      setMatrix((m) => ({
                        ...m,
                        criteria: m.criteria.map((x, j) =>
                          j === i ? { ...x, name: e.target.value } : x,
                        ),
                      }))
                    }
                  />
                </td>
                <td className="p-2">
                  <NumberInput
                    id={`criterion-weight-${i}`}
                    label="۱ تا ۵"
                    value={c.weight}
                    min={1}
                    max={5}
                    onChange={(n) =>
                      setMatrix((m) => ({
                        ...m,
                        criteria: m.criteria.map((x, j) =>
                          j === i ? { ...x, weight: Math.round(n) } : x,
                        ),
                      }))
                    }
                  />
                </td>
                {c.scores.map((n, j) => (
                  <td className="p-2" key={j}>
                    <NumberInput
                      id={`score-${i}-${j}`}
                      label="۱ تا ۱۰"
                      value={n}
                      min={1}
                      max={10}
                      onChange={(num) =>
                        setMatrix((m) => ({
                          ...m,
                          criteria: m.criteria.map((x, k) =>
                            k === i
                              ? {
                                  ...x,
                                  scores: x.scores.map((v, l) => (l === j ? Math.round(num) : v)),
                                }
                              : x,
                          ),
                        }))
                      }
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="no-print mt-5 flex flex-wrap gap-2">
        <Button
          variant="outline"
          disabled={matrix.criteria.length >= 6}
          onClick={() =>
            setMatrix((m) => ({
              ...m,
              criteria: [
                ...m.criteria,
                { name: "معیار تازه", weight: 3, scores: m.options.map(() => 5) },
              ],
            }))
          }
        >
          <Plus />
          معیار
        </Button>
        <Button
          variant="outline"
          disabled={matrix.criteria.length <= 3}
          onClick={() => setMatrix((m) => ({ ...m, criteria: m.criteria.slice(0, -1) }))}
        >
          <Trash2 />
          آخرین معیار
        </Button>
        <Button
          variant="outline"
          disabled={matrix.options.length >= 4}
          onClick={() =>
            setMatrix((m) => ({
              ...m,
              options: [...m.options, "گزینه تازه"],
              criteria: m.criteria.map((c) => ({ ...c, scores: [...c.scores, 5] })),
            }))
          }
        >
          <Plus />
          گزینه
        </Button>
        <Button
          variant="outline"
          disabled={matrix.options.length <= 2}
          onClick={() =>
            setMatrix((m) => ({
              ...m,
              options: m.options.slice(0, -1),
              criteria: m.criteria.map((c) => ({ ...c, scores: c.scores.slice(0, -1) })),
            }))
          }
        >
          <Trash2 />
          آخرین گزینه
        </Button>
      </div>
      <div className="mt-7 h-56" dir="ltr">
        <ClientOnly>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={totals}>
              <XAxis dataKey="name" tick={{ fill: "var(--foreground)", fontSize: 11 }} />
              <YAxis
                domain={[0, 100]}
                tickFormatter={(n) => toFa(n)}
                tick={{ fill: "var(--foreground)" }}
              />
              <Bar dataKey="value" fill="var(--primary)" />
            </BarChart>
          </ResponsiveContainer>
        </ClientOnly>
      </div>
      <p className="mt-4 text-sm leading-8">
        {best[0]?.value === best[1]?.value
          ? "امتیاز گزینه‌های نخست نزدیک یا برابر است؛ معیارها و اطلاعات بیشتری را بررسی کنید."
          : `با وزن‌های فعلی، «${best[0]?.name ?? ""}» امتیاز بیشتری دارد. این نتیجه صرفاً بازتاب معیارهای واردشده شماست.`}
      </p>
      <p className="mt-3 text-xs leading-7 text-muted-foreground">
        این ابزار از فکر کردن شما حمایت می‌کند و به جای شما تصمیم نمی‌گیرد.
      </p>
      <Button className="no-print mt-5" variant="outline" onClick={() => window.print()}>
        <Printer />
        چاپ مقایسه
      </Button>
    </Card>
  );
}
const parentSituations = [
  {
    title: "قبل از امتحان",
    try: [
      "می‌دانم امروز مهم است؛ چه کمکی از من برمی‌آید؟",
      "لازم نیست همه‌چیز کامل باشد؛ از یک قدم کوچک شروع کنید.",
      "برای استراحت و آماده کردن وسایل، کنار شما هستم.",
    ],
    avoid: ["اگر خوب ندهید همه زحمت‌ها هدر می‌رود.", "هیچ دلیلی برای نگرانی ندارید."],
    why: "دیدن احساس و پیشنهاد کمک، از فشار بیشتر جلوگیری می‌کند.",
  },
  {
    title: "بعد از نمره‌ی پایین",
    try: [
      "دیدن این نمره چه حسی به شما داد؟",
      "بیایید یک بخش قابل تغییر را پیدا کنیم.",
      "این نتیجه همه توانایی شما را نشان نمی‌دهد.",
    ],
    avoid: ["چرا مثل فلانی نیستید؟", "با این وضع هیچ آینده‌ای ندارید."],
    why: "تمرکز بر قدم بعدی، به جای قضاوت، گفتگو را باز نگه می‌دارد.",
  },
  {
    title: "بی‌انگیزگی",
    try: [
      "شروع کردن این روزها سخت‌تر شده؟",
      "کدام بخش کار برای شما سنگین‌تر است؟",
      "برای امروز، چه قدم کوچکی شدنی است؟",
    ],
    avoid: ["فقط تنبل شده‌اید.", "اگر بخواهید همه‌چیز حل می‌شود."],
    why: "کنجکاوی درباره دشواری، بهتر از برچسب زدن به فرد است.",
  },
  {
    title: "زمان گوشی",
    try: [
      "بیایید درباره زمان گوشی یک توافق روشن بنویسیم.",
      "چه زمان‌هایی برای استراحت و ارتباط لازم دارید؟",
      "من هم در زمان مشترک خانوادگی گوشی را کنار می‌گذارم.",
    ],
    avoid: ["گوشی همه زندگی شما را خراب کرده.", "از امروز بدون هیچ گفتگو گوشی ممنوع است."],
    why: "توافق قابل اجرا و الگوی رفتاری، از کشمکش روزانه می‌کاهد.",
  },
  {
    title: "دعوا سر درس",
    try: [
      "الان هر دو ناراحتیم؛ کمی مکث کنیم.",
      "می‌خواهم بفهمم چه چیزی شما را خسته کرده.",
      "وقتی آرام‌تر شدیم، فقط درباره یک مسئله گفتگو کنیم.",
    ],
    avoid: ["تا وقتی همه درس تمام نشود، حق استراحت ندارید.", "همیشه با شما همین مشکل را داریم."],
    why: "مکث و محدود کردن موضوع، امکان شنیدن یکدیگر را بیشتر می‌کند.",
  },
  {
    title: "مقایسه با دیگران",
    try: [
      "شرایط هر کس متفاوت است؛ مسیر شما مهم است.",
      "نسبت به هفته قبل، کدام قدم بهتر پیش رفت؟",
      "کدام هدف برای خود شما ارزش دارد؟",
    ],
    avoid: ["ببینید دوستتان چقدر جلو افتاده.", "باید دقیقاً مثل او نتیجه بگیرید."],
    why: "مقایسه با تجربه قبلی خود فرد، توجه را به تغییر قابل انجام برمی‌گرداند.",
  },
];
export function ParentPhraseFinder() {
  const [index, setIndex] = useState(0);
  const [week, setWeek] = useState(0);
  useEffect(() => setWeek(Math.floor((Date.now() + 210 * 60000) / 604800000)), []);
  const s = parentSituations[index] ?? parentSituations[0];
  if (!s) return null;
  return (
    <Card>
      <h2 className="mb-5 text-xl">جمله‌یاب والدین</h2>
      <div className="flex flex-wrap gap-2">
        {parentSituations.map((p, i) => (
          <Button
            key={p.title}
            variant={index === i ? "default" : "outline"}
            onClick={() => setIndex(i)}
          >
            {p.title}
          </Button>
        ))}
      </div>
      <h3 className="mb-3 mt-7 text-primary">جمله‌هایی برای امتحان کردن</h3>
      <ul className="space-y-3">
        {s.try.map((p) => (
          <li key={p} className="text-sm leading-8">
            «{p}»
          </li>
        ))}
      </ul>
      <h3 className="mb-3 mt-6">بهتر است نگوییم</h3>
      <ul className="space-y-2 text-muted-foreground">
        {s.avoid.map((p) => (
          <li key={p} className="text-sm leading-7">
            «{p}»
          </li>
        ))}
      </ul>
      <p className="mt-5 text-sm leading-8">{s.why}</p>
      <div className="mt-7 border-t border-border pt-5">
        <h3>تمرین این هفته</h3>
        <p className="mt-3 text-sm leading-8 text-muted-foreground">
          {siteConfig.parentExercises[week % siteConfig.parentExercises.length] ?? ""}
        </p>
      </div>
    </Card>
  );
}
export function CourseCatalogue() {
  const [track, setTrack] = useState("all");
  const [message, setMessage] = useState("");
  const [organization, setOrganization] = useState("");
  const [headcount, setHeadcount] = useState(1);
  const [goal, setGoal] = useState("");
  const [timing, setTiming] = useState("");
  const [mode, setMode] = useState("حضوری");
  return (
    <div className="space-y-6">
      <Card>
        <h2 className="mb-5 text-xl">موضوع‌ها و دوره‌ها</h2>
        <div className="mb-6 flex flex-wrap gap-2">
          {["all", "فردی", "سازمانی", "مدارس"].map((t) => (
            <Button
              key={t}
              variant={track === t ? "default" : "outline"}
              onClick={() => setTrack(t)}
            >
              {t === "all" ? "همه" : t}
            </Button>
          ))}
        </div>
        <div className="divide-y divide-border">
          {siteConfig.courses
            .filter((c) => track === "all" || c.track === track)
            .map((c) => (
              <div key={c.id} className="py-5">
                <Pill>{c.placeholder ? "موضوع نمونه؛ بدون زمان برگزاری" : c.status}</Pill>
                <h3 className="mt-3">{c.title}</h3>
                <p className="mt-3 text-xs leading-7 text-muted-foreground">
                  {c.track} · {c.format} · {c.audience}
                  {c.duration ? ` · ${c.duration}` : ""}
                  {c.start ? ` · ${jalali(c.start)}` : ""}
                </p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() =>
                    setMessage(
                      `سلام، برای ${c.placeholder ? "موضوع پیشنهادی" : "دوره"} «${c.title}» اعلام آمادگی می‌کنم. لطفاً در صورت امکان، جزئیات و زمان را اطلاع دهید.`,
                    )
                  }
                >
                  {c.placeholder ? "اعلام علاقه به موضوع" : "اعلام آمادگی"}
                </Button>
              </div>
            ))}
        </div>
        {!siteConfig.courses.some((c) => track === "all" || c.track === track) && (
          <p className="py-8 text-muted-foreground">موضوعی در این مسیر اعلام نشده است.</p>
        )}
      </Card>
      <Card>
        <h2 className="mb-6 text-xl">درخواست دوره‌ی اختصاصی</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="organization">نام سازمان یا گروه</label>
            <input
              id="organization"
              value={organization}
              maxLength={100}
              onChange={(e) => setOrganization(e.target.value)}
            />
          </div>
          <NumberInput
            id="headcount"
            label="تعداد افراد"
            value={headcount}
            min={1}
            max={10000}
            onChange={(n) => setHeadcount(Math.round(n))}
          />
          <div>
            <label htmlFor="course-goal">هدف دوره</label>
            <input
              id="course-goal"
              value={goal}
              maxLength={200}
              onChange={(e) => setGoal(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="course-timing">زمان ترجیحی</label>
            <input
              id="course-timing"
              value={timing}
              maxLength={100}
              onChange={(e) => setTiming(e.target.value)}
            />
          </div>
        </div>
        <div className="mt-5 flex gap-3">
          {["حضوری", "آنلاین"].map((m) => (
            <Button key={m} variant={m === mode ? "default" : "outline"} onClick={() => setMode(m)}>
              {m}
            </Button>
          ))}
        </div>
        <Button
          className="mt-6"
          disabled={!organization.trim() || !goal.trim()}
          onClick={() =>
            setMessage(
              `سلام، برای «${organization}» درخواست دوره اختصاصی دارم.\nتعداد افراد: ${toFa(headcount)}\nهدف: ${goal}\nزمان ترجیحی: ${timing || "با هماهنگی"}\nفرمت: ${mode}\nلطفاً امکان برگزاری و جزئیات را اطلاع دهید.`,
            )
          }
        >
          آماده کردن درخواست
        </Button>
      </Card>
      {message && (
        <Card>
          <h3 className="mb-5">درخواست آماده ارسال</h3>
          <MessageComposer message={message} />
          <Button variant="ghost" className="mt-4" onClick={() => setMessage("")}>
            بستن پیام
          </Button>
        </Card>
      )}
    </div>
  );
}
export function SmartGoal() {
  const [fields, setFields] = useLocalState(
    "smart-goal",
    { s: "", m: "", a: "", r: "", t: "" },
    (v) =>
      z
        .object({ s: z.string(), m: z.string(), a: z.string(), r: z.string(), t: z.string() })
        .safeParse(v).success,
  );
  const [copied, setCopied] = useState(false);
  const ready = Object.values(fields).every((s) => s.trim());
  const goal = `هدف من: ${fields.s}\nمعیار سنجش: ${fields.m}\nبا امکانات و اقدام‌های: ${fields.a}\nاین هدف برای من مهم است چون: ${fields.r}\nزمان هدف: ${fields.t}\n۳۰ روز: روشن کردن معیارها و اجرای نخستین قدم.\n۶۰ روز: بررسی پیشرفت و تنظیم اقدام‌ها.\n۹۰ روز: بازبینی نتیجه و تصمیم درباره مسیر بعدی.`;
  return (
    <Card>
      <h2 className="mb-6 text-xl">هدف‌ساز اسمارت</h2>
      <div className="space-y-5">
        {[
          { key: "s", label: "چه چیزی را می‌خواهید انجام دهید؟" },
          { key: "m", label: "پیشرفت را با چه نشانه‌ای می‌سنجید؟" },
          { key: "a", label: "چه اقدام و امکاناتی آن را شدنی می‌کند؟" },
          { key: "r", label: "چرا این هدف برای شما مهم است؟" },
          { key: "t", label: "تا چه زمانی؟" },
        ].map((f) => (
          <div key={f.key}>
            <label htmlFor={`smart-${f.key}`}>{f.label}</label>
            <input
              id={`smart-${f.key}`}
              value={fields[f.key as keyof typeof fields]}
              maxLength={200}
              onChange={(e) => setFields((s) => ({ ...s, [f.key]: e.target.value }))}
            />
          </div>
        ))}
      </div>
      {ready && <div className="mt-7 whitespace-pre-wrap text-sm leading-9">{goal}</div>}
      <div className="no-print mt-6 flex gap-3">
        <Button
          disabled={!ready}
          variant="outline"
          onClick={async () => setCopied(await copyText(goal))}
        >
          {copied ? <Check /> : <Copy />}
          {copied ? "کپی شد" : "کپی هدف"}
        </Button>
        <Button disabled={!ready} variant="outline" onClick={() => window.print()}>
          <Printer />
          چاپ
        </Button>
      </div>
      <p className="mt-5 text-xs leading-7 text-muted-foreground">
        قدم‌های سی، شصت و نودروزه پیشنهاد عمومی هستند؛ آن‌ها را با هدف واقعی خود تنظیم کنید. درآمد
        یا نتیجه تضمین نمی‌شود.
      </p>
    </Card>
  );
}
export function ServiceTool({ service }: { service: Service }) {
  const [quizStarted, setQuizStarted] = useState(false);
  switch (service.toolKey) {
    case "academic":
      return (
        <WheelAssessment
          title="ارزیابی سریع وضعیت من"
          areas={academicAreas}
          service={service.slug}
        />
      );
    case "review":
      return <ReviewSchedule />;
    case "decision":
      return <DecisionMatrix />;
    case "talent":
      return quizStarted ? (
        <QuizEngine quiz={talentQuiz} onExit={() => setQuizStarted(false)} />
      ) : (
        <Card>
          <h2 className="text-xl">کاوشگر استعداد</h2>
          <p className="my-5 text-sm leading-8 text-muted-foreground">
            ۱۸ پرسش درباره شش حوزه علاقه و تجربه؛ نتیجه فقط یک سرنخ برای گفتگوست، نه برچسب توانایی
            یا آزمون هوش.
          </p>
          <Button onClick={() => setQuizStarted(true)}>شروع / ادامه کاوش</Button>
        </Card>
      );
    case "phrases":
      return <ParentPhraseFinder />;
    case "courses":
      return <CourseCatalogue />;
    case "business":
      return (
        <div className="space-y-6">
          <WheelAssessment
            title="چرخ وضعیت کسب‌وکار من"
            areas={businessAreas}
            service={service.slug}
          />
          <SmartGoal />
        </div>
      );
    default:
      return null;
  }
}
