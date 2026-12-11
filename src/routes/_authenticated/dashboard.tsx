import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/features/dashboard";
import { pageHead } from "@/lib/academic";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => pageHead("حساب من", "نوبت‌ها، شمارش معکوس جلسه، برنامه مشاور و گفتگوی خصوصی"),
  component: DashboardPage,
});
