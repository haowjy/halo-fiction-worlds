# Fiction workspace: recorded explorer plus live co-writing with pi

## What gets built

One page at `/` with two modes per task, following your pasted brief except where your later answers override it (the live chat is now built, not left as a placeholder).

**Compare (default)**: the recorded explorer exactly as the brief describes: slim header with the four links, all-41 summary and Results disclosure, three shortcuts, world rail, shared opening, starting files, Hosted and Halo columns with Conversation / Changed files / Scores, `#<slug>` links, loading, error and Retry states, phone layout with a Sheet and a Hosted / Halo switch.

**Co-write**: a live chat with a file explorer beside it, next to the recorded Halo run.

```text
+----------+-----------------------------------------------------------+
| Worlds   | kind · world · task ID · title                            |
| rail     | Opening (shared)            Starting files (n)            |
| 255px    | [ Compare ] [ Co-write ]                                  |
|          +------------+---------------------+------------------------+
|          | Files      | Live chat           | Recorded · Halo run    |
|          | tree +     | streaming replies,  | conversation, outcome, |
|          | viewer     | tool activity,      | trace                  |
|          | new / mod  | composer, Stop      |                        |
|          | / deleted  |                     |                        |
+----------+------------+---------------------+------------------------+
```

On phones the three Co-write panels stack, with Files in a collapsible section.

## Live co-writing

- **Connection form** (shadcn Select and Input): pick a provider, paste a key, confirm the model name.
  - OpenRouter, Hugging Face, Tinker: aimed at Inkling-2-Mini, model name editable.
  - Anthropic, OpenAI: paste a Claude or GPT key and choose a model.
  - Custom: any OpenAI-compatible address plus a model name.
- The panel title shows the model actually in use, so a Claude or GPT run is never labelled Inkling-2-Mini.
- **The key stays in the visitor's browser tab**: held in memory only, sent straight to the chosen provider, gone on reload, never stored or logged.
- **Chat**: the opening is prefilled and editable ("You're the author..."), replies stream in word by word, a Stop button cancels a run, and the roleplay note appears on roleplay tasks. No live score.
- **File explorer**: starts from the task's starting files. The visitor can browse and read any file while the reply streams.
- **AI edits through pi**: the model gets tools to list, read, search, create, edit and delete files in that workspace. Each tool use shows as a compact line in the chat; changed files get a New / Modified / Deleted label in the explorer, with an Original toggle and a Reset workspace button.
- Edits live only in the browser session. Nothing is written to `public/data/`, and changing task resets the chat and workspace.
- All model output and file text is shown as plain escaped text, never as HTML or instructions.

## Build order

1. Design tokens (paper, ink, rules, deep blue, Georgia prose), page title and description.
2. Data loading for the index and the selected task, with the hash navigation and all failure states.
3. Compare mode in full.
4. In-browser workspace with its edit rules, plus tests.
5. pi agent wiring and the connection form.
6. Co-write layout: explorer, chat, recorded Halo panel.
7. Check each provider from the browser (see Risks), then phone layout check at 390px.

## Risks and open items

- **Direct browser calls may be blocked by a provider.** Whether Tinker and Hugging Face accept requests straight from a web page is unverified; checking it is step 7. If one refuses, the choices are to drop it from the list or add a small pass-through relay, which would break the brief's "no backend" rule, so I would ask before doing that.
- **Exact Inkling-2-Mini model names** on Tinker, Hugging Face and OpenRouter are not in the brief. I will leave those fields editable with a clear hint until you give me the names.
- **Recorded data is absent until your external push**, so Compare will show its "data not available" state in preview, as the brief expects. Co-write needs the task's opening and starting files too, so it shows the same state until then.
- The brief's project instructions say "never add live logic"; your answer overrides that, and I will record the new rule so later changes keep the live panel.

## Technical details

- Packages: `@mariozechner/pi-agent-core` (agent loop, tool calls, events) with `@mariozechner/pi-ai` (streaming, providers). No pi-web-ui, no Vercel AI SDK. shadcn components added: Tabs, Card, Badge, Button, Input, ScrollArea, Collapsible, Select, Sheet, Table, Textarea.
- `src/live/` holds everything live: `workspace.ts` (in-memory file map with original snapshot and change classification), `tools.ts` (list_files, read_file, grep, write_file, edit_file, delete_file with typebox schemas), `providers.ts` (provider presets mapped to pi-ai model configs with custom base URLs), `useAgent.ts` (subscribes to pi agent events and exposes messages, streaming text, tool activity, abort), `LivePanel.tsx`, `FileExplorer.tsx`, `ConnectionForm.tsx`.
- pi is loaded only in the browser (lazy import inside the Co-write panel) so server rendering never touches it; Compare stays free of the extra weight.
- The agent run is capped at a fixed number of model calls per message to stop loops, and aborted on task change or unmount.
- Explorer code lives in `src/explorer/` (types, fetch with AbortController and version / `pair.id` checks, summary maths, views). No server functions, Cloud, auth or analytics.
- Tests (vitest): summary figures from the index (solved counts, percentages, 3-decimal mean rewards with negatives kept), changed-file classification (new / modified / deleted by exact path), workspace edit rules (edit requires a unique match, delete, reset).
