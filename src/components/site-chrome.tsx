import { Link } from "@tanstack/react-router";
import { site } from "@/data/site";

const nav = [
  { to: "/", label: "خانه" },
  { to: "/articles", label: "مقاله‌ها" },
  { to: "/plan", label: "برنامه درسی" },
  { to: "/timer", label: "تایمر مطالعه" },
] as const;

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-card/80">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <Link to="/" className="text-lg font-extrabold text-primary">
          {site.title}
        </Link>
        <nav className="flex gap-1">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className="rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground hover:bg-secondary data-[status=active]:bg-primary data-[status=active]:text-primary-foreground"
            >
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border py-8 text-center text-sm text-muted-foreground">
      {site.title}
    </footer>
  );
}
