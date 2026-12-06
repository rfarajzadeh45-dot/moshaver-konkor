import { createFileRoute } from "@tanstack/react-router";
import { CalmPage } from "@/features/calm";
import { pageHead } from "@/lib/academic";
export const Route = createFileRoute("/calm")({
  head: () => pageHead("فضای آرام", "تمرین‌های آرام و حمایت در روزهای امتحان"),
  component: CalmPage,
});
