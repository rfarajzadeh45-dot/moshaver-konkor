<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Site must run self-hosted on a Tehran server without VPN: no external CDNs, remote fonts, or third-party services; fonts are bundled via @fontsource.
- Owner-editable contact, availability, practical service details, courses and safety copy live in src/config/siteConfig.ts; educational arrays live in src/data so views remain reusable.
- Preserve TanStack Start and file routing; prerender every concrete public route for static root hosting because replacing the router breaks the platform runtime.
- Device-only browser persistence goes through the versioned, guarded storage wrapper; account, booking and chat data uses Lovable Cloud instead. Browser APIs execute only in effects and event handlers so prerender contains no private state.
- All questionnaires use QuizEngine and the validated HM1 share format; no name or private note enters share codes.
- All seven services share ServicePage, with service data separate from configuration; unknown slugs must throw notFound.
- Keep the semantic green/teal/signal/paper tokens in styles.css and bundled Vazirmatn; page code must not hardcode color values.
- Use the outlined frame, overlapping badge, circle icons and pill controls consistently because these are the shared visual language.
- Keep a single main in the root shell and use existing accessible controls with named icon buttons.
- Service requests use authenticated server functions for tracked bookings, while the shared MessageComposer remains the no-account manual option; every request stays explicitly unconfirmed until an admin replies.
- Canvas story exports are generated locally from semantic brand tokens and bundled fonts; revoke uploaded object URLs after use.
- Do not introduce application tracking or external asset loads. Backend exceptions explicitly requested by the user: the AI service guide keeps its validated no-identity/no-persistence/local-fallback rules; accounts, bookings and private chats use Lovable Cloud behind authenticated server functions; Telegram booking callbacks use the signed public webhook and connector credentials only on the server. Online meetings use an admin-provided external HTTPS link, not an in-house video service.
- UI is Persian, RTL (`dir="rtl"` on <html>).
- Site images live as local optimized files in public/brand/ and are mapped to named slots in siteConfig.images (rendered via SiteImage, hidden when empty) — no CDN asset pointers, because the site is self-hosted in Tehran.
