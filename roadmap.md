# Current work

- [x] Keep chat always visible on the left, with a collapsible world sidebar on the right.
- [x] Keep document changes through AI in chat only, without adding a direct editor.
- [x] Give empty world and chat states a clear action that prepares a message without sending it.
- [x] Audit file readers, chat headers, file pickers, Markdown, and Settings controls for consistency; share pane toolbar styling.
- [x] Check collapse/reopen, draft preservation, read-only documents, empty-world action, and desktop/tablet/phone layout.

Validation: 23 tests passed. Browser verified chat-first layout, always-visible chat, world collapse/reopen with preserved selection and unsent message, Settings, and phone overflow. Empty-world drafting was exercised in a component test without fabricated seed data. No real-provider reply was checked.
