import { createFileRoute } from "@tanstack/react-router";
import { CoursesPage } from "@/features/site-pages";
import { pageHead } from "@/lib/academic";

export const Route = createFileRoute("/courses")({
  head: () => pageHead("دوره‌ها", "دوره‌ها و موضوع‌های رشد فردی، مدارس و سازمان‌ها"),
  component: CoursesPage,
});
