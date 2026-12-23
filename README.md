# Harakat Tashkeel

**Automatic Arabic diacritizer (tashkeel / vowelizer / pemberi harakat otomatis) powered by offline [Ichkil](https://github.com/Ichkil/ichkil-js) ONNX and token-saving Hybrid AI Repair (BYOK).**

Bilingual English and Indonesian web app for adding Arabic harakat to plain text, Word (`.docx`), Markdown (`.md`), and PDF files, with neural top-K word suggestions, interactive per-word correction, and export to `.txt`, `.md`, `.docx`, and `.pdf`.

[![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-0f766e.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/mdananga/harakat-tashkeel?color=0f766e)](https://github.com/mdananga/harakat-tashkeel/releases)
[![Powered by Ichkil](https://img.shields.io/badge/engine-Ichkil%20ONNX%20v0.3.0-374151.svg)](https://github.com/Ichkil/ichkil-js)
[![UI: EN / ID](https://img.shields.io/badge/UI-English%20%7C%20Bahasa%20Indonesia-d97706.svg)](#bahasa-indonesia)

> **Powered by Ichkil:** Starting in `v1.1.0`, the offline engine uses **[Ichkil](https://github.com/Ichkil/ichkil-js)** (ONNX `v0.3.0`, MIT) by **Maaouia BenHamed (`@ichkil`)**. Version `1.0.0` originally launched on **[Mishkal](https://github.com/linuxscout/mishkal)** by **Taha Zerrouki (`@linuxscout`)**. See [Credits & Attribution](#credits--attribution) below.

---

## Screenshots

| Initial Workspace | Vocalized Output (Offline Ichkil ONNX) | Hybrid AI Repair Settings (BYOK) |
| :---: | :---: | :---: |
| ![Harakat Tashkeel initial workspace](docs/screenshot-home.png) | ![Harakat Tashkeel vocalized Arabic output](docs/screenshot-result.png) | ![Harakat Tashkeel Hybrid AI Repair BYOK modal](docs/screenshot-hybrid-ai-settings.png) |

---

## What's New in v1.1.0

- **Neural Offline Engine (Ichkil ONNX `v0.3.0`):** Pure Node.js + `onnxruntime-node` inference (~10–30 ms per sentence on CPU), replacing the legacy Mishkal v0.5 (2013) webserver subprocess.
- **No More External Engine Server:** Zero background `mishkal-webserver.exe`, zero extra port `8080`, zero Python fallback.
- **Confidence-Guided Hybrid AI Repair:** Reads real per-character softmax confidence from Ichkil logits (`AI_CONFIDENCE_THRESHOLD = 0.75`) alongside OCR/typo checks so AI only inspects uncertain or damaged words.
- **Real Neural Top-K Suggestions:** Clicking any word offers real neural alternatives (including pairwise top-2 combinations, e.g., `وَجِدَ` → `وَجَدَ`) and displays the model confidence score.
- **Subtle Low-Confidence Highlight:** Words below `75%` confidence get a dashed amber underline for quick manual review.

---

## Why Hybrid (Ichkil ONNX + AI BYOK) Saves Tokens

Most AI-based Arabic diacritizers send your entire paragraph or chapter to an LLM API on every run. **Harakat Tashkeel does the opposite:**

1. **Offline Ichkil ONNX runs first (0 tokens, free):** Your text is vocalized locally using Ichkil's neural ONNX model (`model.onnx`, ~21 MB).
2. **Targeted word inspection:** After Ichkil finishes, the server scans each word with `needsAiRepair()` and flags **only** problem words:
   - Digits or ASCII/OCR artifacts inside Arabic words (for example `كت3اب`)
   - Repeated character typos (3+ repeated letters such as `كتببب`, or `ةة`)
   - Broken consecutive harakat marks
   - Arabic words (2+ letters) left with **0 harakat**
   - Words where Ichkil's per-character softmax confidence falls below **`0.75`**
3. **Skip AI completely when clean:** If 0 words are flagged, **no API request is sent** (`AI skipped (0 flagged, 0 tokens)`). Clean sentences (greeting, news, classical prose) trigger 0 false positives.
4. **Compact JSON batching when needed:** Only flagged words are sent as compact JSON with a ±2-word context window (up to 40 words per request):
   ```json
   [{"i":0,"w":"كت3اب","ctx":"..."}]
   ```
   The model returns only the repaired words:
   ```json
   [{"i":0,"f":"كِتَابٌ"}]
   ```
5. **Real token reporting & one-click revert:** Total token usage is reported directly from the provider's response (`usageMetadata.totalTokenCount` for Gemini or `usage.total_tokens` for OpenAI-compatible APIs). AI-repaired words are highlighted in teal, and clicking any repaired word shows the original form so you can restore it in one click.

### Bring Your Own Key (BYOK)

- Supported providers: **Google Gemini** (`aistudio.google.com`, default `gemini-3-flash`) and **OpenAI-compatible APIs** (OpenAI, Groq, OpenRouter, custom Base URL).
- Your API key is stored **locally in your browser's `localStorage`** and sent only when you trigger Hybrid AI Repair. There is no middleman server, subscription, or markup.

---

## Features

- **Offline Neural Engine (Ichkil ONNX):** Fast, private, free Arabic diacritization with no internet needed once the model is present (bundled in the Windows portable zip).
- **Hybrid AI Repair (BYOK):** Fixes only low-confidence words, typos, and OCR errors while keeping token usage minimal.
- **Four Processing Modes (Native Node.js):**
  - **Full Tashkeel (`Tashkeel2`):** Full vowel marks + neural top-K word suggestions
  - **Reduced (`ReduceTashkeel`):** Essential harakat only (shadda, tanwin, disambiguating vowels)
  - **Strip Harakat (`StripHarakat`):** Removes all diacritics
  - **Normalize (`Normalize`):** Standardizes hamza, alef, Farsi yeh/keheh/heh, and tatweel
- **Fine Controls:**
  - Toggle final word endings (**I'rab** / `Vocalize word endings`) in both Full and Reduced modes (handles attached punctuation properly, e.g., `الْحَكِيمُ:` → `الْحَكِيم:`)
  - Adjustable Arabic font size (`A-` / `A+`)
  - Built-in sample texts (`Greeting`, `Wisdom`, `Modern News`, `Classical Prose`)
- **Interactive Word Editor:** Click any word in the result to pick neural alternatives, edit manually, inspect model confidence, or restore the original pre-AI word.
- **Document Import & Export:**
  - **Import:** `.txt`, `.md`, `.docx`, `.pdf`
  - **Export:** Copy to clipboard, Use as Input, `.txt`, `.md`, Word (`.docx`), and PDF (`.pdf`, rendered using installed Microsoft Edge or Google Chrome)
- **Bilingual Interface:** Instant toggle between **English (`EN`)** and **Bahasa Indonesia (`ID`)**.
- **Real-time Progress Stream:** Live NDJSON progress bar showing Ichkil processing and `ai-repair` phases.

---

## Quick Start

### Option 1: Portable Windows Package (Recommended, Zero Install)

No Node.js or Python installation required. The `models/` folder (`model.onnx` + `config.json`) and `runtime/node.exe` are bundled.

1. Download **`harakat-tashkeel-portable-win.zip`** from the [Releases](https://github.com/mdananga/harakat-tashkeel/releases) page.
2. Extract the entire folder anywhere (for example `D:\Harakat-Tashkeel` or your Desktop).
3. Double-click **`Harakat-Tashkeel.bat`**.
4. Your browser opens automatically at `http://127.0.0.1:3456`. Keep the terminal window open while using the app.

> PDF export uses Microsoft Edge or Google Chrome already installed on Windows.

### Option 2: Run from Source (Developers)

**Prerequisites:**
- Node.js 18+ (tested on Node.js 26)

```bash
git clone https://github.com/mdananga/harakat-tashkeel.git
cd harakat-tashkeel
npm install
npm start
```

Open `http://127.0.0.1:3456` in your browser. On first run without a local `models/` folder, Ichkil automatically downloads and caches `model.onnx` (~21 MB) via `resolveModel()`.

**Optional environment variables:**

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `PORT` | `3456` | Local HTTP server port |
| `ICHKIL_MODEL_DIR` | `./models` | Path to a directory containing `model.onnx` and `config.json` |

```powershell
$env:ICHKIL_MODEL_DIR = "C:\path\to\ichkil-model"
$env:PORT = "3456"
npm start
```

---

## How to Use

1. **Choose your engine:** Use **Offline (Ichkil)** for free local diacritization, or **Hybrid (Ichkil + AI)** if your text contains typos, OCR noise, or rare/ambiguous words.
2. *(Optional)* **Configure BYOK:** Click **API Settings**, select **Google Gemini** or **OpenAI / Compatible**, paste your API key, and click **Save & Use Hybrid AI**.
3. **Enter or upload text:** Paste Arabic text, click a sample button, or upload a `.txt`, `.md`, `.docx`, or `.pdf` file.
4. **Select a mode:** Pick **Full Tashkeel**, **Reduced**, **Strip Harakat**, or **Normalize**, and adjust the I'rab toggle.
5. **Run:** Click **Add Harakat** (or press `Ctrl+Enter`).
6. **Refine & export:** Click any word (especially amber-underlined low-confidence words) to choose neural alternatives, edit manually, or revert an AI repair. Export as `.txt`, `.md`, `.docx`, `.pdf`, or click **Copy**.

---

## Bahasa Indonesia

**Harakat Tashkeel** adalah aplikasi web bilingual (Inggris & Indonesia) untuk memberi harakat teks Arab otomatis (tashkeel / vocalizer) menggunakan mesin neural offline **Ichkil ONNX (`v0.3.0`)** dan mode **Hibrida (Ichkil + AI BYOK)** yang hemat token.

### Keunggulan Utama

- **Gratis & Offline dulu:** Semua teks selalu diproses oleh Ichkil ONNX lokal terlebih dahulu (0 token, cepat ~10–30 md per kalimat).
- **Mode Hibrida hemat token:** Saat mode **Hibrida (Ichkil + AI)** aktif, aplikasi **tidak** mengirim seluruh paragraf ke AI. Hanya kata yang bermasalah (keyakinan model `< 75%`, salah ketik, angka/simbol OCR di tengah kata, huruf berulang, harakat rusak, atau kata tanpa harakat) yang dikirim dalam format JSON ringkas. Jika tidak ada kata bermasalah, API AI tidak dipanggil sama sekali (0 token).
- **Saran alternatif neural:** Klik kata mana saja untuk melihat kandidat harakat lain dari model Ichkil, tingkat keyakinan model, edit manual, atau mengembalikan kata asli hasil perbaikan AI.
- **BYOK (Bring Your Own Key):** Mendukung Google Gemini (`gemini-3-flash`) dan OpenAI-compatible API (OpenAI, Groq, OpenRouter). API key disimpan lokal di browser Anda (`localStorage`).
- **Impor & Ekspor dokumen:** Mendukung file `.txt`, `.md`, Word (`.docx`), dan PDF (`.pdf`). Ekspor PDF membutuhkan Microsoft Edge atau Google Chrome terpasang.

### Cara Menjalankan (Windows Portable)

1. Unduh `harakat-tashkeel-portable-win.zip` dari halaman [Releases](https://github.com/mdananga/harakat-tashkeel/releases).
2. Ekstrak seluruh isi zip ke folder mana saja (misalnya `D:\Harakat-Tashkeel`).
3. Klik dua kali **`Harakat-Tashkeel.bat`**.
4. Browser akan terbuka otomatis di `http://127.0.0.1:3456`. Biarkan jendela terminal terbuka selama aplikasi digunakan.

---

## Credits & Attribution

Harakat Tashkeel `v1.1.0` is powered by:

- **[Ichkil](https://github.com/Ichkil/ichkil-js)** (MIT License) by **Maaouia BenHamed (`@ichkil`)**
  - Model: [`ichkil/ichkil` (`v0.3.0`) on Hugging Face](https://huggingface.co/ichkil/ichkil)
- **[ONNX Runtime Node](https://github.com/microsoft/onnxruntime)** (`onnxruntime-node@1.19.2`, MIT License) by Microsoft Corporation

### Historical Attribution (v1.0.0)

Version `1.0.0` originally launched using **[Mishkal](https://github.com/linuxscout/mishkal)** by **Taha Zerrouki (طه زروقي, [`@linuxscout`](https://github.com/linuxscout))**. We keep this acknowledgment with gratitude to Taha Zerrouki and all Mishkal contributors.

See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for full details and npm dependency credits.

---

## License

This repository is licensed under the **GNU General Public License v3.0 or later (`GPL-3.0-or-later`)**; see [LICENSE](LICENSE).

Upstream **Ichkil** (`ichkil-js`) and **ONNX Runtime Node** are distributed under the **MIT License**.

---

## Contributing

Issues, bug reports, and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.
