import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/features/auth";
import { pageHead } from "@/lib/academic";

export const Route = createFileRoute("/auth")({
  head: () => pageHead("ورود و ثبت‌نام", "ورود به حساب، پیگیری نوبت و گفتگوی خصوصی با مشاور"),
  component: AuthPage,
});
