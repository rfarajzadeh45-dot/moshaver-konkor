import { useEffect, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Home,
  CalendarDays,
  Compass,
  MoreHorizontal,
  Moon,
  Sun,
  Search,
  ChevronDown,
  BookOpen,
  UserRound,
  LogOut,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/auth-context";
import { siteConfig } from "@/config/siteConfig";
import { services } from "@/data/services";
import { techniques } from "@/data/resources";
import { BrandLogo, FrameSection, ContactBar, HelpBlock } from "@/components/brand";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import { DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useLocalState } from "@/lib/storage";
export const pages = [
  { to: "/", title: "خانه" },
  { to: "/about", title: "درباره ما" },
  { to: "/gallery", title: "گالری تصویر" },
  { to: "/courses", title: "دوره‌ها" },
  { to: "/guide", title: "راهنمای انتخاب خدمت" },
  { to: "/book", title: "رزرو نوبت" },
  { to: "/compass", title: "قطب‌نمای تحصیلی" },
  { to: "/planner", title: "برنامه‌ریز" },
  { to: "/majors", title: "رشته‌ها و مسیرها" },
  { to: "/calm", title: "فضای آرام" },
  { to: "/parents", title: "راهنمای والدین" },
  { to: "/library", title: "کتابخانه مطالعه" },
  { to: "/articles", title: "مقاله‌ها" },
  { to: "/stories", title: "روایت‌ها" },
  { to: "/studio", title: "استودیو استوری" },
  { to: "/timer", title: "تایمر مطالعه" },
  { to: "/plan", title: "برنامه نمونه" },
  { to: "/privacy", title: "حریم خصوصی" },
  { to: "/help", title: "کمک فوری" },
] as const;
function AllPages({ close }: { close: () => void }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-3 text-xs text-muted-foreground">خدمات</h3>
        <div className="grid gap-2">
          {services.map((s) => (
            <Link
              key={s.slug}
              to="/services/$slug"
              params={{ slug: s.slug }}
              onClick={close}
              className="min-h-11 content-center rounded-full border border-border px-4 py-3 text-sm hover:border-primary"
            >
              {s.title}
            </Link>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {pages.map((p) => (
          <Link
            key={p.to}
            to={p.to}
            onClick={close}
            className="min-h-11 rounded-full border border-border px-4 py-3 text-xs hover:border-primary"
          >
            {p.title}
          </Link>
        ))}
      </div>
    </div>
  );
}
function AccountControls() {
  const { user, ready } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  if (!ready) return null;
  if (!user) {
    return <Button asChild variant="ghost" className="h-11 w-11 px-0 sm:w-auto sm:px-5" title="ورود"><Link to="/auth"><UserRound /><span className="hidden sm:inline">ورود</span></Link></Button>;
  }
  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }
  return (
    <div className="flex items-center gap-1">
      <Button asChild variant="ghost" title="حساب من"><Link to="/dashboard"><UserRound /><span className="hidden xl:inline">حساب من</span></Link></Button>
      <Button variant="ghost" size="icon" aria-label="خروج از حساب" title="خروج از حساب" onClick={() => void signOut()}><LogOut /></Button>
    </div>
  );
}

export function SiteHeader() {
  const [theme, setTheme] = useLocalState<"dark" | "paper">(
    "theme",
    "dark",
    (v) => v === "dark" || v === "paper",
  );
  const [search, setSearch] = useState(false);
  const [more, setMore] = useState(false);
  const [faq, setFaq] = useState<{ q: string; a: string } | null>(null);
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    document.documentElement.dataset["theme"] = theme;
  }, [theme]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch((s) => !s);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const go = (to: (typeof pages)[number]["to"]) => {
    setSearch(false);
    setFaq(null);
    void navigate({ to });
  };
  return (
    <>
      <header className="site-header sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex min-h-20 max-w-[1160px] items-center justify-between gap-4 px-4">
          <Link to="/" aria-label={siteConfig.name}>
            <BrandLogo />
          </Link>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="منوی اصلی">
            <Button asChild variant="ghost">
              <Link to="/">خانه</Link>
            </Button>
            <DropdownMenu dir="rtl">
              <DropdownMenuTrigger asChild>
                <Button variant="ghost">
                  خدمات
                  <ChevronDown />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="max-w-80 rounded-2xl p-2">
                {services.map((s) => (
                  <DropdownMenuItem asChild key={s.slug}>
                    <Link
                      to="/services/$slug"
                      params={{ slug: s.slug }}
                      className="min-h-11 text-sm"
                    >
                      {s.title}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button asChild variant="ghost">
              <Link to="/courses">دوره‌ها</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link to="/gallery">گالری تصویر</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link to="/about">درباره ما</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link to="/guide">راهنمای انتخاب</Link>
            </Button>
          </nav>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              aria-label={theme === "dark" ? "تم کاغذی" : "تم تیره"}
              title={theme === "dark" ? "تم کاغذی" : "تم تیره"}
              onClick={() => setTheme((t) => (t === "dark" ? "paper" : "dark"))}
            >
              {theme === "dark" ? <Sun /> : <Moon />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="hidden sm:inline-flex"
              aria-label="جستجو"
              title="جستجو"
              onClick={() => {
                setFaq(null);
                setSearch(true);
              }}
            >
              <Search />
            </Button>
            <AccountControls />
            <Button asChild className="ms-2 hidden sm:inline-flex">
              <Link to="/book">رزرو نوبت</Link>
            </Button>
          </div>
        </div>
      </header>
      <nav
        data-bottom-nav
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
        aria-label="دسترسی سریع"
      >
        {[
          { to: "/", label: "خانه", icon: Home },
          { to: "/book", label: "نوبت", icon: CalendarDays },
          { to: "/compass", label: "قطب‌نما", icon: Compass },
          { to: "/planner", label: "برنامه‌ریز", icon: BookOpen },
        ].map((p) => (
          <Link
            key={p.to}
            to={p.to as "/" | "/book" | "/compass" | "/planner"}
            className={`flex min-h-16 flex-col items-center justify-center gap-1 text-[10px] ${path === p.to ? "text-primary" : "text-muted-foreground"}`}
          >
            <p.icon className="size-5" />
            {p.label}
          </Link>
        ))}
        <Sheet open={more} onOpenChange={setMore}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              className="flex min-h-16 flex-col gap-1 rounded-none text-[10px]"
            >
              <MoreHorizontal className="size-5" />
              بیشتر
            </Button>
          </SheetTrigger>
          <SheetContent side="right" dir="rtl" className="w-[90%] max-w-md overflow-y-auto">
            <SheetTitle className="mb-3 mt-5">همراه شما در مسیر</SheetTitle>
            <SheetDescription className="mb-6">{siteConfig.name}</SheetDescription>
            <AllPages close={() => setMore(false)} />
          </SheetContent>
        </Sheet>
      </nav>
      <CommandDialog open={search} onOpenChange={setSearch}>
        <DialogTitle className="sr-only">جستجو در آکادمی</DialogTitle>
        <DialogDescription className="sr-only">
          صفحه‌ها، خدمات، روش‌ها و پرسش‌های رایج
        </DialogDescription>
        <CommandInput placeholder="دنبال چه چیزی هستید؟" dir="rtl" />
        <CommandList dir="rtl">
          <CommandEmpty>نتیجه‌ای پیدا نشد.</CommandEmpty>
          <CommandGroup heading="خدمات">
            {services.map((s) => (
              <CommandItem
                key={s.slug}
                value={`${s.title} ${s.tagline}`}
                onSelect={() => {
                  setSearch(false);
                  void navigate({ to: "/services/$slug", params: { slug: s.slug } });
                }}
              >
                {s.title}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="صفحه‌ها و ابزارها">
            {pages.map((p) => (
              <CommandItem key={p.to} value={p.title} onSelect={() => go(p.to)}>
                {p.title}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="روش‌های مطالعه">
            {techniques.map((t) => (
              <CommandItem key={t.id} value={`${t.title} ${t.tag}`} onSelect={() => go("/library")}>
                {t.title}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="پرسش‌های رایج">
            {siteConfig.faq.map((f) => (
              <CommandItem key={f.q} value={f.q} onSelect={() => setFaq(f)}>
                {f.q}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
        {faq && (
          <div className="border-t border-border p-5" dir="rtl">
            <h3 className="mb-3 text-sm">{faq.q}</h3>
            <p className="text-sm leading-8 text-muted-foreground">{faq.a}</p>
          </div>
        )}
      </CommandDialog>
    </>
  );
}
export function SiteFooter() {
  return (
    <footer className="mx-auto mt-16 max-w-[1160px] px-4 pb-28 pt-8 lg:pb-10">
      <HelpBlock />
      <div className="mt-12">
        <FrameSection>
          <div className="flex flex-col gap-8 sm:flex-row sm:justify-between">
            <div>
              <BrandLogo />
              <p className="mt-5 max-w-sm text-sm leading-8 text-muted-foreground">
                هر مسیر، از یک قدم آگاهانه شروع می‌شود.
                <br />
                در انتخاب و پیش رفتن، کنار شما هستیم.
              </p>
            </div>
            <div>
              <h3 className="mb-4 text-sm">خدمات آکادمی</h3>
              <div className="grid gap-3">
                {services.map((s) => (
                  <Link
                    key={s.slug}
                    to="/services/$slug"
                    params={{ slug: s.slug }}
                    className="min-h-6 text-xs leading-6 text-muted-foreground hover:text-primary"
                  >
                    {s.title}
                  </Link>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-4 text-xs">
              <Link to="/privacy">حریم خصوصی و رازداری</Link>
              <Link to="/parents">ویژه والدین</Link>
              <Link to="/help">کمک فوری</Link>
              <Link to="/counselor-view">ویژه مشاور</Link>
            </div>
          </div>
          <div className="mt-8 border-t border-border pt-7">
            <ContactBar />
          </div>
        </FrameSection>
      </div>
      <p className="mt-10 text-center text-[10px] text-muted-foreground">
        ابزارهای مطالعه بدون ثبت‌نام؛ حساب و گفتگوها خصوصی؛ بدون ردیابی تبلیغاتی.
      </p>
    </footer>
  );
}
