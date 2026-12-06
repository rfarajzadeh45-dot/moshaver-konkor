import { createFileRoute } from "@tanstack/react-router";
import { PrivacyPage } from "@/features/safety";
import { pageHead } from "@/lib/academic";
export const Route = createFileRoute("/privacy")({
  head: () => pageHead("حریم خصوصی", "ذخیره محلی و اختیار شما در اشتراک‌گذاری"),
  component: PrivacyPage,
});
