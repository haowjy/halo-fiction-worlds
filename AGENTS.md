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
- pi (`@mariozechner/pi-agent-core`, `@mariozechner/pi-ai`) is imported only under `src/live/`, and `LivePanel` is loaded with `React.lazy` behind `<ClientOnly>`. Why: pi must never be evaluated during server rendering.
- Pure logic (`src/explorer/summary.ts`, `src/live/workspace.ts`) stays free of React and pi imports. Why: it is unit-tested in `src/test/`.
- Recorded data is fetched in the browser from `/data/index.json`, then one `/data/tasks/<slug>.json`; no loaders or server functions, and no JSON-only Accept header. Why: files are externally synced and may be absent; the live preview rejects JSON-only requests for absent assets.
- Visitor provider keys stay in tab memory and go through the model relay for every provider. Why: one request path, no persisted or logged keys.
- A relay route forwards only to its provider's own host (allowlist in `src/live/relay.ts`), adds no credentials of ours, and stores and logs nothing. Why: it must not become an open proxy or a place keys leak.
- Model tools edit only the in-memory `Workspace`; the app saves validated conversation/file snapshots to Cloud. Why: originals in `public/data/` remain immutable and credentials stay out of snapshots.

- `src/explorer/world.ts` owns recorded snapshot merging and manual replay slicing; views must never invent intermediate file states. Why: recordings provide final file changes, not per-message edits.
- World and conversation surfaces use shadcn/Radix controls and the shared react-markdown/remark-gfm renderer without raw HTML or embedded images; retain pi transport, not a second AI SDK. Why: rich text must not execute untrusted content or load tracking media.
- World and chat share a flat split workspace with one divider; use an anchored Popover for world navigation and a Dialog for Settings, not slide-out panels. Why: keep reading space primary and navigation in context.

- The desktop workspace inherits remaining viewport height through a flex/grid shell, with one compact toolbar per pane. Why: avoid guessed offsets and wasted vertical reading space.
- Keep chat always mounted and visible on the left; hide only the mounted world sidebar with a reopen control on the right. Why: preserve selected files, drafts, streaming and Settings while keeping conversation primary.
- `src/live/conversation.ts` adapts recorded messages for pi and seeds continued branches from final files or fresh branches from starting files. Why: originals remain immutable and history matches document state.
- `src/explorer/FileTreePicker.tsx` is the shared file picker for recorded and live views, using Radix Popover and nested Collapsibles. Why: keep folder navigation consistent without a permanent rail or drawer.

- `src/lib/conversations.functions.ts` verifies a server-issued HttpOnly browser capability via its hash before every private Cloud operation; the table has no public grants or policies. Why: no sign-in required and browsers cannot read each other’s work.
- Each task has several chats chosen in the chat toolbar: the eval and base recordings (seeded with their final files) and visitor-created chats (starting files, no messages). `chatKey` in `src/live/conversation.ts` maps a chat to its saved row; the eval chat keeps the bare task slug. Sessions remount per chat, flush unsaved changes on switch, and save only after changes. Why: every chat keeps its own world without copying seed rows on page load, and earlier saved work still opens.
- Model relay targets in `src/live/relay.ts` are HTTPS host-allowlisted, reject redirects, and forward only visitor credentials. Custom endpoints are limited to those hosts. Why: prevent SSRF and avoid an open proxy.

- Use the shared `workspace-toolbar` style for file and chat pane headers. Why: identical control heights and spacing stay consistent across readers.

- The live split uses shared resizable-panel controls on desktop, explicit group height on phones, a mounted world when collapsed, and a reopen rail outside the group. Why: resizing preserves drafts and selection, and the library's inline percentage height otherwise collapses the phone workspace.
- `src/live/ModelGuide.tsx` shares compact model explanations between the chat toolbar and Settings; distinguish seed recordings from live providers. Why: labels must not imply changing a live model replaces recorded history.
