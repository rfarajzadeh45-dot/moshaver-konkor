import { createFileRoute } from "@tanstack/react-router";
import { CounselorPage } from "@/features/compass";
import { pageHead } from "@/lib/academic";
export const Route = createFileRoute("/counselor-view")({
  head: () => pageHead("ویژه مشاور", "بررسی اختیاری کد همراه دانش‌آموز"),
  component: CounselorPage,
});
