import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { site } from "@/data/site";

export const Route = createFileRoute("/timer")({
  head: () => ({
    meta: [
      { title: `تایمر مطالعه | ${site.title}` },
      { name: "description", content: "تایمر پومودورو برای مطالعه متمرکز" },
      { property: "og:title", content: `تایمر مطالعه | ${site.title}` },
      { property: "og:description", content: "۲۵ دقیقه تمرکز، ۵ دقیقه استراحت" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Timer,
});

const modes = { focus: { label: "تمرکز", min: 25 }, rest: { label: "استراحت", min: 5 } } as const;
type Mode = keyof typeof modes;
const fa = (n: number) => n.toString().padStart(2, "0").replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d] ?? d);

function Timer() {
  const [mode, setMode] = useState<Mode>("focus");
  const [left, setLeft] = useState(modes.focus.min * 60);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (left > 0) return;
    const next: Mode = mode === "focus" ? "rest" : "focus";
    if (mode === "focus") setDone((d) => d + 1);
    setMode(next);
    setLeft(modes[next].min * 60);
  }, [left, mode]);

  const pick = (m: Mode) => { setMode(m); setLeft(modes[m].min * 60); setRunning(false); };

  return (
    <div className="mx-auto max-w-md px-4 py-12 text-center">
      <h1 className="text-3xl font-black">تایمر مطالعه</h1>
      <div className="mt-6 flex justify-center gap-2">
        {(Object.keys(modes) as Mode[]).map((m) => (
          <button key={m} onClick={() => pick(m)}
            className={`rounded-full px-5 py-1.5 text-sm font-bold ${mode === m ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
            {modes[m].label}
          </button>
        ))}
      </div>
      <p className="mt-10 text-7xl font-black tabular-nums text-primary" dir="ltr">
        {fa(Math.floor(left / 60))}:{fa(left % 60)}
      </p>
      <div className="mt-10 flex justify-center gap-3">
        <button onClick={() => setRunning((r) => !r)} className="rounded-full bg-primary px-8 py-3 font-bold text-primary-foreground">
          {running ? "توقف" : "شروع"}
        </button>
        <button onClick={() => pick(mode)} className="rounded-full border-2 border-primary px-6 py-3 font-bold text-primary">
          از نو
        </button>
      </div>
      <p className="mt-8 text-muted-foreground">جلسه‌های تمرکز امروز: {fa(done)}</p>
    </div>
  );
}
