import { createFileRoute } from "@tanstack/react-router";
import { ToolsPage } from "@/features/tools";
import { pageHead } from "@/lib/academic";
export const Route = createFileRoute("/tools")({
  head: () => pageHead("جعبه‌ابزار تحصیلی", "معدل، درصد کنکور و تحلیل آزمون"),
  component: ToolsPage,
});
