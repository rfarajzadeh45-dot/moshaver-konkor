import { createFileRoute } from "@tanstack/react-router";
import { BookingPage } from "@/features/booking";
import { pageHead } from "@/lib/academic";
export const Route = createFileRoute("/book")({
  validateSearch: (
    input: Record<string, unknown>,
  ): { topic?: string; service?: string; mode?: string } => ({
    ...(typeof input["topic"] === "string" ? { topic: input["topic"].slice(0, 100) } : {}),
    ...(typeof input["service"] === "string" ? { service: input["service"].slice(0, 80) } : {}),
    ...(typeof input["mode"] === "string" ? { mode: input["mode"].slice(0, 20) } : {}),
  }),
  head: () => pageHead("رزرو نوبت", "درخواست نوبت مشاوره بدون ثبت‌نام"),
  component: Book,
});
function Book() {
  const search = Route.useSearch();
  return <BookingPage {...search} />;
}
