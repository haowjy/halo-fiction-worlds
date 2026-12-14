# Current work

- [x] Add compact eval/base/GLM-5.2 labels and a write-up link without adding workspace rows.
- [x] Chat dropdown: switch between the eval and base recorded chats (each with the world it built) or create new chats.
- [x] New chats start from the same starting world the recordings began with, with no messages.

- [x] Keep chat always visible on the left, with a collapsible world sidebar on the right.
- [x] Keep document changes through AI in chat only, without adding a direct editor.
- [x] Give empty world and chat states a clear action that prepares a message without sending it.
- [x] Audit file readers, chat headers, file pickers, Markdown, and Settings controls for consistency; share pane toolbar styling.
- [x] Check collapse/reopen, draft preservation, read-only documents, empty-world action, and desktop/tablet/phone layout.

Validation: 23 tests passed and build OK. Browser checked both model guides, their write-up link, keyboard dismissal, scroll-free Settings at 843×663, and the guide on phone without horizontal overflow. Switching behavior waits for clarification; no real-provider reply was checked.

- [x] Fix page scrolling on wide screens (the workspace overflowed its height).
- [x] Remove the permanent left world list; the top-bar world picker stays.
