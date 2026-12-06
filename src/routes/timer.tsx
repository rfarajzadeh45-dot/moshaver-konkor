import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/brand";
import { Pomodoro } from "@/features/planner";
import { pageHead } from "@/lib/academic";
export const Route = createFileRoute("/timer")({
  head: () => pageHead("تایمر مطالعه", "بازه‌های تمرکز و استراحت برای مطالعه"),
  component: TimerPage,
});
function TimerPage() {
  return (
    <PageShell title="تایمر مطالعه" subtitle="فقط یک کار، فقط همین بازه.">
      <div className="mx-auto max-w-lg">
        <Pomodoro />
      </div>
    </PageShell>
  );
}
