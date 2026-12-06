import { createFileRoute, Link } from "@tanstack/react-router";
import { toFa } from "@/lib/academic";
import { articles, site } from "@/data/site";

export const Route = createFileRoute("/articles/")({
  head: () => ({
    meta: [
      { title: `مقاله‌ها | ${site.title}` },
      { name: "description", content: "مقاله‌های کوتاه درباره روش مطالعه، امتحانات و برنامه‌ریزی" },
      { property: "og:title", content: `مقاله‌ها | ${site.title}` },
      { property: "og:description", content: "مقاله‌های کوتاه برای دانش‌آموزان" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Articles,
});

function Articles() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-black">مقاله‌ها</h1>
      <ul className="mt-8 divide-y divide-border">
        {articles.map((a) => (
          <li key={a.slug} className="py-6">
            <Link to="/articles/$slug" params={{ slug: a.slug }} className="group block">
              <p className="text-xs font-bold text-primary">
                {a.category} · {toFa(a.readMinutes)} دقیقه
              </p>
              <h2 className="mt-1 text-xl font-bold group-hover:text-primary">{a.title}</h2>
              <p className="mt-1 text-muted-foreground">{a.summary}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
