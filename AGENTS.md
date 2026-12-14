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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- `src/explorer/` holds the recorded explorer (types, fetch, summary maths, views); `src/live/` holds everything for the live chat. Why: the live side must stay removable and browser-only.
- pi (`@mariozechner/pi-agent-core`, `@mariozechner/pi-ai`) is imported only under `src/live/`, and `LivePanel` is loaded with `React.lazy` behind `<ClientOnly>`. Why: pi must never be evaluated during server rendering or weigh on Compare.
- Pure logic (`src/explorer/summary.ts`, `src/live/workspace.ts`) stays free of React and pi imports. Why: it is unit-tested in `src/test/`.
- Recorded data is fetched in the browser from `/data/index.json`, then one `/data/tasks/<slug>.json`; no loaders or server functions, and no JSON-only Accept header. Why: files are externally synced and may be absent; the live preview rejects JSON-only requests for absent assets.
- The visitor's provider key lives in memory only (module variable and a ref) and goes straight to the provider through pi, except for providers that block browser requests, which go through a relay route under `src/routes/api/`. Why: no key may be stored or logged.
- A relay route forwards only to its provider's own host (allowlist in `src/live/relay.ts`), adds no credentials of ours, and stores and logs nothing. Why: it must not become an open proxy or a place keys leak.
- Model tools act only on the in-memory `Workspace`. Why: nothing the model writes may reach `public/data/` or a server.

- `src/explorer/world.ts` owns recorded snapshot merging and manual replay slicing; views must never invent intermediate file states. Why: recordings provide final file changes, not per-message edits.
- World and conversation surfaces use shadcn/Radix controls with literal escaped text; keep the pi chat transport and do not add AI Elements markdown rendering or a second AI SDK. Why: this is a pi-based stack and recorded/model/file text must remain literal.
- World and chat share a flat split workspace with one divider; use an anchored Popover for world navigation and a Dialog for research, not slide-out panels. Why: keep reading space primary and navigation in context.

- The desktop workspace inherits remaining viewport height through a flex/grid shell, with one compact toolbar per pane. Why: avoid guessed offsets and wasted vertical reading space.
- `src/live/conversation.ts` adapts recorded messages for pi and seeds continued branches from final files or fresh branches from starting files. Why: originals remain immutable and history matches document state.
