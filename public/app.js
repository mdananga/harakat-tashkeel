const I18N = {
  en: {
    pageTitle: "Harakat Tashkeel: Arabic Diacritizer & Pemberi Harakat",
    appTitle: "Harakat Tashkeel",
    appSubtitle: "Arabic Diacritizer & Vowelizer (Ichkil ONNX + AI API)",
    statusChecking: "Loading model...",
    statusReady: "Ichkil ONNX Ready",
    statusFallback: "Model Ready on First Run",
    statusError: "Engine Offline",
    samplesLabel: "Try a sample:",
    sampleGreeting: "Greeting",
    sampleProverb: "Wisdom",
    sampleNews: "Modern News",
    sampleClassical: "Classical Prose",
    inputTitle: "Arabic Input",
    btnUpload: "Upload (.txt/.md/Word/PDF)",
    btnPaste: "Paste",
    btnClear: "Clear",
    inputPlaceholder: "Type or paste Arabic text without harakat here...",
    modeFull: "Full Tashkeel",
    modeFullDesc: "All vowel marks + word suggestions",
    modeReduced: "Reduced",
    modeReducedDesc: "Essential harakat only",
    modeStrip: "Strip Harakat",
    modeStripDesc: "Remove all diacritics",
    modeNormalize: "Normalize",
    modeNormalizeDesc: "Standardize hamza & alef",
    optLastMark: "Vocalize word endings (I'rab)",
    btnProcess: "Add Harakat",
    btnProcessing: "Processing...",
    progressLabel: "Processing...",
    progressLines: "lines",
    progressAiRepair: "Repairing flagged words with AI",
    progressWords: "words",
    engineOffline: "Offline (Ichkil)",
    engineOnline: "Hybrid (Ichkil + AI)",
    btnApiSettings: "API Settings",
    aiModalTitle: "Hybrid AI Repair Settings (BYOK)",
    aiModalDesc:
      "Offline Ichkil ONNX runs first for free (0 tokens). Your AI API key is only used to inspect and fix low-confidence words, typos, or OCR artifacts flagged by Ichkil, keeping token usage minimal. Your API key is stored locally in your browser.",
    aiProviderLabel: "Provider",
    aiBaseUrlLabel: "Base URL",
    aiModelLabel: "Model",
    aiKeyLabel: "API Key",
    btnSaveSettings: "Save & Use Hybrid AI",
    toastNeedApiKey: "Please enter your API Key first to use Hybrid AI Repair.",
    toastAiSaved: "Hybrid AI Repair settings saved!",
    outputHintAiSkipped: "AI skipped (0 flagged, 0 tokens)",
    outputHintAiFixed: "AI fixed",
    outputHintTokens: "tokens",
    popoverAiFixedFrom: "AI fixed from:",
    popoverLowConf: "Model confidence:",
    outputTitle: "Vocalized Result",
    outputHintIdle: "Result will appear here",
    outputHintReady: "Done",
    btnMoveToInput: "Use as Input",
    btnDownloadTxt: ".txt",
    btnDownloadMd: ".md",
    btnDownloadDocx: "Word",
    btnDownloadPdf: "PDF",
    btnCopy: "Copy",
    emptyStateText:
      'Enter Arabic text on the left and click "Add Harakat" to see the diacritized result.',
    interactiveTip:
      "Tip: Click any word above to pick alternative harakat or edit it manually.",
    guideStep1: "Paste Arabic text or pick a sample above.",
    guideStep2: "Choose Full or Reduced Tashkeel and click Add Harakat.",
    guideStep3: "Click any word to adjust its harakat, then Copy or Download.",
    popoverTitle: "Choose Harakat",
    popoverApply: "Apply",
    statsWords: "words",
    statsChars: "chars",
    toastCopied: "Copied to clipboard!",
    toastEmpty: "Please enter some Arabic text first.",
    toastError: "Failed to process text: ",
    toastPasted: "Text pasted from clipboard.",
    toastPasteFailed: "Clipboard permission denied. Please paste manually (Ctrl+V).",
  },
  id: {
    pageTitle: "Harakat Tashkeel: Pemberi Harakat Arab Otomatis",
    appTitle: "Harakat Tashkeel",
    appSubtitle: "Pemberi Harakat Arab Otomatis (Ichkil ONNX + AI API)",
    statusChecking: "Memuat model...",
    statusReady: "Ichkil ONNX Siap",
    statusFallback: "Model Siap Saat Dipakai",
    statusError: "Mesin Offline",
    samplesLabel: "Coba contoh:",
    sampleGreeting: "Salam",
    sampleProverb: "Kata Bijak",
    sampleNews: "Berita Modern",
    sampleClassical: "Prosa Klasik",
    inputTitle: "Teks Arab (Input)",
    btnUpload: "Unggah (.txt/.md/Word/PDF)",
    btnPaste: "Tempel",
    btnClear: "Hapus",
    inputPlaceholder: "Ketik atau tempel teks Arab tanpa harakat di sini...",
    modeFull: "Harakat Lengkap",
    modeFullDesc: "Semua harakat + saran alternatif kata",
    modeReduced: "Harakat Ringkas",
    modeReducedDesc: "Hanya harakat penting",
    modeStrip: "Hapus Harakat",
    modeStripDesc: "Bersihkan semua harakat",
    modeNormalize: "Normalisasi",
    modeNormalizeDesc: "Seragamkan hamzah & alif",
    optLastMark: "Beri harakat akhir kata (I'rab)",
    btnProcess: "Beri Harakat",
    btnProcessing: "Memproses...",
    progressLabel: "Memproses...",
    progressLines: "baris",
    progressAiRepair: "Memperbaiki kata bermasalah dengan AI",
    progressWords: "kata",
    engineOffline: "Offline (Ichkil)",
    engineOnline: "Hibrida (Ichkil + AI)",
    btnApiSettings: "Pengaturan API",
    aiModalTitle: "Pengaturan Perbaikan AI Hibrida (BYOK)",
    aiModalDesc:
      "Ichkil ONNX offline berjalan dulu secara gratis (0 token). API key AI Anda hanya dipakai untuk memeriksa dan memperbaiki kata yang ditandai kurang yakin, salah ketik, atau rusak OCR oleh Ichkil agar hemat token. API key hanya disimpan lokal di browser Anda.",
    aiProviderLabel: "Penyedia (Provider)",
    aiBaseUrlLabel: "Base URL",
    aiModelLabel: "Model",
    aiKeyLabel: "API Key",
    btnSaveSettings: "Simpan & Pakai AI Hibrida",
    toastNeedApiKey: "Masukkan API Key terlebih dahulu untuk memakai AI Hibrida.",
    toastAiSaved: "Pengaturan AI Hibrida disimpan!",
    outputHintAiSkipped: "AI dilewati (0 kata bermasalah, 0 token)",
    outputHintAiFixed: "AI perbaiki",
    outputHintTokens: "token",
    popoverAiFixedFrom: "Diperbaiki AI dari:",
    popoverLowConf: "Keyakinan model:",
    outputTitle: "Hasil Berharakat",
    outputHintIdle: "Hasil akan muncul di sini",
    outputHintReady: "Selesai",
    btnMoveToInput: "Jadikan Input",
    btnDownloadTxt: ".txt",
    btnDownloadMd: ".md",
    btnDownloadDocx: "Word",
    btnDownloadPdf: "PDF",
    btnCopy: "Salin",
    emptyStateText:
      'Masukkan teks Arab di sebelah kiri lalu klik "Beri Harakat" untuk melihat hasilnya.',
    interactiveTip:
      "Tips: Klik kata mana saja di atas untuk memilih alternatif harakat atau mengedit manual.",
    guideStep1: "Tempel teks Arab atau pilih salah satu contoh di atas.",
    guideStep2: "Pilih Harakat Lengkap atau Ringkas lalu klik Beri Harakat.",
    guideStep3: "Klik kata untuk menyesuaikan harakat, lalu Salin atau Unduh.",
    popoverTitle: "Pilih Harakat",
    popoverApply: "Terapkan",
    statsWords: "kata",
    statsChars: "karakter",
    toastCopied: "Teks berhasil disalin!",
    toastEmpty: "Masukkan teks Arab terlebih dahulu.",
    toastError: "Gagal memproses teks: ",
    toastPasted: "Teks ditempel dari papan klip.",
    toastPasteFailed: "Izin papan klip ditolak. Silakan tempel manual (Ctrl+V).",
  },
};

const SAMPLES = {
  greeting: "السلام عليكم ورحمة الله وبركاته، أهلا وسهلا بكم في هذا البرنامج المفيد.",
  proverb: "من جد وجد ومن زرع حصد، والعلم نور يهدي إلى الطريق المستقيم.",
  news: "أعلنت وزارة التعليم عن إطلاق مبادرة جديدة لدعم القراءة والكتابة باللغة العربية.",
  classical: "قال الحكيم: اعمل لدنياك كأنك تعيش أبدا، واعمل لآخرتك كأنك تموت غدا.",
};

let currentLang = localStorage.getItem("mishkal_ui_lang") || "en";
if (!I18N[currentLang]) currentLang = "en";

let currentMode = "Tashkeel2";
let currentEngine = localStorage.getItem("harakat_engine") || "ichkil";
if (currentEngine !== "ai") currentEngine = "ichkil";
let aiConfig = (() => {
  try {
    return JSON.parse(localStorage.getItem("harakat_ai_config") || localStorage.getItem("mishkal_ai_config") || "null") || {
      provider: "gemini",
      baseUrl: "https://api.openai.com/v1",
      model: "gemini-3-flash",
      apiKey: "",
    };
  } catch {
    return { provider: "gemini", baseUrl: "https://api.openai.com/v1", model: "gemini-3-flash", apiKey: "" };
  }
})();
let currentLines = [];
let currentPlainText = "";
let lastElapsedSec = null;
let lastAiStats = null;
let outputFontRem = 1.95;
let activeTokenPos = null; // { lineIdx, tokIdx, el }

const $ = (id) => document.getElementById(id);

function t(key) {
  return I18N[currentLang][key] || I18N.en[key] || key;
}

function applyTranslations() {
  document.documentElement.lang = currentLang;
  document.title = t("pageTitle");
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key) el.textContent = t(key);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (key) el.setAttribute("placeholder", t(key));
  });
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === currentLang);
  });
  if (lastElapsedSec !== null && (currentPlainText.trim() || currentLines.length > 0)) {
    $("outputHint").textContent = formatOutputHint();
  }
  updateInputStats();
}

function formatOutputHint() {
  let hint = `${t("outputHintReady")} · ${lastElapsedSec}s`;
  if (lastAiStats && lastAiStats.mode === "hybrid") {
    if (lastAiStats.skippedAi || lastAiStats.flaggedCount === 0) {
      hint += ` · ${t("outputHintAiSkipped")}`;
    } else {
      hint += ` · ${t("outputHintAiFixed")} ${lastAiStats.repairedCount}/${lastAiStats.flaggedCount}`;
      if (lastAiStats.totalTokens > 0) {
        hint += ` · ${lastAiStats.totalTokens} ${t("outputHintTokens")}`;
      }
    }
  }
  return hint;
}

function showToast(msg) {
  const toast = $("toast");
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.hidden = true;
  }, 2600);
}

function updateInputStats() {
  const val = $("inputText").value;
  const trimmed = val.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  $("inputStats").textContent = `${words} ${t("statsWords")} · ${val.length} ${t("statsChars")}`;
}

async function checkHealth() {
  const pill = $("engineStatus");
  const text = $("engineStatusText");
  try {
    const res = await fetch("/api/health");
    const data = await res.json();
    pill.classList.remove("status-checking", "status-ready", "status-error");
    if (data.ok && data.engineReady) {
      pill.classList.add("status-ready");
      text.textContent = t("statusReady");
    } else if (data.ok) {
      pill.classList.add("status-checking");
      text.textContent = t("statusFallback");
    } else {
      pill.classList.add("status-error");
      text.textContent = t("statusError");
    }
  } catch {
    pill.classList.remove("status-checking", "status-ready");
    pill.classList.add("status-error");
    text.textContent = t("statusError");
  }
}

function rebuildPlainTextFromLines() {
  currentPlainText = currentLines
    .map((tokens) => tokens.map((tok) => tok.chosen).join(" "))
    .join("\n");
}

function renderOutput() {
  const box = $("outputBox");
  const banner = $("interactiveBanner");
  box.innerHTML = "";
  box.style.fontSize = `${outputFontRem}rem`;

  const hasResult = Boolean(currentPlainText.trim()) || currentLines.length > 0;
  $("copyBtn").disabled = !hasResult;
  $("downloadTxtBtn").disabled = !hasResult;
  $("downloadMdBtn").disabled = !hasResult;
  $("downloadDocxBtn").disabled = !hasResult;
  $("downloadPdfBtn").disabled = !hasResult;
  $("moveToInputBtn").disabled = !hasResult;

  if (!hasResult) {
    banner.hidden = true;
    box.innerHTML = `
      <div class="empty-state" dir="ltr">
        <div class="empty-arabic" lang="ar" dir="rtl">السَّلَامُ عَلَيْكُمْ</div>
        <p>${t("emptyStateText")}</p>
      </div>
    `;
    $("outputHint").textContent = t("outputHintIdle");
    return;
  }

  if (currentLines.length > 0) {
    currentLines.forEach((tokens, lineIdx) => {
      const p = document.createElement("p");
      p.className = "output-line";
      if (tokens.length === 0) {
        p.innerHTML = "&nbsp;";
      } else {
        tokens.forEach((tok, tokIdx) => {
          const span = document.createElement("span");
          span.className = "word-token";
          if (tok.suggest && tok.suggest.length > 1) {
            span.classList.add("has-alts");
          }
          if (tok.lowConf && !tok.aiFixed) {
            span.classList.add("low-conf");
            if (typeof tok.confidence === "number") {
              span.title = `${t("popoverLowConf")} ${Math.round(tok.confidence * 100)}%`;
            }
          }
          if (tok.aiFixed) {
            span.classList.add("ai-fixed");
            if (tok.original) {
              span.title = `${t("popoverAiFixedFrom")} ${tok.original}`;
            }
          }
          span.textContent = tok.chosen;
          span.addEventListener("click", (e) => {
            e.stopPropagation();
            openWordPopover(lineIdx, tokIdx, span);
          });
          p.appendChild(span);
          p.appendChild(document.createTextNode(" "));
        });
      }
      box.appendChild(p);
    });
    banner.hidden = false;
  } else {
    banner.hidden = true;
    const div = document.createElement("div");
    div.className = "plain-output";
    div.textContent = currentPlainText;
    box.appendChild(div);
  }
}

function closePopover() {
  $("wordPopover").hidden = true;
  if (activeTokenPos?.el) {
    activeTokenPos.el.classList.remove("selected");
  }
  activeTokenPos = null;
}

function openWordPopover(lineIdx, tokIdx, el) {
  closePopover();
  const token = currentLines[lineIdx]?.[tokIdx];
  if (!token) return;

  activeTokenPos = { lineIdx, tokIdx, el };
  el.classList.add("selected");

  const pop = $("wordPopover");
  const aiNote = $("popoverAiNote");
  if (aiNote) {
    if (token.aiFixed && token.original) {
      aiNote.textContent = `${t("popoverAiFixedFrom")} ${token.original}`;
      aiNote.hidden = false;
    } else if (token.lowConf && typeof token.confidence === "number") {
      aiNote.textContent = `${t("popoverLowConf")} ${Math.round(token.confidence * 100)}%`;
      aiNote.hidden = false;
    } else {
      aiNote.textContent = "";
      aiNote.hidden = true;
    }
  }
  const list = $("popoverSuggestions");
  list.innerHTML = "";

  const suggestions = token.suggest && token.suggest.length ? token.suggest : [token.chosen];
  suggestions.forEach((sug) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "suggest-pill" + (sug === token.chosen ? " active" : "");
    btn.textContent = sug;
    btn.addEventListener("click", () => {
      applyWordEdit(sug);
    });
    list.appendChild(btn);
  });

  $("customWordInput").value = token.chosen;
  pop.hidden = false;

  const rect = el.getBoundingClientRect();
  const popRect = pop.getBoundingClientRect();
  let top = rect.bottom + 8;
  let left = rect.left + rect.width / 2 - popRect.width / 2;
  if (left < 12) left = 12;
  if (left + popRect.width > window.innerWidth - 12) {
    left = window.innerWidth - popRect.width - 12;
  }
  if (top + popRect.height > window.innerHeight - 12) {
    top = rect.top - popRect.height - 8;
  }
  pop.style.top = `${top}px`;
  pop.style.left = `${left}px`;
}

function applyWordEdit(newWord) {
  if (!activeTokenPos) return;
  const { lineIdx, tokIdx } = activeTokenPos;
  const cleaned = newWord.trim();
  if (!cleaned) return;
  currentLines[lineIdx][tokIdx].chosen = cleaned;
  if (!currentLines[lineIdx][tokIdx].suggest.includes(cleaned)) {
    currentLines[lineIdx][tokIdx].suggest.unshift(cleaned);
  }
  rebuildPlainTextFromLines();
  closePopover();
  renderOutput();
}

async function processText() {
  const text = $("inputText").value;
  if (!text.trim()) {
    showToast(t("toastEmpty"));
    return;
  }

  if (currentEngine === "ai" && !String(aiConfig.apiKey || "").trim()) {
    showToast(t("toastNeedApiKey"));
    openAiModal();
    return;
  }

  closePopover();
  const btn = $("processBtn");
  const spinner = $("btnSpinner");
  const btnText = $("processBtnText");
  const progressPanel = $("progressPanel");
  const progressLabel = $("progressLabel");
  const progressPercent = $("progressPercent");
  const progressFill = $("progressBarFill");
  const progressTrack = progressPanel.querySelector(".progress-track");

  const setProgress = (percent, done, total, phase = "mishkal", flaggedCount = 0) => {
    const pct = Math.max(0, Math.min(100, Number(percent) || 0));
    progressPercent.textContent = `${pct}%`;
    progressFill.style.width = `${pct}%`;
    progressTrack?.setAttribute("aria-valuenow", String(pct));
    if (phase === "ai-repair") {
      progressLabel.textContent = `${t("progressAiRepair")} (${flaggedCount} ${t("progressWords")})`;
    } else if (total > 1) {
      progressLabel.textContent = `${t("btnProcessing")} (${done}/${total} ${t("progressLines")})`;
    } else {
      progressLabel.textContent = t("btnProcessing");
    }
    btnText.textContent = `${t("btnProcessing")} ${pct}%`;
  };

  btn.disabled = true;
  spinner.hidden = false;
  progressPanel.hidden = false;
  setProgress(0, 0, 0);

  const start = performance.now();
  try {
    const res = await fetch("/api/process-stream", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        action: currentMode,
        lastMark: $("lastMarkCheck").checked,
        engine: currentEngine,
        aiConfig,
      }),
    });
    if (!res.ok || !res.body) {
      throw new Error(`HTTP ${res.status}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let finalResult = null;
    let lastUiUpdate = 0;

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        if (!line.trim()) continue;
        const evt = JSON.parse(line);
        if (evt.type === "progress") {
          const now = performance.now();
          if (now - lastUiUpdate > 80 || evt.percent === 100 || evt.done === 0 || evt.phase === "ai-repair") {
            setProgress(evt.percent, evt.done, evt.total, evt.phase, evt.flaggedCount || 0);
            lastUiUpdate = now;
          }
        } else if (evt.type === "result") {
          finalResult = evt;
        } else if (evt.type === "error") {
          throw new Error(evt.error || "Processing error");
        }
      }
    }

    if (buffer.trim()) {
      const evt = JSON.parse(buffer);
      if (evt.type === "result") finalResult = evt;
      else if (evt.type === "error") throw new Error(evt.error || "Processing error");
    }

    if (!finalResult) {
      throw new Error("No result received from server");
    }

    setProgress(100, 1, 1);
    currentLines = Array.isArray(finalResult.lines) ? finalResult.lines : [];
    currentPlainText = finalResult.plainText || "";
    lastElapsedSec = ((performance.now() - start) / 1000).toFixed(2);
    lastAiStats = finalResult.aiStats || null;
    $("outputHint").textContent = formatOutputHint();
    renderOutput();
    checkHealth();
  } catch (err) {
    showToast(`${t("toastError")}${err.message}`);
  } finally {
    btn.disabled = false;
    spinner.hidden = true;
    progressPanel.hidden = true;
    btnText.textContent = t("btnProcess");
  }
}

// Event Listeners
document.querySelectorAll(".lang-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentLang = btn.dataset.lang;
    localStorage.setItem("mishkal_ui_lang", currentLang);
    applyTranslations();
    checkHealth();
    if (!currentPlainText.trim() && currentLines.length === 0) {
      renderOutput();
    }
  });
});

document.querySelectorAll(".chip-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.sample;
    if (SAMPLES[key]) {
      $("inputText").value = SAMPLES[key];
      updateInputStats();
    }
  });
});

document.querySelectorAll(".mode-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentMode = btn.dataset.mode;
    document.querySelectorAll(".mode-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const showLastMark = currentMode === "Tashkeel2" || currentMode === "ReduceTashkeel";
    $("lastMarkWrapper").style.visibility = showLastMark ? "visible" : "hidden";
  });
});

$("inputText").addEventListener("input", updateInputStats);
$("inputText").addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    e.preventDefault();
    processText();
  }
});

$("processBtn").addEventListener("click", processText);

$("clearBtn").addEventListener("click", () => {
  $("inputText").value = "";
  updateInputStats();
});

$("pasteBtn").addEventListener("click", async () => {
  try {
    const txt = await navigator.clipboard.readText();
    $("inputText").value = txt;
    updateInputStats();
    showToast(t("toastPasted"));
  } catch {
    showToast(t("toastPasteFailed"));
  }
});

$("fileInput").addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const lower = file.name.toLowerCase();
    if (lower.endsWith(".docx") || lower.endsWith(".pdf")) {
      const arrayBuf = await file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuf);
      let binary = "";
      const chunkSize = 0x8000;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
      }
      const base64 = btoa(binary);
      const res = await fetch("/api/import-file", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name, base64 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      $("inputText").value = data.text || "";
    } else {
      $("inputText").value = await file.text();
    }
    updateInputStats();
  } catch (err) {
    showToast(`${t("toastError")}${err.message}`);
  } finally {
    e.target.value = "";
  }
});

$("copyBtn").addEventListener("click", async () => {
  if (!currentPlainText) return;
  await navigator.clipboard.writeText(currentPlainText);
  showToast(t("toastCopied"));
});

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function downloadResult(ext, mimeType) {
  if (!currentPlainText) return;
  const blob = new Blob([currentPlainText], { type: `${mimeType};charset=utf-8` });
  downloadBlob(blob, `tashkeel-result.${ext}`);
}

async function exportBinaryFormat(endpoint, ext, btn) {
  if (!currentPlainText) return;
  const orig = btn.textContent;
  btn.disabled = true;
  btn.textContent = "...";
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: currentPlainText }),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `HTTP ${res.status}`);
    }
    const blob = await res.blob();
    downloadBlob(blob, `tashkeel-result.${ext}`);
  } catch (err) {
    showToast(`${t("toastError")}${err.message}`);
  } finally {
    btn.disabled = false;
    btn.textContent = orig;
  }
}

$("downloadTxtBtn").addEventListener("click", () => {
  downloadResult("txt", "text/plain");
});

$("downloadMdBtn").addEventListener("click", () => {
  downloadResult("md", "text/markdown");
});

$("downloadDocxBtn").addEventListener("click", () => {
  exportBinaryFormat("/api/export-docx", "docx", $("downloadDocxBtn"));
});

$("downloadPdfBtn").addEventListener("click", () => {
  exportBinaryFormat("/api/export-pdf", "pdf", $("downloadPdfBtn"));
});

$("moveToInputBtn").addEventListener("click", () => {
  if (!currentPlainText) return;
  $("inputText").value = currentPlainText;
  updateInputStats();
});

$("fontIncBtn").addEventListener("click", () => {
  outputFontRem = Math.min(3.2, +(outputFontRem + 0.2).toFixed(2));
  $("outputBox").style.fontSize = `${outputFontRem}rem`;
});

$("fontDecBtn").addEventListener("click", () => {
  outputFontRem = Math.max(1.2, +(outputFontRem - 0.2).toFixed(2));
  $("outputBox").style.fontSize = `${outputFontRem}rem`;
});

$("closePopoverBtn").addEventListener("click", closePopover);
$("applyCustomWordBtn").addEventListener("click", () => {
  applyWordEdit($("customWordInput").value);
});
$("customWordInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    applyWordEdit($("customWordInput").value);
  } else if (e.key === "Escape") {
    closePopover();
  }
});

document.addEventListener("click", (e) => {
  const pop = $("wordPopover");
  if (!pop.hidden && !pop.contains(e.target)) {
    closePopover();
  }
});

function updateEngineButtons() {
  document.querySelectorAll(".engine-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.engine === currentEngine);
  });
}

function syncAiModalFields() {
  const prov = $("aiProviderSelect").value;
  $("aiBaseUrlField").hidden = prov !== "openai";
  if (prov === "gemini" && (!$("aiModelInput").value || $("aiModelInput").value === "gpt-4o-mini")) {
    $("aiModelInput").value = "gemini-3-flash";
  } else if (prov === "openai" && (!$("aiModelInput").value || $("aiModelInput").value.startsWith("gemini-"))) {
    $("aiModelInput").value = "gpt-4o-mini";
  }
}

function openAiModal() {
  $("aiProviderSelect").value = aiConfig.provider || "gemini";
  $("aiBaseUrlInput").value = aiConfig.baseUrl || "https://api.openai.com/v1";
  $("aiModelInput").value = aiConfig.model || "gemini-3-flash";
  $("aiKeyInput").value = aiConfig.apiKey || "";
  syncAiModalFields();
  $("aiModalBackdrop").hidden = false;
}

function closeAiModal() {
  $("aiModalBackdrop").hidden = true;
}

document.querySelectorAll(".engine-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const nextEngine = btn.dataset.engine;
    if (nextEngine === "ai" && !String(aiConfig.apiKey || "").trim()) {
      openAiModal();
      return;
    }
    currentEngine = nextEngine;
    localStorage.setItem("harakat_engine", currentEngine);
    updateEngineButtons();
  });
});

$("aiSettingsBtn").addEventListener("click", openAiModal);
$("closeAiModalBtn").addEventListener("click", closeAiModal);
$("aiProviderSelect").addEventListener("change", syncAiModalFields);
$("aiModalBackdrop").addEventListener("click", (e) => {
  if (e.target === $("aiModalBackdrop")) closeAiModal();
});

$("saveAiSettingsBtn").addEventListener("click", () => {
  const apiKey = $("aiKeyInput").value.trim();
  if (!apiKey) {
    showToast(t("toastNeedApiKey"));
    return;
  }
  aiConfig = {
    provider: $("aiProviderSelect").value,
    baseUrl: $("aiBaseUrlInput").value.trim() || "https://api.openai.com/v1",
    model: $("aiModelInput").value.trim() || "gemini-3-flash",
    apiKey,
  };
  localStorage.setItem("harakat_ai_config", JSON.stringify(aiConfig));
  currentEngine = "ai";
  localStorage.setItem("harakat_engine", currentEngine);
  updateEngineButtons();
  closeAiModal();
  showToast(t("toastAiSaved"));
});

// Init
applyTranslations();
updateEngineButtons();
renderOutput();
checkHealth();
