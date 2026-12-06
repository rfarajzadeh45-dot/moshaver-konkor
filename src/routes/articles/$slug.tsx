import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { toFa } from "@/lib/academic";
import { articles, site } from "@/data/site";

export const Route = createFileRoute("/articles/$slug")({
  loader: ({ params }) => {
    const article = articles.find((a) => a.slug === params.slug);
    if (!article) throw notFound();
    return article;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} | ${site.title}` },
          { name: "description", content: loaderData.summary },
          { property: "og:title", content: loaderData.title },
          { property: "og:description", content: loaderData.summary },
          { property: "og:type", content: "article" },
          { name: "twitter:card", content: "summary_large_image" },
        ]
      : [{ title: site.title }, { name: "robots", content: "noindex" }],
  }),
  errorComponent: () => <p className="p-12 text-center">مشکلی پیش آمد.</p>,
  notFoundComponent: () => (
    <div className="p-12 text-center">
      مقاله پیدا نشد.{" "}
      <Link to="/articles" className="text-primary underline">
        همه مقاله‌ها
      </Link>
    </div>
  ),
  component: ArticlePage,
});

function ArticlePage() {
  const a = Route.useLoaderData();
  return (
    <article className="mx-auto max-w-2xl px-4 py-12">
      <Link to="/articles" className="text-sm text-primary">
        → همه مقاله‌ها
      </Link>
      <p className="mt-6 text-xs font-bold text-primary">
        {a.category} · {toFa(a.readMinutes)} دقیقه
      </p>
      <h1 className="mt-2 text-3xl font-black leading-snug">{a.title}</h1>
      <div className="mt-8 space-y-5 text-lg leading-loose">
        {a.body.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </article>
  );
}
