import { createFileRoute } from "@tanstack/react-router";
import { MajorsPage } from "@/features/resources";
import { pageHead } from "@/lib/academic";
export const Route = createFileRoute("/majors")({
  head: () => pageHead("رشته‌ها و مسیرها", "شناخت اولیه مسیرهای تحصیلی و شغلی"),
  component: MajorsPage,
});
