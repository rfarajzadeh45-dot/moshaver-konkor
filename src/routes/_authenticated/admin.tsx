import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/features/admin";
import { pageHead } from "@/lib/academic";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => pageHead("پنل مدیریت مشاور", "مدیریت کاربران، نوبت‌ها، برنامه‌ها، جلسه‌ها و گفتگوها"),
  component: AdminPage,
});
