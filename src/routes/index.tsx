import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/features/home";
import { pageHead } from "@/lib/academic";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "آکادمی تحصیلی مجتبی حسینیان",
      "مشاوره تحصیلی، انتخاب رشته، فرزندپروری، رشد و کوچینگ کسب‌وکار",
    ),
  component: HomePage,
});
