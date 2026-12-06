import { createFileRoute } from "@tanstack/react-router";
import { HelpPage } from "@/features/safety";
import { pageHead } from "@/lib/academic";
export const Route = createFileRoute("/help")({
  head: () => pageHead("کمک فوری", "راه‌های تماس برای دریافت کمک و همراهی"),
  component: HelpPage,
});
