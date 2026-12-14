# Current work

- [x] Add independent collapse/reopen controls for world and chat, preserving session state.
- [x] Keep the usual Settings view compact enough to avoid scrolling.
- [x] Render safe Markdown in chat and world documents.
- [x] Check pane combinations, Markdown safety, and desktop/phone layout.

- [x] Replace flat file dropdowns with a shared folder-tree picker in recorded and live views.
- [x] Move the current session title into the top-bar world picker and remove its separate row, as annotated.
- [x] Verify folder expansion, file selection, and compact layout.
- [x] Read and address comment 1 (81c27ef3-52c6-4696-9529-32b3934f6c50), consulting established UI guidance.
- [x] Simplify the selected model-setup dialog, preserving provider behavior and key privacy.
- [x] Initialize one Halo conversation from seed, restore private hosted snapshots, and provide reset/clear.
- [x] Send all supported model requests through one allowlisted server relay with visitor keys.
- [x] Replace About & research with dedicated Settings for model and saved-data controls.

Validation: 21 tests passed, including Markdown safety. Browser checked either/both panes collapsing, retained selection and unsent drafts, Settings with both collapsed, real seed Markdown, and scroll-free usual Settings at 843×663 and 390×844. Advanced Settings keeps an overflow fallback for smaller screens.
