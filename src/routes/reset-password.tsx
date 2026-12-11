import { createFileRoute } from "@tanstack/react-router";
import { ResetPasswordPage } from "@/features/auth";
import { pageHead } from "@/lib/academic";

export const Route = createFileRoute("/reset-password")({
  head: () => pageHead("بازیابی رمز عبور", "انتخاب رمز تازه برای حساب آکادمی"),
  component: ResetPasswordPage,
});
