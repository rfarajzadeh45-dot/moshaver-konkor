import { createFileRoute } from "@tanstack/react-router";
import { PlannerPage } from "@/features/planner";
import { pageHead } from "@/lib/academic";
export const Route = createFileRoute("/planner")({
  head: () => pageHead("برنامه‌ریز مطالعه", "برنامه هفتگی، تمرکز و تاریخ امتحان"),
  component: PlannerPage,
});
