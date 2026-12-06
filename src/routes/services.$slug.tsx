import { createFileRoute, notFound } from "@tanstack/react-router";
import { services } from "@/data/services";
import { ServicePage } from "@/features/services";
import { pageHead } from "@/lib/academic";
export const Route = createFileRoute("/services/$slug")({
  loader: ({ params }) => {
    const service = services.find((s) => s.slug === params.slug);
    if (!service) throw notFound();
    return service;
  },
  head: ({ loaderData }) =>
    pageHead(
      loaderData?.title ?? "خدمت پیدا نشد",
      loaderData?.tagline ?? "خدمت مورد نظر در دسترس نیست",
    ),
  component: ServiceRoute,
});
function ServiceRoute() {
  return <ServicePage service={Route.useLoaderData()} />;
}
