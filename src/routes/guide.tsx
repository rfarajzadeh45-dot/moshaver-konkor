import { createFileRoute } from "@tanstack/react-router";
import { ServiceGuidePage } from "@/features/service-guide";
import { pageHead } from "@/lib/academic";

export const Route = createFileRoute("/guide")({
  head: () => pageHead("راهنمای انتخاب خدمت", "پیشنهاد خدمت مشاوره متناسب با شرایط تحصیلی و هدف کنکور شما"),
  component: ServiceGuidePage,
});
