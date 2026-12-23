# Changelog

All notable changes to Harakat Tashkeel are documented in this file.

## [1.0.0] - 2026-12-23

### Added
- Bilingual English and Indonesian (`EN` / `ID`) web interface powered by local Mishkal offline engine.
- Hybrid AI Repair mode (BYOK) that runs offline Mishkal first (0 tokens) and only sends flagged words (OCR/digits, repeated letters, broken harakat, unregistered 0-harakat words, and under-vocalized words in `Tashkeel2` mode) in compact JSON batches.
- Zero-token skip path when no words are flagged (`skippedAi: true, totalTokens: 0`).
- Live token usage reporting from Gemini (`usageMetadata.totalTokenCount`) and OpenAI-compatible (`usage.total_tokens`) responses.
- Visual teal highlight for AI-repaired words with one-click revert to the original form in the word popover.
- Support for four processing modes: `Full Tashkeel`, `Reduced`, `Strip Harakat`, and `Normalize`.
- Options for I'rab word endings (`Vocalize word endings`) and Mushaf ID style completion.
- Import support for `.txt`, `.md`, `.docx`, and `.pdf`.
- Export support for `.txt`, `.md`, Word (`.docx`), PDF (`.pdf` via Edge/Chrome), Copy, and Use as Input.
- `MISHKAL_DIR` and `PORT` environment variable support.
- Portable Windows package (`harakat-tashkeel-portable-win.zip`) with bundled Node.js runtime and Mishkal engine.

### Fixed
- Fixed `Base URL` input remaining visible when `Google Gemini` was selected in the API Settings modal (`.field-label[hidden] { display: none; }`).
- Separated Mishkal fallback error handling from Hybrid AI Repair so AI API failures no longer trigger duplicate fallback retries.
- Kept the Mushaf ID style checkbox visible in Hybrid mode when `Full Tashkeel` is selected.
- Removed hardcoded personal machine fallback path for Mishkal directory.
