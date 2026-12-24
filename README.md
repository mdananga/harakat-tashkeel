<div align="center">

# Harakat Tashkeel

**Aplikasi pemberi harakat (tashkeel) Arab gundul otomatis 100% offline untuk Windows & Web, lengkap dengan Hybrid AI Repair (BYOK) yang hemat token.**

*Automatic Arabic diacritizer (tashkeel / harakat / vowelizer) powered by offline [Ichkil](https://github.com/Ichkil/ichkil-js) ONNX (`v0.3.0`), neural top-K word suggestions, Word/PDF import & export, and token-saving Hybrid BYOK AI repair. Android app also available.*

<p>
  <a href="https://github.com/mdananga/harakat-tashkeel/releases/download/v1.1.0/harakat-tashkeel-portable-win.zip">
    <img src="https://img.shields.io/badge/Download_Windows-v1.1.0_(Portable_ZIP)-0D6E6E?style=for-the-badge&logo=windows&logoColor=white" alt="Download Harakat Tashkeel v1.1.0 Windows Portable ZIP - offline Arabic diacritizer and pemberi harakat" />
  </a>
  &nbsp;
  <a href="https://github.com/mdananga/harakat-tashkeel-android/releases/download/v1.0.4/harakat-tashkeel-v1.0.4-arm64-v8a.apk">
    <img src="https://img.shields.io/badge/Download_APK_Android-v1.0.4_(Most_Phones)-1F6F5B?style=for-the-badge&logo=android&logoColor=white" alt="Download Harakat Tashkeel Android APK v1.0.4 arm64-v8a - offline Arabic diacritizer with OCR" />
  </a>
</p>

<p>
  <a href="https://github.com/mdananga/harakat-tashkeel/releases/latest">
    <img src="https://img.shields.io/github/v/release/mdananga/harakat-tashkeel?label=Windows%2FWeb&color=0D6E6E" alt="Latest release of Harakat Tashkeel Windows and Web" />
  </a>
  <a href="https://github.com/mdananga/harakat-tashkeel-android">
    <img src="https://img.shields.io/github/v/release/mdananga/harakat-tashkeel-android?label=Android&color=1F6F5B" alt="Latest release of Harakat Tashkeel Android" />
  </a>
  <a href="https://github.com/Ichkil/ichkil-js">
    <img src="https://img.shields.io/badge/Engine-Ichkil%20ONNX%20v0.3.0-374151.svg" alt="Powered by Ichkil ONNX v0.3.0" />
  </a>
  <a href="./LICENSE">
    <img src="https://img.shields.io/badge/License-GPL--3.0-blue.svg" alt="GNU GPL v3.0 License" />
  </a>
</p>

<p>
  <a href="#unduh-langsung-mudah-untuk-orang-awam"><strong>Unduh Langsung</strong></a> &nbsp;|&nbsp;
  <a href="#tampilan-aplikasi-web--desktop">Screenshot</a> &nbsp;|&nbsp;
  <a href="#tersedia-juga-versi-android">Versi Android</a> &nbsp;|&nbsp;
  <a href="#bahasa-indonesia">Bahasa Indonesia</a> &nbsp;|&nbsp;
  <a href="#english">English</a>
</p>

</div>

---

## Unduh Langsung (Mudah untuk Orang Awam)

Tidak perlu bingung mencari tombol di menu GitHub. **Langsung klik salah satu tombol di atas** atau pilih link di bawah sesuai perangkat Anda:

| Perangkat | Link Download Langsung | Ukuran | Keterangan |
| :--- | :--- | :---: | :--- |
| **Laptop / PC Windows (disarankan)** | [**Download Windows Portable ZIP (v1.1.0)**](https://github.com/mdananga/harakat-tashkeel/releases/download/v1.1.0/harakat-tashkeel-portable-win.zip) | 107,2 MB | Tanpa instalasi Node.js atau Python. Tinggal ekstrak lalu jalankan. |
| **HP Android modern (disarankan)** | [**Download APK Android `arm64-v8a` (v1.0.4)**](https://github.com/mdananga/harakat-tashkeel-android/releases/download/v1.0.4/harakat-tashkeel-v1.0.4-arm64-v8a.apk) | 35,1 MB | Untuk hampir semua HP Android keluaran sekarang (64-bit). Ada OCR kamera foto kitab. |
| HP Android lama | [Download APK Android `armeabi-v7a` (v1.0.4)](https://github.com/mdananga/harakat-tashkeel-android/releases/download/v1.0.4/harakat-tashkeel-v1.0.4-armeabi-v7a.apk) | 34,4 MB | Untuk HP Android lama (32-bit). |
| Emulator Android di PC | [Download APK Android `x86_64` (v1.0.4)](https://github.com/mdananga/harakat-tashkeel-android/releases/download/v1.0.4/harakat-tashkeel-v1.0.4-x86_64.apk) | 36,1 MB | Untuk emulator Android di komputer. |

Lihat juga [Halaman Rilis Windows/Web](https://github.com/mdananga/harakat-tashkeel/releases/latest) serta [Repo & Rilis Versi Android](https://github.com/mdananga/harakat-tashkeel-android/releases/latest) (termasuk [`SHA256SUMS.txt`](https://github.com/mdananga/harakat-tashkeel-android/releases/download/v1.0.4/SHA256SUMS.txt)).

### Cara Pakai di Windows (Langkah Singkat)

1. **Klik link Windows Portable ZIP di atas**, lalu tunggu sampai file `harakat-tashkeel-portable-win.zip` selesai diunduh.
2. **Ekstrak (Unzip)** seluruh isi file ke folder mana saja, misalnya `D:\Harakat-Tashkeel` atau Desktop. *(Jangan dijalankan langsung dari dalam jendela ZIP.)*
3. **Klik dua kali file `Harakat-Tashkeel.bat`**.
4. Browser akan terbuka otomatis di alamat `http://127.0.0.1:3456`. Biarkan jendela hitam (terminal) tetap terbuka selama aplikasi digunakan.
5. **Selesai.** Aplikasi langsung siap dipakai **100% offline** tanpa login dan tanpa API key.

> *Tips:* Untuk ekspor ke file **PDF**, pastikan Microsoft Edge atau Google Chrome sudah terpasang di Windows Anda.

### Cara Pasang di HP Android (Langkah Singkat)

1. **Ketuk link APK `arm64-v8a` di atas.** Jika browser menampilkan *"File mungkin berbahaya"*, itu peringatan standar untuk APK di luar Play Store. Ketuk **Tetap download**.
2. **Buka file APK** dari notifikasi atau aplikasi **File / Unduhan**, lalu aktifkan **Izinkan dari sumber ini** jika diminta.
3. Jika **Google Play Protect** menampilkan peringatan *"Aplikasi tidak dikenal"* (karena APK open source ini tidak diunggah ke Play Store / debug-signed), ketuk **Detail selengkapnya** lalu **Tetap instal**.
4. **Selesai.** Saat pertama dibuka, mode **100% offline** langsung siap dipakai.

> *Catatan:* Jika muncul pesan *"Aplikasi tidak terinstal"* pada `arm64-v8a`, unduh versi `armeabi-v7a`.

---

## Tampilan Aplikasi (Web & Desktop)

| Halaman Utama (Offline Ichkil ONNX) | Hasil Harakat Interaktif | Pengaturan Hybrid AI Repair (BYOK) |
| :---: | :---: | :---: |
| <img src="./docs/screenshot-home.png" alt="Harakat Tashkeel web and desktop home screen with Arabic input and offline Ichkil ONNX mode" width="280" /> | <img src="./docs/screenshot-result.png" alt="Vocalized Arabic output (hasil harakat otomatis) with low-confidence highlights and Word/PDF export" width="280" /> | <img src="./docs/screenshot-hybrid-ai-settings.png" alt="Hybrid AI Repair BYOK settings modal for Google Gemini and OpenAI-compatible APIs" width="280" /> |
| Tempel teks Arab atau unggah `.txt`, `.md`, `.docx`, dan `.pdf`. | Klik kata mana saja untuk memilih alternatif neural atau mengedit harakat manual. | Opsional: masukkan API key Gemini atau OpenAI-compatible Anda sendiri. |

---

## Tersedia Juga Versi Android

Ingin memberi harakat teks Arab gundul atau **memindai foto kitab kuning langsung dari kamera HP** secara offline? Gunakan repository pendamping **[`mdananga/harakat-tashkeel-android`](https://github.com/mdananga/harakat-tashkeel-android)** (Kotlin, Jetpack Compose, Material 3, lisensi MIT).

| Beranda (Default Offline) | OCR Foto Kitab & Crop | Hasil Interaktif |
| :---: | :---: | :---: |
| <img src="https://raw.githubusercontent.com/mdananga/harakat-tashkeel-android/main/docs/screenshots/01-home-offline.jpg" alt="Harakat Tashkeel Android home screen preview in 100% offline Arabic diacritizer mode" width="210" /> | <img src="https://raw.githubusercontent.com/mdananga/harakat-tashkeel-android/main/docs/screenshots/02-camera-ocr.jpg" alt="Harakat Tashkeel Android camera OCR preview for Arabic book pages with Tesseract Offline" width="210" /> | <img src="https://raw.githubusercontent.com/mdananga/harakat-tashkeel-android/main/docs/screenshots/03-result-interactive.jpg" alt="Harakat Tashkeel Android interactive vocalized Arabic result and export buttons" width="210" /> |

- **Download APK langsung (`arm64-v8a`, `v1.0.4`, 35,1 MB):** [harakat-tashkeel-v1.0.4-arm64-v8a.apk](https://github.com/mdananga/harakat-tashkeel-android/releases/download/v1.0.4/harakat-tashkeel-v1.0.4-arm64-v8a.apk)
- **Fitur unggulan Android:** Ichkil ONNX `v0.3.0` offline, OCR foto kitab via **Tesseract Offline** (`ara.traineddata`) + opsi Vision AI, bingkai crop kamera, koreksi kata + keypad harakat manual, ekspor PDF Arab RTL (`Amiri`), serta perbaikan AI opsional (proxy gratis atau BYOK).
- **Repository & dokumentasi lengkap:** [github.com/mdananga/harakat-tashkeel-android](https://github.com/mdananga/harakat-tashkeel-android)

*Pratinjau tampilan Android di atas merupakan ilustrasi antarmuka berdasarkan desain Material 3 Harakat Tashkeel Android.*

---

## Bahasa Indonesia

**Harakat Tashkeel** adalah aplikasi web dan desktop (Windows Portable) open source dwibahasa (**Indonesia & Inggris**) untuk memberi harakat (tashkeel / syakal) teks Arab gundul secara otomatis. Cocok untuk santri, pelajar bahasa Arab, mahasiswa, dosen, penulis, maupun peneliti yang mengolah teks Arab atau kitab kuning dalam format teks, Word (`.docx`), Markdown (`.md`), dan PDF (`.pdf`).

> **Pembaruan mesin v1.1.0:** Mulai versi `v1.1.0`, mesin offline memakai **[Ichkil](https://github.com/Ichkil/ichkil-js)** (ONNX `v0.3.0`, MIT) karya **Maaouia BenHamed (`@ichkil`)** langsung di Node.js tanpa server terpisah. Versi `1.0.0` sebelumnya memakai **[Mishkal](https://github.com/linuxscout/mishkal)** karya **Taha Zerrouki (`@linuxscout`)**.

### Keunggulan Utama

- **100% Offline & Gratis Dulu:** Semua teks selalu diproses lokal oleh **Ichkil ONNX `v0.3.0`** (~10-30 ms per kalimat di CPU) tanpa `mishkal-webserver.exe`, tanpa port `8080`, dan tanpa Python.
- **Mode Hibrida Hemat Token (BYOK):** Saat mode **Hibrida (Ichkil + AI)** diaktifkan, aplikasi **tidak** mengirim seluruh paragraf ke AI. Hanya kata bermasalah yang dikirim dalam format JSON ringkas (maksimal 40 kata per permintaan):
  - Angka atau artefak OCR di dalam kata Arab (misalnya `كت3اب`)
  - Salah ketik huruf berulang (3+ huruf sama seperti `كتببب` atau `ةة`)
  - Urutan harakat rusak
  - Kata Arab (2+ huruf) yang tidak mendapat harakat sama sekali
  - Kata dengan tingkat keyakinan model Ichkil di bawah **`75%`** (`0.75`)
  Jika tidak ada kata bermasalah, API AI **tidak dipanggil sama sekali (0 token)**.
- **Saran Alternatif Neural (Top-K):** Klik kata mana saja untuk melihat kandidat harakat lain dari model Ichkil, persen keyakinan model, edit manual, atau tombol mengembalikan kata asli sebelum perbaikan AI. Kata dengan keyakinan `< 75%` ditandai garis bawah putus-putus warna amber.
- **4 Mode Pemrosesan Native:** `Full Tashkeel` (harakat lengkap), `Reduced` (harakat ringkas), `Strip Harakat` (hapus harakat), dan `Normalize` (normalisasi huruf Arab), plus saklar **I'rab** yang rapi untuk tanda baca yang menempel (misalnya `الْحَكِيمُ:` -> `الْحَكِيم:`).
- **Impor & Ekspor Dokumen:** Mendukung impor dan ekspor `.txt`, `.md`, Word (`.docx`), dan PDF (`.pdf`). Ekspor PDF memakai Microsoft Edge atau Google Chrome yang terpasang.
- **Privasi BYOK:** Mendukung **Google Gemini** (`gemini-3-flash`) dan **API kompatibel OpenAI** (OpenAI, Groq, OpenRouter, Base URL kustom). API key disimpan lokal di browser Anda (`localStorage`).

---

## English

**Harakat Tashkeel** is a bilingual (**English & Indonesian**) open-source web and Windows portable desktop app for **automatic Arabic diacritization (tashkeel / harakat / vowelization)**. It runs the **Ichkil ONNX `v0.3.0`** neural engine locally and pairs it with optional, token-saving **Hybrid BYOK AI Repair** plus Word (`.docx`), Markdown (`.md`), and PDF (`.pdf`) import and export.

Looking for the mobile app with camera OCR? See **[Harakat Tashkeel Android](https://github.com/mdananga/harakat-tashkeel-android)** or grab the APK directly below.

### Easy Downloads (Non-Technical Users)

- **Windows Portable ZIP (`v1.1.0`, 107.2 MB, recommended for PC):** [Download `harakat-tashkeel-portable-win.zip`](https://github.com/mdananga/harakat-tashkeel/releases/download/v1.1.0/harakat-tashkeel-portable-win.zip) (extract and double-click `Harakat-Tashkeel.bat`, no Node.js or Python needed)
- **Android APK `arm64-v8a` (`v1.0.4`, 35.1 MB, recommended for modern phones):** [Download `harakat-tashkeel-v1.0.4-arm64-v8a.apk`](https://github.com/mdananga/harakat-tashkeel-android/releases/download/v1.0.4/harakat-tashkeel-v1.0.4-arm64-v8a.apk)
- **Older Android (`armeabi-v7a`, 34.4 MB):** [Download APK](https://github.com/mdananga/harakat-tashkeel-android/releases/download/v1.0.4/harakat-tashkeel-v1.0.4-armeabi-v7a.apk) | **Android emulator (`x86_64`, 36.1 MB):** [Download APK](https://github.com/mdananga/harakat-tashkeel-android/releases/download/v1.0.4/harakat-tashkeel-v1.0.4-x86_64.apk)

### What's New in v1.1.0

- **Neural Offline Engine (Ichkil ONNX `v0.3.0`):** Pure Node.js + `onnxruntime-node` inference (~10-30 ms per sentence on CPU), replacing the legacy Mishkal v0.5 (2013) webserver subprocess.
- **No External Engine Server:** Zero background `mishkal-webserver.exe`, zero extra port `8080`, zero Python fallback.
- **Confidence-Guided Hybrid AI Repair:** Uses per-character softmax confidence from Ichkil logits (`AI_CONFIDENCE_THRESHOLD = 0.75`) plus OCR/typo detection so AI only inspects uncertain or damaged words.
- **Real Neural Top-K Suggestions:** Click any word to pick real neural alternatives (including pairwise top-2 combinations, e.g., `وَجِدَ` -> `وَجَدَ`) and view the model confidence score.
- **Subtle Low-Confidence Highlight:** Words below `75%` confidence get a dashed amber underline for quick manual review.

### Why Hybrid (Ichkil ONNX + AI BYOK) Saves Tokens

Most LLM-based Arabic diacritizers send every paragraph to an API on every run. **Harakat Tashkeel does the opposite:**

1. **Offline Ichkil ONNX runs first (0 tokens, free):** Text is vocalized locally using Ichkil's neural ONNX model (`model.onnx`, ~21 MB).
2. **Targeted word inspection:** `needsAiRepair()` flags **only** problem words:
   - Digits or ASCII/OCR artifacts inside Arabic words (e.g., `كت3اب`)
   - Repeated character typos (3+ repeated letters such as `كتببب`, or `ةة`)
   - Broken consecutive harakat marks
   - Arabic words (2+ letters) left with **0 harakat**
   - Words where Ichkil's per-character softmax confidence falls below **`0.75`**
3. **Skip AI completely when clean:** If 0 words are flagged, **no API call is sent** (`AI skipped (0 flagged, 0 tokens)`).
4. **Compact JSON batching when needed:** Only flagged words are sent with a ±2-word context window (up to 40 words per request):
   ```json
   [{"i":0,"w":"كت3اب","ctx":"..."}]
   ```
   The model returns only the repaired words:
   ```json
   [{"i":0,"f":"كِتَابٌ"}]
   ```
5. **Real token reporting & one-click revert:** Token usage comes directly from the provider response (`usageMetadata.totalTokenCount` for Gemini or `usage.total_tokens` for OpenAI-compatible APIs). AI-repaired words are highlighted in teal and can be reverted to the original form in one click.

### Bring Your Own Key (BYOK)

- Supported providers: **Google Gemini** (`aistudio.google.com`, default `gemini-3-flash` with automatic compatible-model fallback) and **OpenAI-compatible APIs** (OpenAI, Groq, OpenRouter, custom Base URL).
- API keys are stored **locally in your browser's `localStorage`** and sent only when you trigger Hybrid AI Repair.

### Features

- **Four Native Processing Modes:**
  - **Full Tashkeel (`Tashkeel2`):** Full vowel marks + neural top-K word suggestions
  - **Reduced (`ReduceTashkeel`):** Essential harakat only (shadda, tanwin, disambiguating vowels)
  - **Strip Harakat (`StripHarakat`):** Removes all diacritics
  - **Normalize (`Normalize`):** Standardizes hamza, alef, Farsi yeh/keheh/heh, and tatweel
- **Fine Controls:** Punctuation-aware **I'rab** toggle (`الْحَكِيمُ:` -> `الْحَكِيم:`), adjustable Arabic font size (`A-` / `A+`), and built-in sample texts (`Greeting`, `Wisdom`, `Modern News`, `Classical Prose`).
- **Interactive Word Editor:** Click any word to pick neural alternatives, edit manually, inspect confidence, or revert an AI repair.
- **Document Import & Export:** Import `.txt`, `.md`, `.docx`, `.pdf`. Export Copy, Use as Input, `.txt`, `.md`, Word (`.docx`), and PDF (`.pdf`, rendered via installed Microsoft Edge or Google Chrome).
- **Bilingual UI & Live Progress:** Instant `EN` / `ID` toggle and real-time NDJSON progress bar.

### How to Use

1. **Choose your engine:** Use **Offline (Ichkil)** for free local diacritization, or **Hybrid (Ichkil + AI)** for text with typos, OCR noise, or rare/ambiguous words.
2. *(Optional)* **Configure BYOK:** Click **API Settings**, choose **Google Gemini** or **OpenAI / Compatible**, paste your API key, and click **Save & Use Hybrid AI**.
3. **Enter or upload text:** Paste Arabic text, pick a sample, or upload a `.txt`, `.md`, `.docx`, or `.pdf` file.
4. **Select a mode:** Pick **Full Tashkeel**, **Reduced**, **Strip Harakat**, or **Normalize**, and adjust the I'rab toggle.
5. **Run:** Click **Add Harakat** (or press `Ctrl+Enter`).
6. **Refine & export:** Click any word (especially amber-underlined low-confidence words) to pick alternatives, edit manually, or revert an AI repair. Export as `.txt`, `.md`, `.docx`, `.pdf`, or click **Copy**.

---

## Run from Source (Developers)

**Prerequisites:** Node.js 18+ (tested on Node.js 26)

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

This repository (`harakat-tashkeel` web/desktop) is licensed under the **GNU General Public License v3.0 or later (`GPL-3.0-or-later`)**; see [LICENSE](LICENSE).

- Upstream **[Ichkil](https://github.com/Ichkil/ichkil-js)** and **[ONNX Runtime Node](https://github.com/microsoft/onnxruntime)** are distributed under the **MIT License**.
- The companion **[Harakat Tashkeel Android](https://github.com/mdananga/harakat-tashkeel-android)** repository is licensed separately under the **MIT License**.

---

## Contributing

Issues, bug reports, and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.
