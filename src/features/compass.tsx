import { useEffect, useRef, useState } from "react";
import { ClientOnly, Link } from "@tanstack/react-router";
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar } from "recharts";
import { ArrowRight, ArrowLeft, Check, Compass, Copy, Printer, RotateCcw } from "lucide-react";
import { z } from "zod";
import { quizzes, interests, type Quiz } from "@/data/compass";
import { useLocalState } from "@/lib/storage";
import { copyText, jalali, toFa } from "@/lib/academic";
import { siteConfig } from "@/config/siteConfig";
import { Button } from "@/components/ui/button";
import { PageShell, Card, Pill, PrivacyNote, HelpBlock } from "@/components/brand";
const progressSchema = z.object({
  answers: z.array(z.number().int().min(1).max(5)).max(24),
  index: z.number().int().min(0).max(24),
  grade: z.string(),
});
type Progress = z.infer<typeof progressSchema>;
export type SharePayload = {
  v: 1;
  grade: string;
  quiz: string;
  scores: Record<string, number>;
  date: string;
};
export function scoreQuiz(quiz: Quiz, answers: number[]) {
  return Object.fromEntries(
    Object.keys(quiz.dimensions).map((key) => {
      const nums = quiz.questions.flatMap((q, i) =>
        q.dimension === key && answers[i] !== undefined ? [answers[i] ?? 1] : [],
      );
      return [
        key,
        nums.length
          ? Math.round((nums.reduce((a, n) => a + n - 1, 0) / (nums.length * 4)) * 100)
          : 0,
      ];
    }),
  );
}
export function encodeShare(payload: SharePayload) {
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  return (
    "HM1-" +
    btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(""))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "")
  );
}
export function decodeShare(text: string): SharePayload | null {
  try {
    if (!text.startsWith("HM1-") || text.length > 4000) return null;
    const raw = text.slice(4).replace(/-/g, "+").replace(/_/g, "/");
    const json: unknown = JSON.parse(
      new TextDecoder().decode(Uint8Array.from(atob(raw), (c) => c.charCodeAt(0))),
    );
    const schema = z
      .object({
        v: z.literal(1),
        grade: z.string().max(20),
        quiz: z.string(),
        scores: z.record(z.string(), z.number().min(0).max(100)),
        date: z.string().datetime(),
      })
      .strict();
    const out = schema.parse(json);
    const quiz = quizzes.find((q) => q.id === out.quiz);
    if (
      !quiz ||
      Object.keys(out.scores).length !== Object.keys(quiz.dimensions).length ||
      Object.keys(out.scores).some((k) => !(k in quiz.dimensions))
    )
      return null;
    return out;
  } catch {
    return null;
  }
}
function ScoreRadar({ quiz, scores }: { quiz: Quiz; scores: Record<string, number> }) {
  return (
    <div className="h-72 w-full" dir="ltr">
      <ClientOnly fallback={<p className="text-center">نمودار نتیجه</p>}>
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart
            data={Object.entries(quiz.dimensions).map(([key, label]) => ({
              label,
              score: scores[key] ?? 0,
            }))}
          >
            <PolarGrid stroke="var(--border)" />
            <PolarAngleAxis dataKey="label" tick={{ fill: "var(--foreground)", fontSize: 12 }} />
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
  );
}
export function QuizEngine({ quiz, onExit }: { quiz: Quiz; onExit: () => void }) {
  const [state, setState, saved] = useLocalState<Progress>(
    `quiz:${quiz.id}`,
    { answers: [], index: 0, grade: "دوازدهم" },
    (v) => {
      const result = progressSchema.safeParse(v);
      return (
        result.success &&
        result.data.answers.length <= quiz.questions.length &&
        result.data.index <= result.data.answers.length
      );
    },
  );
  const [copied, setCopied] = useState(false);
  const [qr, setQr] = useState("");
  const touch = useRef<number | null>(null);
  const complete =
    state.answers.length === quiz.questions.length && state.index >= quiz.questions.length;
  const scores = scoreQuiz(quiz, state.answers);
  const [code, setCode] = useState("");
  useEffect(() => {
    if (!complete) {
      setCode("");
      return;
    }
    const encoded = encodeShare({
      v: 1,
      grade: state.grade,
      quiz: quiz.id,
      scores: scoreQuiz(quiz, state.answers),
      date: new Date().toISOString(),
    });
    setCode(encoded);
    let active = true;
    import("qrcode")
      .then((q) => q.toDataURL(encoded, { width: 180, margin: 2 }))
      .then((url) => {
        if (active) setQr(url);
      })
      .catch(() => {
        if (active) setQr("");
      });
    return () => {
      active = false;
    };
  }, [complete, quiz, state.answers, state.grade]);
  const answer = (n: number) =>
    setState((s) => {
      const answers = [...s.answers];
      answers[s.index] = n;
      return { ...s, answers, index: Math.min(s.index + 1, quiz.questions.length) };
    });
  const back = () => setState((s) => ({ ...s, index: Math.max(0, s.index - 1) }));
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      if (complete) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 5) answer(n);
      if (e.key === "ArrowRight") back();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [complete, state.index]);
  if (complete) {
    const top = Object.entries(scores)
      .sort((a, b) => b[1] - a[1])
      .slice(0, quiz.id === "talent" ? 2 : 3);
    const high = quiz.id === "stress" && Object.values(scores).some((v) => v >= 70);
    return (
      <div className="print-report space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl">کارت قطب‌نمای من</h2>
          <Pill>
            {quiz.title} · پایه {state.grade}
          </Pill>
        </div>
        <Card>
          <div className="grid gap-6 md:grid-cols-2">
            <ScoreRadar quiz={quiz} scores={scores} />
            <div className="space-y-4 self-center">
              {Object.entries(scores).map(([k, n]) => (
                <div key={k}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span>{quiz.dimensions[k]}</span>
                    <span className="text-primary">{toFa(n)} از ۱۰۰</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
                    <div className="h-full bg-primary" style={{ width: `${n}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
        <section>
          {quiz.id === "talent" && (
            <>
              <h3 className="mb-3 text-lg">دو حوزه برجسته در پاسخ‌های شما</h3>
              <p className="mb-4 text-sm leading-8 text-primary">
                {top.map(([k]) => quiz.dimensions[k]).join("، ")}
              </p>
              <p className="mb-5 text-xs leading-7 text-muted-foreground">
                این نتیجه برداشت فعلی شما از علاقه و تجربه است؛ آزمون هوش، تشخیص یا برچسب ثابت نیست.
              </p>
            </>
          )}
          <h3 className="mb-4 text-lg">سه قدم بعدی شما</h3>
          <ol className="space-y-3">
            {(quiz.id === "interest"
              ? top.map(
                  ([k]) =>
                    `${interests[k]?.step ?? "درباره علاقه خود با مشاور گفتگو کنید."} مسیرهای قابل بررسی: ${interests[k]?.fields ?? ""}`,
                )
              : quiz.id === "talent"
                ? [
                    `برای تجربه بیشتر در ${quiz.dimensions[top[0]?.[0] ?? ""] ?? "حوزه نخست"}، یک فعالیت کوچک انتخاب کنید.`,
                    `برای ${quiz.dimensions[top[1]?.[0] ?? ""] ?? "حوزه دوم"}، یک تجربه کوتاه گروهی یا عملی انجام دهید.`,
                    "تجربه‌ها و علاقه‌های خود را با مشاور مرور کنید.",
                  ]
                : quiz.id === "stress"
                  ? [
                      "چند دقیقه مکث کنید و تنفس آرام را امتحان کنید.",
                      "هدف امروز را به یک کار کوچک و قابل انجام تبدیل کنید.",
                      "با مشاور مدرسه یا فرد مورد اعتماد درباره نگرانی‌تان صحبت کنید.",
                    ]
                  : [
                      "برای فردا یک هدف روشن و زمان استراحت بنویسید.",
                      "کتاب را ببندید و پنج سؤال از خودتان بپرسید.",
                      "یک مرور کوتاه برای فردا و سه روز بعد تنظیم کنید.",
                    ]
            ).map((s, i) => (
              <li key={s} className="flex gap-3 text-sm leading-7">
                <span className="text-primary">{toFa(i + 1)}.</span>
                {s}
              </li>
            ))}
          </ol>
        </section>
        {high && (
          <>
            <p className="rounded-2xl border border-border p-4 leading-7">
              به نظر می‌رسد این روزها فشار بیشتری احساس می‌کنید. گفتگو با مشاور می‌تواند کمک‌کننده
              باشد. این نتیجه تشخیص پزشکی نیست.
            </p>
            <HelpBlock />
          </>
        )}
        <Card>
          <h3>کد همراه</h3>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">
            اگر مایل باشید، این کد را به مشاور نشان دهید. کد شامل نام شما نیست.
          </p>
          <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row">
            {qr && (
              <img src={qr} alt="رمزینه کد همراه" width={160} height={160} className="rounded-lg" />
            )}
            <div className="min-w-0 flex-1">
              <textarea
                readOnly
                aria-label="کد همراه"
                value={code}
                rows={3}
                dir="ltr"
                className="text-xs"
              />
              <Button
                variant="outline"
                className="mt-3"
                onClick={async () => setCopied(await copyText(code))}
              >
                <Copy />
                {copied ? "کپی شد" : "کپی کد همراه"}
              </Button>
            </div>
          </div>
        </Card>
        <div className="no-print flex flex-wrap gap-3">
          <Button onClick={() => window.print()}>
            <Printer />
            چاپ گزارش
          </Button>
          <Button
            variant="outline"
            onClick={() => setState({ answers: [], index: 0, grade: state.grade })}
          >
            <RotateCcw />
            شروع دوباره
          </Button>
          <Button variant="ghost" onClick={onExit}>
            همه پرسش‌نامه‌ها
          </Button>
        </div>
        <PrivacyNote />
      </div>
    );
  }
  const question = quiz.questions[state.index];
  if (!question) return null;
  return (
    <div
      className="mx-auto max-w-2xl"
      onTouchStart={(e) => {
        touch.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        const end = e.changedTouches[0]?.clientX;
        if (touch.current !== null && end !== undefined && end - touch.current > 65) back();
        touch.current = null;
      }}
    >
      <div className="mb-5 flex items-center justify-between">
        <Button variant="ghost" onClick={onExit}>
          <ArrowRight />
          پرسش‌نامه‌ها
        </Button>
        <span className="text-sm text-muted-foreground">
          پرسش {toFa(state.index + 1)} از {toFa(quiz.questions.length)}
        </span>
      </div>
      <progress
        aria-label="پیشرفت پرسش‌نامه"
        className="h-1.5 w-full accent-primary"
        max={quiz.questions.length}
        value={state.index}
      />
      <Card className="mt-6">
        <label htmlFor="quiz-grade">پایه تحصیلی شما</label>
        <select
          id="quiz-grade"
          value={state.grade}
          onChange={(e) => setState((s) => ({ ...s, grade: e.target.value }))}
        >
          {["نهم", "دهم", "یازدهم", "دوازدهم"].map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
        <h2 className="mb-8 mt-8 text-xl leading-9">{question.text}</h2>
        <div className="space-y-3">
          {quiz.labels.map((label, i) => (
            <Button
              key={label}
              variant={state.answers[state.index] === i + 1 ? "default" : "outline"}
              className="quiz-option"
              onClick={() => answer(i + 1)}
            >
              <span>{label}</span>
              <span>{state.answers[state.index] === i + 1 ? <Check /> : toFa(i + 1)}</span>
            </Button>
          ))}
        </div>
        <div className="mt-6 flex justify-between">
          <Button variant="ghost" disabled={state.index === 0} onClick={back}>
            <ArrowRight />
            قبلی
          </Button>
          {state.answers[state.index] !== undefined && (
            <Button variant="ghost" onClick={() => setState((s) => ({ ...s, index: s.index + 1 }))}>
              بعدی
              <ArrowLeft />
            </Button>
          )}
        </div>
      </Card>
      <PrivacyNote />
      {!saved && (
        <p role="status" className="text-sm text-primary">
          ذخیره‌سازی مرورگر در دسترس نیست؛ پاسخ‌ها با بستن صفحه از دست می‌روند.
        </p>
      )}
    </div>
  );
}
export function CompassPage() {
  const [selected, setSelected] = useState<Quiz | null>(null);
  return (
    <PageShell
      title="قطب‌نمای تحصیلی"
      subtitle="از شناخت خودتان شروع کنید. علاقه‌ها و عادت‌ها، سرنخ‌های مسیر شما هستند."
    >
      {selected ? (
        <QuizEngine key={selected.id} quiz={selected} onExit={() => setSelected(null)} />
      ) : (
        <>
          <div className="mb-8 flex flex-wrap gap-3">
            <Pill>
              <Compass className="size-4" />
              خودشناسی، نه برچسب‌گذاری
            </Pill>
            <Pill>پاسخ‌ها فقط روی دستگاه شما</Pill>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {quizzes.map((q, i) => (
              <Card key={q.id}>
                <span className="text-sm text-primary">{toFa(i + 1).padStart(2, "۰")}</span>
                <h2 className="mt-4 text-xl">{q.title}</h2>
                <p className="my-4 text-sm leading-7 text-muted-foreground">{q.description}</p>
                <Button onClick={() => setSelected(q)}>
                  شروع / ادامه
                  <ArrowLeft />
                </Button>
              </Card>
            ))}
          </div>
          <p className="mt-8 text-sm leading-7 text-muted-foreground">
            غیررسمی و برای خودشناسی است؛ جایگزین آزمون‌های رسمی و مشاور نیست.
          </p>
          <Button asChild variant="link">
            <a href={siteConfig.officialGuidance} target="_blank" rel="noreferrer">
              درگاه رسمی هدایت تحصیلی
            </a>
          </Button>
        </>
      )}
    </PageShell>
  );
}
export function CounselorPage() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<SharePayload | null>(null);
  const [error, setError] = useState("");
  const quiz = quizzes.find((q) => q.id === result?.quiz);
  return (
    <PageShell
      title="ویژه مشاور"
      subtitle="کد همراه دانش‌آموز را با رضایت او بررسی کنید. این صفحه چیزی ذخیره نمی‌کند."
    >
      <div className="max-w-3xl">
        <label htmlFor="decode">کد همراه</label>
        <textarea
          id="decode"
          dir="ltr"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          rows={4}
        />
        <Button
          className="my-4"
          onClick={() => {
            const decoded = decodeShare(code.trim());
            setResult(decoded);
            setError(decoded ? "" : "کد معتبر نیست؛ لطفاً کد کامل را وارد کنید.");
          }}
        >
          نمایش خلاصه
        </Button>
        {error && <p role="alert">{error}</p>}
        {result && quiz && (
          <Card>
            <h2>
              {quiz.title} · پایه {result.grade}
            </h2>
            <p className="mt-2 text-muted-foreground">{jalali(result.date)}</p>
            <ScoreRadar quiz={quiz} scores={result.scores} />
            <h3>پیشنهاد برای گفتگو</h3>
            <p className="mt-3 leading-8">
              درباره تجربه‌های واقعی دانش‌آموز، علاقه‌های او و یک هدف کوچک برای هفته آینده گفتگو
              کنید. نتیجه را قطعی یا تشخیصی در نظر نگیرید.
            </p>
            {quiz.id === "stress" && Object.values(result.scores).some((n) => n >= 70) && (
              <p className="mt-4 text-primary">
                برای گفتگو درباره فشار امتحان و منابع حمایت، زمان بیشتری در نظر بگیرید.
              </p>
            )}
          </Card>
        )}
      </div>
    </PageShell>
  );
}
