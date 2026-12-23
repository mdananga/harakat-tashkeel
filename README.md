# Harakat Tashkeel

**Automatic Arabic diacritizer (tashkeel / vowelizer / pemberi harakat otomatis) with offline Mishkal and token-saving Hybrid AI Repair (BYOK).**

Bilingual English and Indonesian web app for adding Arabic harakat to plain text, Word (`.docx`), Markdown (`.md`), and PDF files, with interactive per-word correction and export to `.txt`, `.md`, `.docx`, and `.pdf`.

[![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-0f766e.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/mdananga/harakat-tashkeel?color=0f766e)](https://github.com/mdananga/harakat-tashkeel/releases)
[![Built on Mishkal](https://img.shields.io/badge/engine-Mishkal%20(linuxscout)-374151.svg)](https://github.com/linuxscout/mishkal)
[![UI: EN / ID](https://img.shields.io/badge/UI-English%20%7C%20Bahasa%20Indonesia-d97706.svg)](#bahasa-indonesia)

> **Built on Mishkal:** This project is a modern web UI, document workflow wrapper, and hybrid AI repair layer around **[Mishkal](https://github.com/linuxscout/mishkal)** by **Taha Zerrouki (طه زروقي, [`@linuxscout`](https://github.com/linuxscout))**. See [Credits & Attribution](#credits--attribution) below.

---

## Screenshots

| Initial Workspace | Vocalized Output (Offline Mishkal) | Hybrid AI Repair Settings (BYOK) |
| :---: | :---: | :---: |
| ![Harakat Tashkeel initial workspace](docs/screenshot-home.png) | ![Harakat Tashkeel vocalized Arabic output](docs/screenshot-result.png) | ![Harakat Tashkeel Hybrid AI Repair BYOK modal](docs/screenshot-hybrid-ai-settings.png) |

---

## Why Hybrid (Mishkal + AI BYOK) Saves Tokens

Most AI-based Arabic diacritizers send your entire paragraph or book chapter to an LLM API on every run. That wastes tokens, adds latency, and costs money to re-vocalize common words that a rule-based engine already handles accurately.

**Harakat Tashkeel does the opposite:**

1. **Offline Mishkal runs first (0 tokens, free):** Your text is vocalized locally using Mishkal's dictionary and morphological analyzer.
2. **Targeted word inspection:** After Mishkal finishes, the server scans each word with `needsAiRepair()` and flags **only** problem words:
   - Digits or ASCII/OCR artifacts inside Arabic words (for example `كت3اب`)
   - Repeated character typos (3+ repeated letters such as `كتببب`, or `ةة`)
   - Broken consecutive harakat marks
   - Arabic words (2+ letters) left with **0 harakat** because they are not in Mishkal's dictionary
   - In `Full Tashkeel` mode, words (4+ letters) where 50% or more non-madd consonants still lack harakat
3. **Skip AI completely when clean:** If 0 words are flagged, **no API request is sent** (`AI skipped (0 flagged, 0 tokens)`).
4. **Compact JSON batching when needed:** Only flagged words are sent as compact JSON with a ±2-word context window (up to 40 words per request):
   ```json
   [{"i":0,"w":"كت3اب","ctx":"..."}]
   ```
   The model returns only the repaired words:
   ```json
   [{"i":0,"f":"كِتَابٌ"}]
   ```
5. **Real token reporting & one-click revert:** Total token usage is reported directly from the provider's response (`usageMetadata.totalTokenCount` for Gemini or `usage.total_tokens` for OpenAI-compatible APIs). AI-repaired words are highlighted in teal, and clicking any repaired word shows the original form so you can restore it in one click.

### Tested Efficiency Example

In an end-to-end test on an 11-word Arabic sentence containing 4 OCR/typo errors (`مكتة`, `الكتبب`, `الببت`, `كت3اب`):

- **Words sent to AI:** 4 out of 11 (only the damaged words)
- **API calls:** 1
- **Total tokens used:** 97 tokens
- **Normal sentence (0 flagged):** 0 API calls, 0 tokens

### Bring Your Own Key (BYOK)

- Supported providers: **Google Gemini** (`aistudio.google.com`, default `gemini-3-flash`) and **OpenAI-compatible APIs** (OpenAI, Groq, OpenRouter, custom Base URL).
- Your API key is stored **locally in your browser's `localStorage`** and sent only when you trigger Hybrid AI Repair. There is no middleman server, subscription, or markup.

---

## Features

- **Offline Engine (Mishkal):** Fast, free Arabic diacritization with zero API cost and no internet needed after setup.
- **Hybrid AI Repair (BYOK):** Fixes only typos, OCR errors, and words missed by Mishkal while keeping token usage minimal.
- **Four Processing Modes:**
  - **Full Tashkeel (`Tashkeel2`):** Full vowel marks with alternative word suggestions
  - **Reduced (`ReduceTashkeel`):** Essential harakat only
  - **Strip Harakat (`StripHarakat`):** Removes all diacritics
  - **Normalize (`Normalize`):** Standardizes hamza and alef forms
- **Fine Controls:**
  - Toggle final word endings (**I'rab** / `Vocalize word endings`)
  - Toggle **Complete missing harakat (Mushaf ID style)** for fuller Indonesian mushaf readability
  - Adjustable Arabic font size (`A-` / `A+`)
  - Built-in sample texts (`Greeting`, `Wisdom`, `Modern News`, `Classical Prose`)
- **Interactive Word Editor:** Click any word in the result to pick alternative Mishkal vocalizations, edit manually, or restore the original pre-AI word.
- **Document Import & Export:**
  - **Import:** `.txt`, `.md`, `.docx`, `.pdf`
  - **Export:** Copy to clipboard, Use as Input, `.txt`, `.md`, Word (`.docx`), and PDF (`.pdf`, rendered using installed Microsoft Edge or Google Chrome)
- **Bilingual Interface:** Instant toggle between **English (`EN`)** and **Bahasa Indonesia (`ID`)**.
- **Real-time Progress Stream:** Live progress bar via Server-Sent Events showing Mishkal processing and `ai-repair` phases.

---

## Quick Start

### Option 1: Portable Windows Package (Recommended, Zero Install)

No Node.js or Python installation required.

1. Download **`harakat-tashkeel-portable-win.zip`** from the [Releases](https://github.com/mdananga/harakat-tashkeel/releases) page.
2. Extract the entire folder anywhere (for example `D:\Harakat-Tashkeel` or your Desktop).
3. Double-click **`Mishkal-Tashkeel.bat`**.
4. Your browser opens automatically at `http://127.0.0.1:3456`. Keep the terminal window open while using the app.

> PDF export uses Microsoft Edge or Google Chrome already installed on Windows.

### Option 2: Run from Source (Developers)

**Prerequisites:**
- Node.js 18+ (tested on Node.js 26)
- A local copy of [Mishkal](https://github.com/linuxscout/mishkal) / `mishkal-webserver.exe` (or point `MISHKAL_DIR` to its directory)

```bash
git clone https://github.com/mdananga/harakat-tashkeel.git
cd harakat-tashkeel
npm install
npm start
```

Open `http://127.0.0.1:3456` in your browser.

**Optional environment variables:**

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `PORT` | `3456` | Local HTTP server port |
| `MISHKAL_DIR` | `./mishkal-engine` | Path to the folder containing Mishkal (`mishkal-webserver.exe`) |

```powershell
$env:MISHKAL_DIR = "C:\path\to\mishkal-engine"
$env:PORT = "3456"
npm start
```

---

## How to Use

1. **Choose your engine:** Use **Offline (Mishkal)** for free local diacritization, or **Hybrid (Mishkal + AI)** if your text contains typos, OCR noise, or rare/modern words.
2. *(Optional)* **Configure BYOK:** Click **API Settings**, select **Google Gemini** or **OpenAI / Compatible**, paste your API key, and click **Save & Use Hybrid AI**.
3. **Enter or upload text:** Paste Arabic text, click a sample button, or upload a `.txt`, `.md`, `.docx`, or `.pdf` file.
4. **Select a mode:** Pick **Full Tashkeel**, **Reduced**, **Strip Harakat**, or **Normalize**, and adjust the I'rab / Mushaf ID options.
5. **Run:** Click **Add Harakat** (or press `Ctrl+Enter`).
6. **Refine & export:** Click any word to choose alternative harakat, edit manually, or revert an AI repair. Export as `.txt`, `.md`, `.docx`, `.pdf`, or click **Copy**.

---

## Bahasa Indonesia

**Harakat Tashkeel** adalah aplikasi web bilingual (Inggris & Indonesia) untuk memberi harakat teks Arab otomatis (tashkeel / vocalizer) menggunakan mesin **Mishkal offline** dan mode **Hibrida (Mishkal + AI BYOK)** yang hemat token.

### Keunggulan Utama

- **Gratis & Offline dulu:** Semua teks selalu diproses oleh Mishkal lokal terlebih dahulu (0 token).
- **Mode Hibrida hemat token:** Saat mode **Hibrida (Mishkal + AI)** aktif, aplikasi **tidak** mengirim seluruh paragraf ke AI. Hanya kata yang bermasalah (salah ketik, angka/simbol OCR di tengah kata, huruf berulang, harakat rusak, atau kata yang tidak terdaftar di kamus Mishkal) yang dikirim dalam format JSON ringkas. Jika tidak ada kata bermasalah, API AI tidak dipanggil sama sekali (0 token).
- **BYOK (Bring Your Own Key):** Mendukung Google Gemini (`gemini-3-flash`) dan OpenAI-compatible API (OpenAI, Groq, OpenRouter). API key disimpan lokal di browser Anda (`localStorage`).
- **Impor & Ekspor dokumen:** Mendukung file `.txt`, `.md`, Word (`.docx`), dan PDF (`.pdf`). Ekspor PDF membutuhkan Microsoft Edge atau Google Chrome terpasang.
- **Edit per kata & kembalikan 1 klik:** Klik kata mana saja untuk memilih alternatif harakat dari Mishkal, edit manual, atau mengembalikan kata asli hasil perbaikan AI.
- **Opsi gaya Mushaf Indonesia:** Tersedia opsi melengkapi harakat yang kurang agar lebih mudah dibaca.

### Cara Menjalankan (Windows Portable)

1. Unduh `harakat-tashkeel-portable-win.zip` dari halaman [Releases](https://github.com/mdananga/harakat-tashkeel/releases).
2. Ekstrak seluruh isi zip ke folder mana saja (misalnya `D:\Harakat-Tashkeel`).
3. Klik dua kali **`Mishkal-Tashkeel.bat`**.
4. Browser akan terbuka otomatis di `http://127.0.0.1:3456`. Biarkan jendela terminal terbuka selama aplikasi digunakan.

---

## Credits & Attribution

Harakat Tashkeel would not exist without **Mishkal**, the open-source Arabic text vocalization software created by:

- **Taha Zerrouki (طه زروقي)** ([`@linuxscout`](https://github.com/linuxscout))
  - Official Repository: [https://github.com/linuxscout/mishkal](https://github.com/linuxscout/mishkal)
  - Website: [https://tahadz.com](https://tahadz.com) | [http://tashkeel.qutrub.org](http://tashkeel.qutrub.org)

Contributors credited in Mishkal's `docs/THANKS.txt`:
Abdelwahab Djoudi, Sohaib Afifi, Assem Chelli, Bassem Jarkas, Ibrahim Bounehasse, Mohamed Attia, Dr. Nada Ghoneim, Waleed Alhassan, Mohamed Chaaban, Mos'ab alZu'bi, Taha munzir, and Walid Ziouche.

See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for full details and npm dependency credits.

---

## License

This repository is licensed under the **GNU General Public License v3.0 or later (`GPL-3.0-or-later`)**; see [LICENSE](LICENSE).

- Upstream **[linuxscout/mishkal](https://github.com/linuxscout/mishkal)** is licensed under **GPL-3.0**.
- The portable Windows release bundles a 2013 desktop snapshot of `mishkal-engine` whose `docs/COPYING.txt` specifies **GPL-2.0**.

If you redistribute modified versions or portable builds, please preserve attribution to Taha Zerrouki / Mishkal and comply with the GNU GPL terms.

---

## Contributing

Issues, bug reports, and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.
