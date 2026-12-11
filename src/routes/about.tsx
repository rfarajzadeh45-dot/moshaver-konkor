import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/features/site-pages";
import { pageHead } from "@/lib/academic";

export const Route = createFileRoute("/about")({
  head: () => pageHead("درباره ما", "آشنایی با مجتبی حسینیان و رویکرد مشاوره تحصیلی آکادمی"),
  component: AboutPage,
});
