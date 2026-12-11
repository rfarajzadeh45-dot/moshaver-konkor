import { createFileRoute } from "@tanstack/react-router";
import { GalleryPage } from "@/features/site-pages";
import { pageHead } from "@/lib/academic";

export const Route = createFileRoute("/gallery")({
  head: () => pageHead("گالری تصویر", "پوسترها و تصاویر آکادمی تحصیلی مجتبی حسینیان"),
  component: GalleryPage,
});
