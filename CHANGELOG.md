# Changelog

All notable changes to Harakat Tashkeel are documented in this file.

## [1.1.0] - 2026-12-23

### Changed
- Replaced the legacy Mishkal v0.5 (2013) rule-based engine with **[Ichkil](https://github.com/Ichkil/ichkil-js)** (`ichkil@^1.1.0`, ONNX `v0.3.0`, MIT) powered by `onnxruntime-node@1.19.2`.
- Removed `mishkal-engine/` (`mishkal-webserver.exe`, port 8080, Python subprocess fallback) and `Mishkal-Tashkeel.bat`. The portable Windows launcher is now **`Harakat-Tashkeel.bat`**.
- Upgraded **Hybrid AI Repair (`needsAiRepair`)** with real per-word neural confidence from Ichkil softmax logits (calibrated threshold: `0.75`), catching low-confidence predictions, typos, and OCR errors while producing 0 false positives on clean classical/greeting/news sentences.
- Upgraded interactive word suggestions to real top-K neural alternatives (including pairwise top-2 combinations such as `وَجِدَ` → `وَجَدَ`).
- Implemented all four processing modes (`Tashkeel2`, `ReduceTashkeel`, `StripHarakat`, `Normalize`) natively in Node.js.
- Removed the redundant Mushaf ID completion checkbox because Ichkil natively outputs full harakat.
- Updated `THIRD_PARTY_NOTICES.md`, bilingual EN/ID UI labels, and refreshed documentation screenshots.
- Local-first model loading from `models/` (override via `ICHKIL_MODEL_DIR`) with automatic fallback to Ichkil's `resolveModel()` cache download when running from source.

### Fixed
- Fixed `stripLastMarkFromWord()` so final harakat are removed even when punctuation is attached (for example `الْحَكِيمُ:` → `الْحَكِيم:`).
- Fixed all 5 classical prose diacritization errors seen with Mishkal v0.5 (`قَالَ الْحَكِيمُ: اعْمَلْ لِدُنْيَاكَ كَأَنَّكَ تَعِيشُ أَبَدًا، وَاعْمَلْ لِآخِرَتِكَ كَأَنَّكَ تَمُوتُ غَدًا.`).

### Added
- Dashed amber underline (`.word-token.low-conf`) and confidence readout in the word popover for low-confidence words (`< 75%`).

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
