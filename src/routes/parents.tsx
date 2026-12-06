import { createFileRoute } from "@tanstack/react-router";
import { ParentsPage } from "@/features/resources";
import { pageHead } from "@/lib/academic";
export const Route = createFileRoute("/parents")({
  head: () => pageHead("ویژه والدین", "همراهی خانواده در مسیر تحصیلی فرزند"),
  component: ParentsPage,
});
