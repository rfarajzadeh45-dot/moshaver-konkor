import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toJalaali, toGregorian, jalaaliMonthLength } from "jalaali-js";
import { z } from "zod";
import { Play, Pause, RotateCcw, Plus, Trash2, Printer } from "lucide-react";
import { PageShell, Card, PrivacyNote, Section, Pill } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { NumberInput } from "@/components/number-input";
import { useLocalState } from "@/lib/storage";
import { toFa, jalali } from "@/lib/academic";
export const timerDurations = {
  short: { focus: 25, rest: 5 },
  long: { focus: 50, rest: 10 },
} as const;
function todayKey() {
  return new Date(Date.now() + 210 * 60000).toISOString().slice(0, 10);
}
export function Pomodoro() {
  const [preset, setPreset] = useState<keyof typeof timerDurations>("short");
  const [mode, setMode] = useState<"focus" | "rest">("focus");
  const [left, setLeft] = useState(1500);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useLocalState<Record<string, number>>(
    "sessions",
    {},
    (v) => z.record(z.string(), z.number().int().min(0)).safeParse(v).success,
  );
  const deadline = useRef(0);
  const audio = useRef<AudioContext | null>(null);
  const [today, setToday] = useState("");
  useEffect(() => {
    setToday(todayKey());
    return () => {
      void audio.current?.close();
    };
  }, []);
  useEffect(() => {
    if (!running) return;
    deadline.current = Date.now() + left * 1000;
    const id = setInterval(
      () => setLeft(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000))),
      250,
    );
    return () => clearInterval(id);
  }, [running, mode, preset]);
  useEffect(() => {
    if (left > 0 || !running) return;
    if (mode === "focus") {
      const date = todayKey();
      setToday(date);
      setSessions((s) => ({ ...s, [date]: (s[date] ?? 0) + 1 }));
    }
    try {
      const ctx = audio.current;
      if (ctx) {
        const osc = ctx.createOscillator(),
          gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = 520;
        gain.gain.value = 0.035;
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      }
    } catch {
      /* sound optional */
    }
    const next = mode === "focus" ? "rest" : "focus";
    setMode(next);
    setLeft(timerDurations[preset][next] * 60);
  }, [left, running, mode, preset]);
  useEffect(() => {
    const old = document.title;
    if (running)
      document.title = `${toFa(Math.floor(left / 60)).padStart(2, "۰")}:${toFa(left % 60).padStart(2, "۰")} · ${mode === "focus" ? "تمرکز" : "استراحت"}`;
    return () => {
      document.title = old;
    };
  }, [running, left, mode]);
  const reset = (p = preset, m = mode) => {
    setRunning(false);
    setPreset(p);
    setMode(m);
    setLeft(timerDurations[p][m] * 60);
  };
  return (
    <Card className="text-center">
      <div className="mb-5 flex flex-wrap justify-center gap-2">
        <Button
          variant={preset === "short" ? "default" : "outline"}
          onClick={() => reset("short", "focus")}
        >
          ۲۵ / ۵
        </Button>
        <Button
          variant={preset === "long" ? "default" : "outline"}
          onClick={() => reset("long", "focus")}
        >
          ۵۰ / ۱۰
        </Button>
      </div>
      <div className="flex justify-center gap-2">
        <Button variant="ghost" onClick={() => reset(preset, "focus")}>
          تمرکز
        </Button>
        <Button variant="ghost" onClick={() => reset(preset, "rest")}>
          استراحت
        </Button>
      </div>
      <p className="mt-5 text-sm text-muted-foreground">
        {mode === "focus" ? "زمان تمرکز" : "زمان استراحت"}
      </p>
      <p className="my-6 text-6xl font-black tabular-nums text-primary" dir="ltr">
        {toFa(Math.floor(left / 60)).padStart(2, "۰")}:{toFa(left % 60).padStart(2, "۰")}
      </p>
      <div className="flex justify-center gap-3">
        <Button
          onClick={() => {
            if (!running) {
              try {
                audio.current ??= new AudioContext();
                void audio.current.resume();
              } catch {
                /* silent timer still works */
              }
            }
            setRunning((r) => !r);
          }}
        >
          {running ? <Pause /> : <Play />}
          {running ? "توقف" : "شروع"}
        </Button>
        <Button variant="outline" size="icon" aria-label="از نو" onClick={() => reset()}>
          <RotateCcw />
        </Button>
      </div>
      <p className="mt-6 text-xs text-muted-foreground">
        جلسه‌های تمرکز امروز: {toFa(sessions[today] ?? 0)}
      </p>
    </Card>
  );
}
const days = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
const blockSchema = z
  .array(
    z.object({
      id: z.string(),
      day: z.number().int().min(0).max(6),
      subject: z.string().max(80),
      start: z.string().regex(/^\d{2}:\d{2}$/),
      duration: z.number().min(10).max(240),
      color: z.enum(["primary", "secondary", "badge"]),
    }),
  )
  .max(100);
type Block = z.infer<typeof blockSchema>[number];
export function PlannerPage() {
  const [blocks, setBlocks, saved] = useLocalState<Block[]>(
    "planner",
    [],
    (v) => blockSchema.safeParse(v).success,
  );
  const [review, setReview] = useLocalState("weekly-review", "", (v) => typeof v === "string");
  const [day, setDay] = useState(0);
  const [subject, setSubject] = useState("");
  const [start, setStart] = useState("16:00");
  const [duration, setDuration] = useState(45);
  const [color, setColor] = useState<Block["color"]>("primary");
  const [error, setError] = useState("");
  const [date, setDate] = useLocalState("exam-date", "", (v) => typeof v === "string");
  const [jd, setJd] = useState({ jy: 1405, jm: 9, jd: 14 });
  const [today, setToday] = useState(0);
  useEffect(() => {
    const now = new Date();
    setToday(now.getTime());
    setJd(toJalaali(now));
  }, []);
  const setExam = (next: typeof jd) => {
    const safe = { ...next, jd: Math.min(next.jd, jalaaliMonthLength(next.jy, next.jm)) };
    setJd(safe);
    const g = toGregorian(safe.jy, safe.jm, safe.jd);
    setDate(
      `${g.gy}-${String(g.gm).padStart(2, "0")}-${String(g.gd).padStart(2, "0")}T00:00:00+03:30`,
    );
  };
  const add = () => {
    if (!subject.trim()) {
      setError("نام درس را بنویسید.");
      return;
    }
    const minutes = (s: string) => {
      const [h = 0, m = 0] = s.split(":").map(Number);
      return h * 60 + m;
    };
    const st = minutes(start);
    if (st + duration > 1440) {
      setError("پایان جلسه باید در همین روز باشد.");
      return;
    }
    if (
      blocks.some(
        (b) =>
          b.day === day && st < minutes(b.start) + b.duration && st + duration > minutes(b.start),
      )
    ) {
      setError("این زمان با یک جلسه دیگر تداخل دارد.");
      return;
    }
    setBlocks((bs) => [
      ...bs,
      { id: String(Date.now()), day, subject: subject.trim(), start, duration, color },
    ]);
    setSubject("");
    setError("");
  };
  const remaining = date && today ? Math.ceil((new Date(date).getTime() - today) / 86400000) : null;
  return (
    <PageShell
      title="برنامه‌ریز مطالعه"
      subtitle="برنامه‌ای که با زندگی شما هماهنگ باشد؛ جا برای استراحت هم بگذارید."
    >
      <div className="grid items-start gap-7 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <Card className="no-print">
            <h2 className="mb-6 text-xl">یک جلسه تازه</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="subject">درس یا فعالیت</label>
                <input
                  id="subject"
                  value={subject}
                  maxLength={80}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="مثلاً ریاضی — حل تمرین"
                />
              </div>
              <div>
                <label htmlFor="day">روز</label>
                <select id="day" value={day} onChange={(e) => setDay(Number(e.target.value))}>
                  {days.map((d, i) => (
                    <option key={d} value={i}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="start">ساعت شروع</label>
                <input
                  id="start"
                  type="time"
                  value={start}
                  onChange={(e) => setStart(e.target.value)}
                />
              </div>
              <NumberInput
                id="duration"
                label="مدت (دقیقه)"
                value={duration}
                onChange={setDuration}
                min={10}
                max={240}
              />
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              {(["primary", "secondary", "badge"] as const).map((c, i) => (
                <Button
                  key={c}
                  variant="outline"
                  size="icon"
                  aria-label={`رنگ ${toFa(i + 1)}`}
                  aria-pressed={color === c}
                  className={color === c ? "ring-2 ring-ring" : ""}
                  onClick={() => setColor(c)}
                >
                  <span
                    className={`size-5 rounded-full ${c === "primary" ? "bg-primary" : c === "secondary" ? "bg-secondary border border-border" : "bg-badge"}`}
                  />
                </Button>
              ))}
              <Button onClick={add}>
                <Plus />
                افزودن جلسه
              </Button>
            </div>
            {error && (
              <p role="alert" className="mt-4 text-sm text-primary">
                {error}
              </p>
            )}
          </Card>
          <Section
            title="هفته شما"
            action={
              <Button
                className="no-print"
                variant="outline"
                size="icon"
                aria-label="چاپ برنامه"
                onClick={() => window.print()}
              >
                <Printer />
              </Button>
            }
          >
            <div className="space-y-3">
              {days.map((d, i) => (
                <div key={d} className="rounded-2xl border border-border p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm">
                      {d}
                      {i === 6 && (
                        <span className="ms-2 text-xs font-normal text-muted-foreground">
                          استراحت و مرور هفته
                        </span>
                      )}
                    </h3>
                    <Button
                      className="no-print"
                      variant="ghost"
                      size="icon"
                      aria-label={`افزودن جلسه ${d}`}
                      onClick={() => {
                        setDay(i);
                        document.getElementById("subject")?.focus();
                      }}
                    >
                      <Plus />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {blocks
                      .filter((b) => b.day === i)
                      .sort((a, b) => a.start.localeCompare(b.start))
                      .map((b) => (
                        <div
                          key={b.id}
                          className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs ${b.color === "primary" ? "bg-primary text-primary-foreground" : b.color === "badge" ? "bg-badge text-badge-foreground" : "bg-secondary"}`}
                        >
                          <span>
                            {b.subject} · {toFa(b.start)} · {toFa(b.duration)} دقیقه
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="no-print h-7 min-h-7 w-7"
                            aria-label="حذف جلسه"
                            onClick={() => setBlocks((bs) => bs.filter((x) => x.id !== b.id))}
                          >
                            <Trash2 className="size-3" />
                          </Button>
                        </div>
                      ))}
                  </div>
                  {!blocks.some((b) => b.day === i) && (
                    <p className="text-xs text-muted-foreground">هنوز جلسه‌ای ندارید.</p>
                  )}
                </div>
              ))}
            </div>
          </Section>
          <Button asChild variant="link">
            <Link to="/plan">دیدن برنامه هفتگی نمونه</Link>
          </Button>
        </div>
        <div className="space-y-6 no-print">
          <Pomodoro />
          <Card>
            <h2 className="mb-5 text-lg">تا امتحان بعدی</h2>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: "jy", label: "سال", values: Array.from({ length: 5 }, (_, i) => 1405 + i) },
                { key: "jm", label: "ماه", values: Array.from({ length: 12 }, (_, i) => i + 1) },
                {
                  key: "jd",
                  label: "روز",
                  values: Array.from({ length: jalaaliMonthLength(jd.jy, jd.jm) }, (_, i) => i + 1),
                },
              ].map((s) => (
                <div key={s.key}>
                  <label htmlFor={s.key}>{s.label}</label>
                  <select
                    id={s.key}
                    value={jd[s.key as keyof typeof jd]}
                    onChange={(e) => setExam({ ...jd, [s.key]: Number(e.target.value) })}
                  >
                    {s.values.map((n) => (
                      <option key={n} value={n}>
                        {toFa(n)}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
            <Button variant="outline" className="mt-4" onClick={() => setExam(jd)}>
              ثبت تاریخ
            </Button>
            {date && (
              <p className="mt-5 text-sm leading-8 text-primary">
                {jalali(date)} ·{" "}
                {remaining !== null
                  ? remaining > 0
                    ? `${toFa(remaining)} روز مانده`
                    : remaining === 0
                      ? "امروز"
                      : "این تاریخ گذشته است"
                  : ""}
              </p>
            )}
          </Card>
          <Card>
            <h2 className="mb-4 text-lg">مرور هفته من</h2>
            <label htmlFor="review">چه چیزی خوب پیش رفت؟ هفته بعد چه چیزی را تغییر می‌دهید؟</label>
            <textarea
              id="review"
              rows={4}
              maxLength={2000}
              value={review}
              onChange={(e) => setReview(e.target.value)}
            />
          </Card>
        </div>
      </div>
      <PrivacyNote />
      {!saved && (
        <p role="status">برنامه در این مرورگر ذخیره نمی‌شود؛ پیش از خروج آن را چاپ کنید.</p>
      )}
    </PageShell>
  );
}
