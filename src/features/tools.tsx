import { useRef, useState } from "react";
import { ClientOnly } from "@tanstack/react-router";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { Plus, Trash2, Download, Upload } from "lucide-react";
import { z } from "zod";
import { PageShell, Card, PrivacyNote } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { NumberInput } from "@/components/number-input";
import { percent, toFa, jalali, downloadFile } from "@/lib/academic";
import { useLocalState } from "@/lib/storage";
const logSchema = z
  .array(
    z
      .object({
        id: z.string(),
        subject: z.string().max(100),
        date: z.string().datetime(),
        correct: z.number().int().min(0),
        wrong: z.number().int().min(0),
        total: z.number().int().positive(),
        cause: z.enum(["دقت", "دانش", "زمان", "مفهوم نشدن"]),
      })
      .refine((r) => r.correct + r.wrong <= r.total),
  )
  .max(500);
type ExamLog = z.infer<typeof logSchema>;
export function ToolsPage() {
  const [tab, setTab] = useState("gpa");
  const [courses, setCourses] = useState([
    { name: "درس اول", grade: 18, weight: 2 },
    { name: "درس دوم", grade: 16, weight: 2 },
  ]);
  const [target, setTarget] = useState(18);
  const [remaining, setRemaining] = useState(4);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [total, setTotal] = useState(20);
  const [subject, setSubject] = useState("");
  const [cause, setCause] = useState<"دقت" | "دانش" | "زمان" | "مفهوم نشدن">("دقت");
  const [error, setError] = useState("");
  const [logs, setLogs, saved] = useLocalState<ExamLog>(
    "exam-logs",
    [],
    (v) => logSchema.safeParse(v).success,
  );
  const [filter, setFilter] = useState("all");
  const file = useRef<HTMLInputElement>(null);
  const weights = courses.reduce((a, c) => a + c.weight, 0),
    sum = courses.reduce((a, c) => a + c.grade * c.weight, 0);
  const gpa = weights > 0 ? sum / weights : 0;
  const needed = remaining > 0 ? (target * (weights + remaining) - sum) / remaining : 0;
  const valid =
    total > 0 &&
    Number.isInteger(total) &&
    Number.isInteger(correct) &&
    Number.isInteger(wrong) &&
    correct + wrong <= total;
  const result = percent(correct, wrong, total);
  const shown = logs.filter((l) => filter === "all" || l.subject === filter);
  const add = () => {
    if (!subject.trim()) {
      setError("نام درس را بنویسید.");
      return;
    }
    if (!valid) {
      setError("تعداد پاسخ‌ها باید عدد صحیح و کمتر یا برابر کل سؤال‌ها باشد.");
      return;
    }
    setLogs((l) =>
      [
        ...l,
        {
          id: String(Date.now()),
          subject: subject.trim(),
          date: new Date().toISOString(),
          correct,
          wrong,
          total,
          cause,
        },
      ].slice(-500),
    );
    setError("");
  };
  return (
    <PageShell
      title="جعبه‌ابزار تحصیلی"
      subtitle="عددها را ببینید، اما مسیرتان را فقط با عددها نسنجید."
    >
      <div className="no-print mb-8 flex flex-wrap gap-3">
        {[
          { id: "gpa", title: "معدل" },
          { id: "percent", title: "درصد کنکور" },
          { id: "analyzer", title: "تحلیل آزمون" },
        ].map((t) => (
          <Button
            key={t.id}
            variant={tab === t.id ? "default" : "outline"}
            onClick={() => {
              setTab(t.id);
              setError("");
            }}
          >
            {t.title}
          </Button>
        ))}
      </div>
      {tab === "gpa" ? (
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Card>
            <h2 className="mb-6 text-xl">نمره‌ها و ضریب‌ها</h2>
            <div className="space-y-5">
              {courses.map((c, i) => (
                <div className="grid grid-cols-[1fr_80px_70px_44px] items-end gap-2" key={i}>
                  <div>
                    <label htmlFor={`course-${i}`}>درس</label>
                    <input
                      id={`course-${i}`}
                      value={c.name}
                      onChange={(e) =>
                        setCourses((cs) =>
                          cs.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)),
                        )
                      }
                    />
                  </div>
                  <NumberInput
                    id={`grade-${i}`}
                    label="نمره"
                    value={c.grade}
                    max={20}
                    onChange={(n) =>
                      setCourses((cs) => cs.map((x, j) => (j === i ? { ...x, grade: n } : x)))
                    }
                  />
                  <NumberInput
                    id={`weight-${i}`}
                    label="ضریب"
                    value={c.weight}
                    max={20}
                    onChange={(n) =>
                      setCourses((cs) => cs.map((x, j) => (j === i ? { ...x, weight: n } : x)))
                    }
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="حذف درس"
                    onClick={() => setCourses((cs) => cs.filter((_, j) => j !== i))}
                  >
                    <Trash2 />
                  </Button>
                </div>
              ))}
            </div>
            <Button
              className="mt-6"
              variant="outline"
              onClick={() => setCourses((cs) => [...cs, { name: "", grade: 0, weight: 1 }])}
            >
              <Plus />
              افزودن درس
            </Button>
          </Card>
          <Card>
            <p className="text-muted-foreground">معدل وزنی</p>
            <p className="my-5 text-5xl font-black text-primary">{toFa(gpa.toFixed(2))}</p>
            <div className="space-y-4">
              <NumberInput
                id="target"
                label="معدل هدف"
                value={target}
                max={20}
                onChange={setTarget}
              />
              <NumberInput
                id="remaining"
                label="مجموع ضریب درس‌های باقی‌مانده"
                value={remaining}
                max={100}
                onChange={setRemaining}
              />
            </div>
            <p className="mt-6 text-sm leading-8">
              {remaining === 0
                ? "برای محاسبه هدف، ضریب درس‌های باقی‌مانده را وارد کنید."
                : needed > 20
                  ? "با این نمره‌ها، رسیدن به هدف روی مقیاس بیست ممکن نیست؛ هدف را بازبینی کنید."
                  : needed <= 0
                    ? "با نمره‌های فعلی، هدف شما تأمین شده است."
                    : `میانگین وزنی مورد نیاز در درس‌های باقی‌مانده: ${toFa(needed.toFixed(2))}`}
            </p>
          </Card>
        </div>
      ) : (
        <>
          <Card>
            <h2 className="mb-6 text-xl">
              {tab === "analyzer" ? "ثبت یک آزمون تمرینی" : "درصد با نمره منفی"}
            </h2>
            {tab === "analyzer" && (
              <div className="mb-5">
                <label htmlFor="exam-subject">درس</label>
                <input
                  id="exam-subject"
                  value={subject}
                  maxLength={100}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="مثلاً ریاضی"
                />
              </div>
            )}
            <div className="grid gap-5 sm:grid-cols-3">
              <NumberInput id="total" label="کل سؤال‌ها" value={total} onChange={setTotal} />
              <NumberInput id="correct" label="پاسخ درست" value={correct} onChange={setCorrect} />
              <NumberInput id="wrong" label="پاسخ غلط" value={wrong} onChange={setWrong} />
            </div>
            {valid ? (
              <div className="mt-7 flex flex-wrap items-baseline gap-4">
                <span className="text-5xl font-black text-primary">{toFa(result.toFixed(2))}٪</span>
                <span className="text-sm text-muted-foreground">
                  بی‌پاسخ: {toFa(total - correct - wrong)}
                </span>
              </div>
            ) : (
              <p className="mt-5 text-sm text-primary">
                مجموع درست و غلط نباید از کل سؤال‌ها بیشتر باشد؛ تعدادها باید عدد صحیح باشند.
              </p>
            )}
            <p className="mt-5 text-xs leading-7 text-muted-foreground">
              هر سه پاسخ غلط، امتیاز یک پاسخ درست را کم می‌کند. سؤال بی‌پاسخ نمره منفی ندارد.
            </p>
            {tab === "analyzer" && (
              <>
                <label className="mt-6" htmlFor="cause">
                  مهم‌ترین علت اشتباه
                </label>
                <select
                  id="cause"
                  value={cause}
                  onChange={(e) => setCause(e.target.value as typeof cause)}
                >
                  {["دقت", "دانش", "زمان", "مفهوم نشدن"].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <Button className="mt-5" onClick={add}>
                  <Plus />
                  ثبت آزمون
                </Button>
              </>
            )}
            {error && (
              <p role="alert" className="mt-4 text-sm text-primary">
                {error}
              </p>
            )}
          </Card>
          {tab === "analyzer" && (
            <>
              <div className="my-7 flex flex-wrap items-center gap-3">
                <Button
                  variant="outline"
                  onClick={() =>
                    downloadFile("exam-backup.json", JSON.stringify(logs), "application/json")
                  }
                >
                  <Download />
                  پشتیبان
                </Button>
                <Button variant="outline" onClick={() => file.current?.click()}>
                  <Upload />
                  بازیابی
                </Button>
                <input
                  type="file"
                  className="hidden"
                  accept="application/json"
                  ref={file}
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    try {
                      if (f.size > 1000000) throw new Error();
                      const result = logSchema.parse(JSON.parse(await f.text()));
                      setLogs(result);
                      setError("");
                    } catch {
                      setError("فایل پشتیبان معتبر نیست؛ داده‌های فعلی تغییر نکرد.");
                    }
                    e.target.value = "";
                  }}
                />
                <div className="min-w-40">
                  <label className="sr-only" htmlFor="lesson-filter">
                    فیلتر درس
                  </label>
                  <select
                    id="lesson-filter"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    <option value="all">همه درس‌ها</option>
                    {[...new Set(logs.map((l) => l.subject))].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
              {shown.length ? (
                <>
                  <div className="grid gap-6 md:grid-cols-2">
                    <Card>
                      <h3 className="mb-5">روند درصدها</h3>
                      <div className="h-56" dir="ltr">
                        <ClientOnly>
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                              data={shown.map((l) => ({
                                date: jalali(l.date),
                                value: Number(percent(l.correct, l.wrong, l.total).toFixed(2)),
                              }))}
                            >
                              <CartesianGrid stroke="var(--border)" />
                              <XAxis
                                dataKey="date"
                                tick={{ fill: "var(--foreground)", fontSize: 10 }}
                              />
                              <YAxis
                                tickFormatter={(n) => toFa(n)}
                                tick={{ fill: "var(--foreground)" }}
                              />
                              <Tooltip
                                contentStyle={{
                                  background: "var(--card)",
                                  color: "var(--foreground)",
                                  borderColor: "var(--border)",
                                }}
                                formatter={(v) => [toFa(String(v)), "درصد"]}
                              />
                              <Line dataKey="value" stroke="var(--primary)" strokeWidth={2} />
                            </LineChart>
                          </ResponsiveContainer>
                        </ClientOnly>
                      </div>
                    </Card>
                    <Card>
                      <h3 className="mb-5">علت‌های اشتباه</h3>
                      <div className="h-56" dir="ltr">
                        <ClientOnly>
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={["دقت", "دانش", "زمان", "مفهوم نشدن"].map((c) => ({
                                cause: c,
                                count: shown.filter((l) => l.cause === c).length,
                              }))}
                            >
                              <XAxis
                                dataKey="cause"
                                tick={{ fill: "var(--foreground)", fontSize: 10 }}
                              />
                              <YAxis
                                allowDecimals={false}
                                tickFormatter={(n) => toFa(n)}
                                tick={{ fill: "var(--foreground)" }}
                              />
                              <Bar dataKey="count" fill="var(--primary)" />
                            </BarChart>
                          </ResponsiveContainer>
                        </ClientOnly>
                      </div>
                    </Card>
                  </div>
                  <div className="mt-6 divide-y divide-border">
                    {shown.map((l) => (
                      <div key={l.id} className="flex items-center justify-between gap-3 py-4">
                        <div>
                          <h3>{l.subject}</h3>
                          <p className="mt-2 text-xs text-muted-foreground">
                            {jalali(l.date)} · {l.cause} ·{" "}
                            {toFa(percent(l.correct, l.wrong, l.total).toFixed(2))}٪
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="حذف آزمون"
                          onClick={() => setLogs((a) => a.filter((x) => x.id !== l.id))}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="py-12 text-center text-muted-foreground">
                  هنوز آزمونی ثبت نشده است. اولین قدم، دیدن نقطه شروع شماست.
                </p>
              )}
            </>
          )}
          <PrivacyNote />
          {!saved && <p role="status">ذخیره‌سازی این مرورگر در دسترس نیست.</p>}
        </>
      )}
    </PageShell>
  );
}
