import { createFileRoute } from "@tanstack/react-router";
import { StoriesPage } from "@/features/stories";
import { pageHead } from "@/lib/academic";
export const Route = createFileRoute("/stories")({
  head: () => pageHead("روایت مسیرهای تحصیلی", "کارت‌های روایت تحصیلی با رضایت دانش‌آموز"),
  component: StoriesPage,
});
