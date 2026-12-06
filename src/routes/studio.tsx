import { createFileRoute } from "@tanstack/react-router";
import { StudioPage } from "@/features/studio";
import { pageHead } from "@/lib/academic";
export const Route = createFileRoute("/studio")({
  head: () => pageHead("استودیو استوری", "ساخت تصویر استوری روی همین دستگاه"),
  component: StudioPage,
});
