import { createFileRoute } from "@tanstack/react-router";
import { LibraryPage } from "@/features/resources";
import { pageHead } from "@/lib/academic";
export const Route = createFileRoute("/library")({
  head: () => pageHead("کتابخانه مطالعه", "روش‌های مطالعه و برگه‌های قابل چاپ"),
  component: LibraryPage,
});
