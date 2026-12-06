import { useEffect, useState } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer } from "recharts";
import { z } from "zod";
import { Smile, Meh, Frown, Heart, Check } from "lucide-react";
import { PageShell, Card, HelpBlock, Section, PrivacyNote } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { useLocalState } from "@/lib/storage";
import { toFa, jalali } from "@/lib/academic";
const moodsSchema = z
  .array(
    z.object({
      date: z.string().datetime(),
      value: z.number().int().min(1).max(5),
      note: z.string().max(500),
    }),
  )
  .max(14);
type Mood = z.infer<typeof moodsSchema>[number];
const checks = [
  "وسایل مورد نیاز را آماده کرده‌ام.",
  "زمان و محل امتحان را بررسی کرده‌ام.",
  "برای خواب و صبحانه وقت گذاشته‌ام.",
  "یک مرور کوتاه کافی است؛ قرار نیست همه‌چیز را دوباره بخوانم.",
];
const grounding = [
  "۵ چیزی را که می‌بینید، نام ببرید.",
  "۴ چیزی را که لمس می‌کنید، احساس کنید.",
  "۳ صدایی را که می‌شنوید، پیدا کنید.",
  "۲ بویی را که حس می‌کنید، نام ببرید.",
  "۱ مزه را که حس می‌کنید، توصیف کنید.",
];
export function CalmPage() {
  const [pattern, setPattern] = useState("box");
  const [running, setRunning] = useState(false);
  const [tick, setTick] = useState(0);
  const [ground, setGround] = useState(0);
  const [checked, setChecked] = useLocalState<Record<string, boolean>>(
    "exam-checklist",
    {},
    (v) => z.record(z.string(), z.boolean()).safeParse(v).success,
  );
  const [moods, setMoods] = useLocalState<Mood[]>(
    "moods",
    [],
    (v) => moodsSchema.safeParse(v).success,
  );
  const [value, setValue] = useState(0);
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [running]);
  const cycle = pattern === "box" ? 16 : 19;
  const n = tick % cycle;
  const phase =
    pattern === "box"
      ? n < 4
        ? "دم آرام"
        : n < 8
          ? "مکث"
          : n < 12
            ? "بازدم آرام"
            : "مکث"
      : n < 4
        ? "دم آرام"
        : n < 11
          ? "مکث"
          : "بازدم آرام";
  const countdown = pattern === "box" ? 4 - (n % 4) : n < 4 ? 4 - n : n < 11 ? 11 - n : 19 - n;
  return (
    <PageShell
      title="فضای آرام"
      subtitle="همین حالا لازم نیست همه‌چیز حل شود. یک مکث کوتاه، یک قدم کوچک."
    >
      <HelpBlock />
      <div className="mt-8 grid items-start gap-6 md:grid-cols-2">
        <Card className="text-center">
          <h2 className="mb-5 text-xl">چند نفس آرام</h2>
          <div className="flex justify-center gap-2">
            <Button
              variant={pattern === "box" ? "default" : "outline"}
              onClick={() => {
                setPattern("box");
                setTick(0);
              }}
            >
              ۴–۴–۴–۴
            </Button>
            <Button
              variant={pattern === "478" ? "default" : "outline"}
              onClick={() => {
                setPattern("478");
                setTick(0);
              }}
            >
              ۴–۷–۸
            </Button>
          </div>
          <div
            className={`breath-circle ${running ? "breath-active" : ""} ${pattern === "478" ? "breath-478" : ""}`}
          >
            <div>
              <p className="text-lg font-bold">{running ? phase : "با ریتم راحت خودتان"}</p>
              {running && <p className="mt-3 text-3xl text-primary">{toFa(countdown)}</p>}
            </div>
          </div>
          <Button
            onClick={() => {
              setRunning((r) => !r);
              setTick(0);
            }}
          >
            {running ? "توقف" : "شروع"}
          </Button>
          <p className="mt-5 text-xs leading-7 text-muted-foreground">
            اگر مکث یا نگه داشتن نفس ناراحت‌کننده است، به تنفس معمولی برگردید. خودتان را مجبور
            نکنید.
          </p>
        </Card>
        <Card>
          <h2 className="mb-5 text-xl">بازگشت به همین لحظه</h2>
          <p className="text-sm text-muted-foreground">تمرین ۵–۴–۳–۲–۱</p>
          <p className="my-8 text-xl leading-10">{grounding[ground]}</p>
          <div className="flex gap-3">
            <Button
              variant="outline"
              disabled={ground === 0}
              onClick={() => setGround((g) => g - 1)}
            >
              قبلی
            </Button>
            <Button onClick={() => setGround((g) => (g + 1) % 5)}>
              {ground === 4 ? "از ابتدا" : "قدم بعدی"}
            </Button>
          </div>
          <h3 className="mb-4 mt-10 text-lg">پیش از امتحان</h3>
          <div className="space-y-4">
            {checks.map((c, i) => (
              <label key={c} className="flex items-start gap-3 text-sm leading-7">
                <input
                  type="checkbox"
                  className="mt-1 size-5 min-h-5 w-5 shrink-0 accent-primary"
                  checked={checked[String(i)] ?? false}
                  onChange={(e) => setChecked((s) => ({ ...s, [String(i)]: e.target.checked }))}
                />
                {c}
              </label>
            ))}
          </div>
        </Card>
      </div>
      <Section title="حال امروز من">
        <Card>
          <div className="flex flex-wrap gap-3">
            {[
              { n: 1, label: "خیلی سخت", icon: Frown },
              { n: 2, label: "سخت", icon: Frown },
              { n: 3, label: "معمولی", icon: Meh },
              { n: 4, label: "خوب", icon: Smile },
              { n: 5, label: "خیلی خوب", icon: Heart },
            ].map((m) => (
              <Button
                key={m.n}
                variant={value === m.n ? "default" : "outline"}
                onClick={() => {
                  setValue(m.n);
                  setSaved(false);
                }}
              >
                <m.icon />
                {m.label}
              </Button>
            ))}
          </div>
          <label className="mt-6" htmlFor="mood-note">
            یادداشت خصوصی (اختیاری)
          </label>
          <textarea
            id="mood-note"
            value={note}
            maxLength={500}
            rows={3}
            onChange={(e) => {
              setNote(e.target.value);
              setSaved(false);
            }}
          />
          <Button
            disabled={!value}
            className="mt-4"
            onClick={() => {
              const date = new Date().toISOString();
              const localDay = (s: string) =>
                new Date(new Date(s).getTime() + 210 * 60000).toISOString().slice(0, 10);
              setMoods((ms) =>
                [
                  ...ms.filter((m) => localDay(m.date) !== localDay(date)),
                  { date, value, note },
                ].slice(-14),
              );
              setSaved(true);
            }}
          >
            {saved ? <Check /> : null}
            {saved ? "ثبت شد" : "ثبت حال امروز"}
          </Button>
          {moods.length > 0 && (
            <div className="mt-8 h-44" dir="ltr">
              <ClientOnly>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={moods.map((m) => ({ date: jalali(m.date), value: m.value }))}>
                    <XAxis dataKey="date" tick={{ fill: "var(--foreground)", fontSize: 10 }} />
                    <YAxis
                      domain={[1, 5]}
                      ticks={[1, 2, 3, 4, 5]}
                      tickFormatter={(n) => toFa(n)}
                      tick={{ fill: "var(--foreground)" }}
                    />
                    <Line dataKey="value" stroke="var(--primary)" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </ClientOnly>
            </div>
          )}
          <PrivacyNote />
          <p className="mt-3 text-xs text-muted-foreground">
            این یادداشت و نمودار، ابزار تشخیص یا درمان نیست.
          </p>
        </Card>
      </Section>
    </PageShell>
  );
}
