import { createFileRoute } from "@tanstack/react-router";
import { CompassPage } from "@/features/compass";
import { pageHead } from "@/lib/academic";
export const Route = createFileRoute("/compass")({
  head: () => pageHead("قطب‌نمای تحصیلی", "شناخت علاقه‌ها و عادت‌های مطالعه"),
  component: CompassPage,
});
