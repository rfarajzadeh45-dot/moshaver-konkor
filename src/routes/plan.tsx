import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { site, weeklyPlan } from "@/data/site";

export const Route = createFileRoute("/plan")({
  head: () => ({
    meta: [
      { title: `برنامه درسی | ${site.title}` },
      { name: "description", content: "یک برنامه هفتگی نمونه برای مطالعه منظم" },
      { property: "og:title", content: `برنامه درسی | ${site.title}` },
      { property: "og:description", content: "برنامه هفتگی نمونه" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Plan,
});

const times = ["عصر ۱۶ تا ۱۷:۳۰", "عصر ۱۸ تا ۱۹:۳۰", "شب ۲۰ تا ۲۱"];

function Plan() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-black">برنامه درسی هفتگی نمونه</h1>
      <p className="mt-3 text-muted-foreground">
        این برنامه را می‌توانید چاپ کنید و بر اساس ساعت‌های خودتان تغییر دهید.
      </p>
      <Button
        onClick={() => window.print()}
        className="mt-6 rounded-full bg-primary px-5 py-2 text-sm font-bold text-primary-foreground print:hidden"
      >
        چاپ برنامه
      </Button>
      <div className="mt-8 overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full min-w-[640px] text-start text-sm">
          <thead className="bg-secondary">
            <tr>
              <th className="p-3">روز</th>
              {times.map((t) => (
                <th key={t} className="p-3">
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeklyPlan.map((d) => (
              <tr key={d.day} className="border-t border-border">
                <td className="p-3 font-bold text-primary">{d.day}</td>
                {d.slots.map((s, i) => (
                  <td key={i} className="p-3">
                    {s}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
