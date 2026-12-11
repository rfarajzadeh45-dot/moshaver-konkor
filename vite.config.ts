// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    pages: [
      ...[
        "/",
        "/about",
        "/gallery",
        "/courses",
        "/guide",
        "/book",
        "/compass",
        "/counselor-view",
        "/stories",
        "/studio",
        "/privacy",
        "/help",
        "/planner",
        "/tools",
        "/majors",
        "/calm",
        "/parents",
        "/library",
        "/articles",
        "/plan",
        "/timer",
      ].map((path) => ({ path })),
      ...[
        "academic-counseling",
        "study-methods",
        "academic-guidance",
        "talent-discovery",
        "parents",
        "growth-courses",
        "business-coaching",
      ].map((slug) => ({ path: `/services/${slug}` })),
      ...["pomodoro", "exam-night", "weekly-plan", "stress"].map((slug) => ({
        path: `/articles/${slug}`,
      })),
    ],
    prerender: { enabled: true, autoStaticPathsDiscovery: false },
  },
});
