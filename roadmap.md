# Current work

- [x] Replace flat file dropdowns with a shared folder-tree picker in recorded and live views.
- [x] Move the current session title into the top-bar world picker and remove its separate row, as annotated.
- [x] Verify folder expansion, file selection, and compact layout.
- [x] Read and address comment 1 (81c27ef3-52c6-4696-9529-32b3934f6c50), consulting established UI guidance.
- [x] Simplify the selected model-setup dialog, preserving provider behavior and key privacy.
- [x] Initialize one Halo conversation from seed, restore private hosted snapshots, and provide reset/clear.
- [x] Send all supported model requests through one allowlisted server relay with visitor keys.
- [x] Replace About & research with dedicated Settings for model and saved-data controls.

Validation: 19 tests passed; browser checked real hosted save/reload, browser isolation, reset/clear, folder navigation and desktop/tablet/phone layout. Model streaming/tools used a simulated response; live provider credentials were not available.
