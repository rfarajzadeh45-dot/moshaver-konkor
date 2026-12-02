import { createFileRoute, Link } from "@tanstack/react-router";
import { articles, site } from "@/data/site";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: site.title },
      { name: "description", content: "مقاله‌ها و برنامه درسی برای دانش‌آموزان" },
      { property: "og:title", content: site.title },
      { property: "og:description", content: "نکات مطالعه و برنامه‌ریزی درسی" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="mx-auto max-w-5xl px-4">
      <section className="py-16 sm:py-24">
        <p className="mb-3 text-sm font-semibold text-primary">مشاور تحصیلی</p>
        <h1 className="text-4xl font-black leading-tight sm:text-6xl">
          درس خواندن را <span className="bg-highlight px-2">یاد بگیریم</span>،
          <br /> نه فقط درس را.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted-foreground">
          سلام! من {site.counselor}، مشاور تحصیلی هستم. اینجا نکته‌های مطالعه، مقاله‌های کوتاه و یک
          برنامه درسی نمونه برای شما گذاشته‌ام.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/articles" className="rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground">
            خواندن مقاله‌ها
          </Link>
          <Link to="/plan" className="rounded-full border-2 border-primary px-6 py-3 font-bold text-primary">
            برنامه درسی نمونه
          </Link>
        </div>
      </section>
      <section>
        <h2 className="mb-6 text-2xl font-extrabold">تازه‌ترین مقاله‌ها</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {articles.slice(0, 4).map((a) => (
            <Link
              key={a.slug}
              to="/articles/$slug"
              params={{ slug: a.slug }}
              className="rounded-xl border border-border bg-card p-6 transition hover:-translate-y-0.5 hover:border-primary"
            >
              <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">{a.category}</span>
              <h3 className="mt-4 text-lg font-bold">{a.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{a.summary}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
