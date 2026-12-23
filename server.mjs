import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import mammoth from "mammoth";
import { Document, Packer, Paragraph, TextRun, AlignmentType } from "docx";
import { PDFParse } from "pdf-parse";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3456);
const LOCAL_ENGINE_DIR = path.join(__dirname, "mishkal-engine");
const MISHKAL_DIR = process.env.MISHKAL_DIR || LOCAL_ENGINE_DIR;
const MISHKAL_WEB_URL = "http://127.0.0.1:8080";
const PUBLIC_DIR = path.join(__dirname, "public");
const SHOULD_OPEN = process.argv.includes("--open");

let mishkalProcess = null;
let mishkalStarting = null;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

async function isMishkalWebAlive() {
  try {
    const res = await fetch(`${MISHKAL_WEB_URL}/ajaxGet?action=StripHarakat&text=test`, {
      signal: AbortSignal.timeout(1500),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function ensureMishkalWeb() {
  if (await isMishkalWebAlive()) return true;
  if (mishkalStarting) return mishkalStarting;

  mishkalStarting = (async () => {
    const exePath = path.join(MISHKAL_DIR, "mishkal-webserver.exe");
    if (!fs.existsSync(exePath)) {
      throw new Error(`mishkal-webserver.exe not found at ${exePath}`);
    }

    mishkalProcess = spawn(exePath, [], {
      cwd: MISHKAL_DIR,
      windowsHide: true,
      stdio: "ignore",
    });

    mishkalProcess.on("exit", () => {
      mishkalProcess = null;
    });

    const deadline = Date.now() + 20000;
    while (Date.now() < deadline) {
      if (await isMishkalWebAlive()) {
        return true;
      }
      await new Promise((r) => setTimeout(r, 400));
    }
    throw new Error("Timed out waiting for mishkal-webserver.exe to start on port 8080");
  })();

  try {
    return await mishkalStarting;
  } finally {
    mishkalStarting = null;
  }
}

async function callMishkalAjax(params, retries = 1) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      await ensureMishkalWeb();
      const url = new URL(`${MISHKAL_WEB_URL}/ajaxGet`);
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
      }
      const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if (!res.ok) {
        throw new Error(`Mishkal engine returned HTTP ${res.status}`);
      }
      return await res.json();
    } catch (err) {
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 300));
        continue;
      }
      throw err;
    }
  }
}

function runMishkalConsoleFallback(text, mode) {
  return new Promise((resolve, reject) => {
    const exePath = path.join(MISHKAL_DIR, "mishkal-console.exe");
    if (!fs.existsSync(exePath)) {
      reject(new Error(`mishkal-console.exe not found at ${exePath}`));
      return;
    }

    const tmpFile = path.join(
      MISHKAL_DIR,
      "tmp",
      `input_${Date.now()}_${Math.random().toString(36).slice(2)}.txt`
    );
    fs.mkdirSync(path.dirname(tmpFile), { recursive: true });
    fs.writeFileSync(tmpFile, text, "utf8");

    const args = ["-f", tmpFile];
    if (mode === "ReduceTashkeel") args.push("-r");
    if (mode === "StripHarakat") args.push("-s");

    const proc = spawn(exePath, args, {
      cwd: MISHKAL_DIR,
      windowsHide: true,
    });

    let stdout = "";
    let stderr = "";
    proc.stdout.on("data", (chunk) => {
      stdout += chunk.toString("utf8");
    });
    proc.stderr.on("data", (chunk) => {
      stderr += chunk.toString("utf8");
    });

    proc.on("close", (code) => {
      try {
        fs.unlinkSync(tmpFile);
      } catch {
        // ignore cleanup errors
      }
      if (code !== 0 && !stdout.trim()) {
        reject(new Error(stderr || `mishkal-console.exe exited with code ${code}`));
        return;
      }
      const cleaned = stdout
        .split(/\r?\n/)
        .filter((line) => !line.startsWith("cache "))
        .join("\n")
        .trim();
      resolve(cleaned);
    });
  });
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 35 * 1024 * 1024) {
        reject(new Error("Request body too large (max 35 MB)"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function stripLastMarkFromWord(word) {
  const harakatRe = /[\u064B-\u065F\u0670]$/;
  let out = word;
  while (harakatRe.test(out)) {
    out = out.slice(0, -1);
  }
  return out;
}

const HARAKAT_MARKS = new Set([
  "\u064B", "\u064C", "\u064D", "\u064E", "\u064F",
  "\u0650", "\u0651", "\u0652", "\u0653", "\u0654",
  "\u0655", "\u0656", "\u0657", "\u0658", "\u0670",
]);
const FATHA = "\u064E";
const DAMMA = "\u064F";
const KASRA = "\u0650";
const SHADDA = "\u0651";
const SUKUN = "\u0652";
const SUN_LETTERS = new Set("تثدذرزسشصضطظلن".split(""));

const KNOWN_WORD_OVERRIDES = new Map([
  ["الله", "اللَّهُ"],
  ["اللّه", "اللَّهُ"],
  ["اللّهُ", "اللَّهُ"],
  ["اللّهِ", "اللَّهِ"],
  ["اللّهَ", "اللَّهَ"],
  ["لله", "لِلَّهِ"],
  ["للّه", "لِلَّهِ"],
  ["بالله", "بِاللَّهِ"],
  ["والله", "وَاللَّهُ"],
  ["تالله", "تَاللَّهِ"],
  ["بسم", "بِسْمِ"],
  ["بِسْم", "بِسْمِ"],
  ["من", "مِنْ"],
  ["مِن", "مِنْ"],
  ["عن", "عَنْ"],
  ["عَن", "عَنْ"],
  ["قد", "قَدْ"],
  ["قَد", "قَدْ"],
  ["لم", "لَمْ"],
  ["لَم", "لَمْ"],
  ["لن", "لَنْ"],
  ["لَن", "لَنْ"],
  ["أو", "أَوْ"],
  ["بل", "بَلْ"],
  ["بَل", "بَلْ"],
  ["هل", "هَلْ"],
  ["هَل", "هَلْ"],
  ["كم", "كَمْ"],
  ["كَم", "كَمْ"],
  ["هم", "هُمْ"],
  ["هُم", "هُمْ"],
  ["أنتم", "أَنْتُمْ"],
  ["أَنتُم", "أَنْتُمْ"],
  ["عليكم", "عَلَيْكُمْ"],
  ["عَلَيكُم", "عَلَيْكُمْ"],
  ["بكم", "بِكُمْ"],
  ["بِكُم", "بِكُمْ"],
  ["لكم", "لَكُمْ"],
  ["لَكُم", "لَكُمْ"],
  ["منكم", "مِنْكُمْ"],
  ["مِنكُم", "مِنْكُمْ"],
  ["فيكم", "فِيكُمْ"],
  ["فِيكُم", "فِيكُمْ"],
  ["عليه", "عَلَيْهِ"],
  ["عَلَيه", "عَلَيْهِ"],
  ["إليه", "إِلَيْهِ"],
  ["إِلَيه", "إِلَيْهِ"],
  ["فيه", "فِيهِ"],
  ["فِيه", "فِيهِ"],
  ["منه", "مِنْهُ"],
  ["مِنه", "مِنْهُ"],
  ["عنه", "عَنْهُ"],
  ["عَنه", "عَنْهُ"],
  ["له", "لَهُ"],
  ["لَه", "لَهُ"],
  ["به", "بِهِ"],
  ["بِه", "بِهِ"],
  ["فهو", "فَهُوَ"],
  ["فَهُو", "فَهُوَ"],
  ["فهى", "فَهِيَ"],
  ["وهو", "وَهُوَ"],
  ["وَهُو", "وَهُوَ"],
  ["وهي", "وَهِيَ"],
  ["وَهِي", "وَهِيَ"],
]);

function stripAllHarakat(str) {
  return str.replace(/[\u064B-\u065F\u0670]/g, "");
}

function hasAnyHarakat(str) {
  return /[\u064B-\u065F\u0670]/.test(str);
}

function isArabicLetter(ch) {
  return /[\u0621-\u064A]/.test(ch);
}

function completeMushafHarakat(word) {
  if (!word) return word;

  // Preserve leading/trailing punctuation
  const match = word.match(/^([^\u0621-\u064A]*)([\u0621-\u064A\u064B-\u065F\u0670]+)([^\u0621-\u064A]*)$/);
  if (!match) return word;
  const [, lead, core, tail] = match;

  if (KNOWN_WORD_OVERRIDES.has(core)) {
    return lead + KNOWN_WORD_OVERRIDES.get(core) + tail;
  }
  const bare = stripAllHarakat(core);
  if (KNOWN_WORD_OVERRIDES.has(bare) && !hasAnyHarakat(core)) {
    return lead + KNOWN_WORD_OVERRIDES.get(bare) + tail;
  }

  // If Mishkal didn't recognize the word at all (0 harakat), leave it as-is
  if (!hasAnyHarakat(core)) {
    return word;
  }

  // Parse into [{ ch, marks }]
  const units = [];
  for (const ch of core) {
    if (HARAKAT_MARKS.has(ch)) {
      if (units.length > 0) {
        units[units.length - 1].marks += ch;
      }
    } else {
      units.push({ ch, marks: "" });
    }
  }

  for (let i = 0; i < units.length; i++) {
    const cur = units[i];
    const prev = i > 0 ? units[i - 1] : null;
    const next = i + 1 < units.length ? units[i + 1] : null;

    // 1. If shadda is present without a vowel (e.g. اللّهُ or النّبي), add fatha unless last letter
    if (cur.marks === SHADDA && next) {
      cur.marks = SHADDA + FATHA;
    }

    // 2. If current is alif 'ا' or alif maqsurah 'ى' (not word start) and prev has no marks -> fatha on prev
    if ((cur.ch === "ا" || cur.ch === "ى") && prev && !prev.marks && isArabicLetter(prev.ch)) {
      // Skip if prev is 'ل' of 'ال' at start
      if (!(i === 2 && units[0].ch === "ا" && prev.ch === "ل")) {
        prev.marks = FATHA;
      }
    }

    // 3. Skip adding sukun to bare madd letters or hamzatul wasl 'ا'
    if (cur.marks) continue;
    if (!isArabicLetter(cur.ch)) continue;

    // Leading hamza-alif at start: 'إ' -> kasra, 'أ' -> fatha, bare 'ا' -> hamzatul wasl (leave bare)
    if (i === 0 && cur.ch === "ا") continue;
    if (i === 0 && cur.ch === "إ") {
      cur.marks = KASRA;
      continue;
    }
    if (i === 0 && cur.ch === "أ") {
      cur.marks = FATHA;
      continue;
    }

    // If next letter is alif madd 'ا' or 'ى', current consonant takes FATHA (unless 'ال' at start)
    if (next && (next.ch === "ا" || next.ch === "ى")) {
      if (!(i === 1 && units[0].ch === "ا" && cur.ch === "ل")) {
        cur.marks = FATHA;
        continue;
      }
    }

    // 'ال' after a prefix (و، ف، ب، ك، ل) or at start: check lam
    const isAlLam =
      cur.ch === "ل" &&
      prev &&
      prev.ch === "ا" &&
      (i === 1 || (i === 2 && "وفبك".includes(units[0].ch)));
    if (isAlLam && next) {
      if (SUN_LETTERS.has(next.ch)) {
        // Lam Syamsiyah: lam stays bare, sun letter gets shadda if missing
        if (!next.marks.includes(SHADDA)) {
          next.marks = SHADDA + (next.marks || FATHA);
        }
        continue;
      } else {
        // Lam Qamariyah: lam gets sukun
        cur.marks = SUKUN;
        continue;
      }
    }

    // Bare alif madd 'ا' or 'ى'
    if (cur.ch === "ا" || cur.ch === "ى") continue;

    // Bare waw 'و': if preceded by damma -> madd waw (stays bare); if preceded by fatha -> diphthong (gets sukun)
    if (cur.ch === "و" && prev) {
      if (prev.marks.includes(DAMMA)) continue;
      if (prev.marks.includes(FATHA)) {
        cur.marks = SUKUN;
        continue;
      }
    }

    // Bare ya 'ي': if preceded by kasra -> madd ya (stays bare); if preceded by fatha -> diphthong (gets sukun)
    if (cur.ch === "ي" && prev) {
      if (prev.marks.includes(KASRA)) continue;
      if (prev.marks.includes(FATHA)) {
        cur.marks = SUKUN;
        continue;
      }
    }

    // Medial consonant with no harakat: only add sukun if preceded by an explicit short vowel
    // (never two sukuns in a row, and never fill an unvocalized stem gap like الْأنبياءُ)
    if (
      next &&
      prev &&
      (prev.marks.includes(FATHA) || prev.marks.includes(DAMMA) || prev.marks.includes(KASRA)) &&
      !prev.marks.includes(SUKUN) &&
      cur.ch !== "أ" &&
      cur.ch !== "إ" &&
      cur.ch !== "آ"
    ) {
      cur.marks = SUKUN;
    }
  }

  const rebuilt = units.map((u) => u.ch + u.marks).join("");
  return lead + rebuilt + tail;
}

function splitIntoChunks(text) {
  const rawLines = text.split(/\r?\n/);
  const totalWork = rawLines.filter((l) => l.trim().length > 0).length;
  return { rawLines, totalWork };
}

function splitLongLine(text, maxLen = 300) {
  if (text.length <= maxLen) return [text];
  const chunks = [];
  let remaining = text;
  while (remaining.length > maxLen) {
    let cut = -1;
    for (const sep of [". ", "، ", "؛ ", ": ", "! ", "? ", "؟ ", " "]) {
      const idx = remaining.lastIndexOf(sep, maxLen);
      if (idx > 60) {
        cut = idx + sep.length;
        break;
      }
    }
    if (cut === -1) cut = maxLen;
    chunks.push(remaining.slice(0, cut));
    remaining = remaining.slice(cut);
  }
  if (remaining.length > 0) chunks.push(remaining);
  return chunks;
}

async function processTashkeel2Lines(
  rawLines,
  lastMark,
  onProgress,
  includeTokens = true,
  mushafStyle = true
) {
  const lines = [];
  const plainLines = [];
  const totalWork = rawLines.filter((l) => l.trim().length > 0).length || 1;
  let doneWork = 0;

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];
    if (!line.trim()) {
      if (includeTokens) lines.push([]);
      plainLines.push("");
      continue;
    }

    // Preserve leading Markdown prefixes (#, ##, *, -, >)
    const mdMatch = line.match(/^(\s*(?:#{1,6}\s+|[-*+]\s+|>\s+))(.*)$/);
    const mdPrefix = mdMatch ? mdMatch[1] : "";
    const textPart = mdMatch ? mdMatch[2] : line;

    if (!textPart.trim()) {
      if (includeTokens) lines.push([]);
      plainLines.push(line);
      doneWork += 1;
      if (onProgress) onProgress(doneWork, totalWork);
      continue;
    }

    const subChunks = splitLongLine(textPart.replace(/\u0670/g, ""), 300);
    const lineTokens = [];
    const subPlainParts = [];

    for (let c = 0; c < subChunks.length; c++) {
      const chunk = subChunks[c];
      if (!chunk.trim()) {
        subPlainParts.push(chunk);
        continue;
      }
      try {
        const data = await callMishkalAjax({
          text: chunk,
          action: "Tashkeel2",
          lastmark: lastMark ? "1" : "0",
          order: `${i}_${c}`,
        });
        const tokens = Array.isArray(data.result) ? data.result : [];
        const processed = tokens.map((t) => {
          const rawChosen = String(t.chosen || "").replace(/~+/g, "");
          const baseChosen = lastMark ? rawChosen : stripLastMarkFromWord(rawChosen);
          const chosen = mushafStyle ? completeMushafHarakat(baseChosen) : baseChosen;
          if (!includeTokens) {
            return { chosen };
          }
          const suggestList = String(t.suggest || "")
            .split(";")
            .map((s) => s.replace(/~+/g, "").trim())
            .map((s) => (lastMark ? s : stripLastMarkFromWord(s)))
            .map((s) => (mushafStyle ? completeMushafHarakat(s) : s))
            .filter(Boolean);
          const uniqueSuggest = Array.from(new Set([chosen, ...suggestList])).filter(Boolean);
          return {
            chosen,
            suggest: uniqueSuggest,
          };
        });
        if (includeTokens) lineTokens.push(...processed);
        subPlainParts.push(
          processed
            .map((t) => t.chosen)
            .join(" ")
            .replace(/\s+([.,!?;:،؛؟])/g, "$1")
            .replace(/\*\*\s+/g, "**")
            .replace(/\s+\*\*/g, "**")
        );
      } catch {
        // Never abort the entire file if one chunk fails; try console fallback or keep original chunk
        try {
          const fb = await runMishkalConsoleFallback(chunk, "Tashkeel2");
          const out = mushafStyle
            ? fb.split(/\s+/).map(completeMushafHarakat).join(" ")
            : fb;
          subPlainParts.push(out || chunk);
          if (includeTokens) {
            lineTokens.push({ chosen: out || chunk, suggest: [out || chunk] });
          }
        } catch {
          subPlainParts.push(chunk);
          if (includeTokens) {
            lineTokens.push({ chosen: chunk, suggest: [chunk] });
          }
        }
      }
    }

    plainLines.push(mdPrefix + subPlainParts.join(" ").replace(/\s{2,}/g, " "));
    if (includeTokens) {
      if (mdPrefix) {
        lines.push([{ chosen: mdPrefix.trimEnd(), suggest: [mdPrefix.trimEnd()] }, ...lineTokens]);
      } else {
        lines.push(lineTokens);
      }
    }

    doneWork += 1;
    if (onProgress) {
      onProgress(doneWork, totalWork);
    }
  }

  return { lines: includeTokens ? lines : [], plainText: plainLines.join("\n") };
}

async function processLineActionStream(rawLines, action, onProgress) {
  const outLines = [];
  const totalWork = rawLines.filter((l) => l.trim().length > 0).length || 1;
  let doneWork = 0;

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];
    if (!line.trim()) {
      outLines.push("");
      continue;
    }
    const data = await callMishkalAjax({ text: line, action });
    outLines.push(typeof data.result === "string" ? data.result : String(data.result ?? ""));
    doneWork += 1;
    if (onProgress) {
      onProgress(doneWork, totalWork);
    }
  }

  return outLines.join("\n");
}

function stripEdgePunctuation(token) {
  const s = String(token || "");
  const m = s.match(/^([^\u0621-\u064A\u064B-\u065F\u0670]*)([\s\S]*?)([^\u0621-\u064A\u064B-\u065F\u0670]*)$/);
  if (!m || !m[2]) return { lead: s, core: "", tail: "" };
  return { lead: m[1], core: m[2], tail: m[3] };
}

function countArabicLetters(str) {
  const matches = str.match(/[\u0621-\u064A]/g);
  return matches ? matches.length : 0;
}

function needsAiRepair(token, { action = "Tashkeel2", lastMark = true } = {}) {
  const { core } = stripEdgePunctuation(token);
  if (!core) return false;
  const letterCount = countArabicLetters(core);
  if (letterCount < 2) return false;

  // Embedded digits or stray ASCII/markdown characters inside an Arabic token (e.g. OCR error كت3اب)
  if (/[0-9a-zA-Z_*#@^~|<>\\/]/.test(core)) {
    return true;
  }

  // Repeated identical Arabic letter 3+ times (e.g. كتببب) or double taa marbuta (ةة)
  if (/([\u0621-\u064A])\1{2,}/.test(core) || /ةة/.test(core)) {
    return true;
  }

  // Corrupted consecutive identical vowel marks
  if (/([\u064B-\u0650\u0652])\1/.test(core)) {
    return true;
  }

  // Zero harakat on an Arabic word of 2+ letters -> missed/unknown in Mishkal dictionary
  if (!hasAnyHarakat(core)) {
    return true;
  }

  // In Full Tashkeel mode, catch partially-recognized words where half or more non-madd consonants lack marks
  if (action === "Tashkeel2" && letterCount >= 4) {
    const bareLetters = [...stripAllHarakat(core)].filter((ch) => isArabicLetter(ch));
    const markUnits = [];
    for (const ch of core) {
      if (HARAKAT_MARKS.has(ch)) {
        if (markUnits.length > 0) markUnits[markUnits.length - 1].marks += ch;
      } else if (isArabicLetter(ch)) {
        markUnits.push({ ch, marks: "" });
      }
    }
    const checkUnits = lastMark ? markUnits : markUnits.slice(0, -1);
    const isRelevant = (u, idx) => {
      if (u.ch === "ا" || u.ch === "ى" || u.ch === "و" || u.ch === "ي") return false;
      if (idx === 1 && bareLetters[0] === "ا" && u.ch === "ل") return false;
      return true;
    };
    const relevant = checkUnits.filter(isRelevant);
    if (relevant.length >= 3) {
      const unmarked = relevant.filter((u) => !u.marks).length;
      if (unmarked / relevant.length >= 0.5) {
        return true;
      }
    }
  }

  return false;
}

function applyFixedWord(originalToken, fixedText) {
  const { lead, tail } = stripEdgePunctuation(originalToken);
  const rawFixed = String(fixedText || "").trim();
  const cleanedFixed = stripEdgePunctuation(rawFixed).core || rawFixed;
  if (!cleanedFixed) return originalToken;
  return lead + cleanedFixed + tail;
}

function buildAiRepairPrompt(action, lastMark) {
  const modeRule =
    action === "ReduceTashkeel"
      ? "Apply reduced/essential Arabic harakat only (shadda, tanwin, disambiguating vowels)."
      : lastMark
        ? "Apply full Mushaf-style Arabic harakat including accurate final-letter i'rab."
        : "Apply full Arabic harakat inside each word, omitting final-letter i'rab.";

  return (
    "You are an expert Arabic proofreader and linguist. " +
    "You will receive a JSON array of ONLY the Arabic words that an offline engine left unvocalized, misspelled, or corrupted, each with short context (ctx). " +
    "For each item {i, w, ctx}: fix any typo/OCR error if present and diacritize w accurately using ctx. " +
    modeRule + " " +
    "If w is a valid proper noun, loanword, or cannot be corrected, return it accurately vocalized or unchanged. " +
    "Return ONLY a strict JSON array: [{\"i\":0,\"f\":\"fixed_word\"}]. No explanations, no markdown fences, no extra text."
  );
}

function parseAiRepairJson(rawText) {
  const cleaned = String(rawText || "")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const start = cleaned.indexOf("[");
  const end = cleaned.lastIndexOf("]");
  if (start === -1 || end === -1 || end < start) {
    throw new Error("AI repair response did not contain a valid JSON array.");
  }
  const parsed = JSON.parse(cleaned.slice(start, end + 1));
  if (!Array.isArray(parsed)) {
    throw new Error("AI repair response must be a JSON array.");
  }
  return parsed;
}

const resolvedGeminiModels = new Map();

async function listGeminiModels(apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) {
    throw new Error(`Failed to list Gemini models (HTTP ${res.status})`);
  }
  const data = await res.json();
  const candidates = (data.models || [])
    .filter(
      (m) =>
        Array.isArray(m.supportedGenerationMethods) &&
        m.supportedGenerationMethods.includes("generateContent")
    )
    .map((m) => String(m.name || "").replace(/^models\//, ""))
    .filter(
      (name) =>
        name.startsWith("gemini-") &&
        !name.includes("omni") &&
        !name.includes("embedding") &&
        !name.includes("tts") &&
        !name.includes("image") &&
        !name.includes("audio") &&
        !name.includes("robotics") &&
        !name.includes("computer-use")
    );

  // Order: standard flash models first, then flash-lite, then pro
  const flash = candidates.filter((n) => n.includes("flash") && !n.includes("lite")).sort().reverse();
  const lite = candidates.filter((n) => n.includes("flash") && n.includes("lite")).sort().reverse();
  const rest = candidates.filter((n) => !n.includes("flash")).sort().reverse();
  const ordered = Array.from(new Set([...flash, ...lite, ...rest]));
  if (ordered.length === 0) {
    throw new Error("No compatible Gemini generateContent model found for this API key.");
  }
  return ordered;
}

async function callAiRepairBatch(items, action, lastMark, aiConfig) {
  const provider = aiConfig?.provider === "openai" ? "openai" : "gemini";
  const apiKey = String(aiConfig?.apiKey || "").trim();
  if (!apiKey) {
    throw new Error("API Key is required for Hybrid AI Repair mode.");
  }

  const systemPrompt = buildAiRepairPrompt(action, lastMark);
  const userPayload = JSON.stringify(items);

  if (provider === "gemini") {
    const invokeGemini = async (modelName) => {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        modelName
      )}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(60000),
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: userPayload }] }],
          generationConfig: { temperature: 0.1 },
        }),
      });
      const data = await res.json().catch(() => ({}));
      return { res, data };
    };

    const preferred = resolvedGeminiModels.get(apiKey) || String(aiConfig?.model || "gemini-3-flash").trim();
    let { res, data } = await invokeGemini(preferred);

    if (!res.ok) {
      const msg = String(data?.error?.message || "");
      const isModelUnavailable =
        res.status === 404 ||
        msg.includes("no longer available") ||
        msg.includes("not found") ||
        msg.includes("not supported") ||
        msg.includes("limit: 0");

      if (isModelUnavailable) {
        resolvedGeminiModels.delete(apiKey);
        const candidates = await listGeminiModels(apiKey);
        for (const cand of candidates) {
          if (cand === preferred) continue;
          const attempt = await invokeGemini(cand);
          res = attempt.res;
          data = attempt.data;
          if (res.ok) {
            resolvedGeminiModels.set(apiKey, cand);
            break;
          }
          const candMsg = String(data?.error?.message || "");
          if (
            res.status !== 404 &&
            !candMsg.includes("no longer available") &&
            !candMsg.includes("not found") &&
            !candMsg.includes("limit: 0")
          ) {
            break;
          }
        }
      }
    }

    if (!res.ok) {
      throw new Error(data?.error?.message || `Gemini API HTTP ${res.status}`);
    }
    const out = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
    if (!out.trim()) {
      throw new Error("Empty response from Gemini API");
    }
    const totalTokens = Number(data?.usageMetadata?.totalTokenCount || 0) || 0;
    return { fixes: parseAiRepairJson(out), totalTokens };
  }

  // OpenAI-compatible
  const baseUrl = String(aiConfig?.baseUrl || "https://api.openai.com/v1")
    .trim()
    .replace(/\/+$/, "");
  const model = String(aiConfig?.model || "gpt-4o-mini").trim();

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    signal: AbortSignal.timeout(60000),
    body: JSON.stringify({
      model,
      temperature: 0.1,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPayload },
      ],
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error?.message || `AI API HTTP ${res.status}`);
  }
  const out = data?.choices?.[0]?.message?.content || "";
  if (!out.trim()) {
    throw new Error("Empty response from AI API");
  }
  const totalTokens = Number(data?.usage?.total_tokens || 0) || 0;
  return { fixes: parseAiRepairJson(out), totalTokens };
}

function buildContextWindow(words, idx, radius = 2) {
  const start = Math.max(0, idx - radius);
  const end = Math.min(words.length, idx + radius + 1);
  return words
    .slice(start, end)
    .map((w) => stripAllHarakat(w))
    .join(" ")
    .slice(0, 90);
}

async function runHybridAiRepairOnResult({
  lines,
  plainText,
  action,
  lastMark,
  aiConfig,
  onRepairProgress,
}) {
  const hasInteractiveTokens = Array.isArray(lines) && lines.length > 0;
  const targets = []; // { lineIdx, tokIdx, word, ctx, isPlainSlot }
  let totalWords = 0;

  let splitPlainLines = null;
  if (hasInteractiveTokens) {
    for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
      const tokens = lines[lineIdx];
      const rawWords = tokens.map((t) => String(t.chosen || ""));
      for (let tokIdx = 0; tokIdx < tokens.length; tokIdx++) {
        const w = rawWords[tokIdx];
        if (countArabicLetters(w) > 0) totalWords += 1;
        if (needsAiRepair(w, { action, lastMark })) {
          targets.push({
            lineIdx,
            tokIdx,
            word: stripEdgePunctuation(w).core || w,
            ctx: buildContextWindow(rawWords, tokIdx, 2),
          });
        }
      }
    }
  } else {
    splitPlainLines = plainText.split(/\r?\n/).map((line) => line.split(/(\s+)/));
    for (let lineIdx = 0; lineIdx < splitPlainLines.length; lineIdx++) {
      const parts = splitPlainLines[lineIdx];
      const wordIndices = [];
      const wordTexts = [];
      for (let pIdx = 0; pIdx < parts.length; pIdx++) {
        if (parts[pIdx] && !/^\s+$/.test(parts[pIdx])) {
          wordIndices.push(pIdx);
          wordTexts.push(parts[pIdx]);
        }
      }
      for (let wi = 0; wi < wordIndices.length; wi++) {
        const w = wordTexts[wi];
        if (countArabicLetters(w) > 0) totalWords += 1;
        if (needsAiRepair(w, { action, lastMark })) {
          targets.push({
            lineIdx,
            tokIdx: wordIndices[wi],
            word: stripEdgePunctuation(w).core || w,
            ctx: buildContextWindow(wordTexts, wi, 2),
          });
        }
      }
    }
  }

  const flaggedCount = targets.length;
  if (flaggedCount === 0) {
    return {
      lines,
      plainText,
      aiStats: {
        mode: "hybrid",
        totalWords,
        flaggedCount: 0,
        repairedCount: 0,
        apiCalls: 0,
        totalTokens: 0,
        skippedAi: true,
      },
    };
  }

  const BATCH_SIZE = 40;
  const totalBatches = Math.ceil(flaggedCount / BATCH_SIZE);
  let repairedCount = 0;
  let totalTokens = 0;

  for (let b = 0; b < totalBatches; b++) {
    const slice = targets.slice(b * BATCH_SIZE, (b + 1) * BATCH_SIZE);
    const payload = slice.map((t, i) => ({ i, w: t.word, ctx: t.ctx }));
    if (onRepairProgress) {
      onRepairProgress(b, totalBatches, flaggedCount);
    }

    const { fixes, totalTokens: batchTokens } = await callAiRepairBatch(
      payload,
      action,
      lastMark,
      aiConfig
    );
    totalTokens += batchTokens;

    for (const item of fixes) {
      const idx = Number(item?.i);
      const fixedVal = typeof item?.f === "string" ? item.f.trim() : "";
      if (!Number.isInteger(idx) || idx < 0 || idx >= slice.length || !fixedVal) continue;
      const target = slice[idx];

      if (hasInteractiveTokens) {
        const tok = lines[target.lineIdx][target.tokIdx];
        const oldWord = String(tok.chosen || "");
        const updatedWord = applyFixedWord(oldWord, fixedVal);
        if (updatedWord && updatedWord !== oldWord) {
          tok.original = oldWord;
          tok.chosen = updatedWord;
          tok.aiFixed = true;
          tok.suggest = Array.from(new Set([updatedWord, oldWord, ...(tok.suggest || [])]));
          repairedCount += 1;
        }
      } else if (splitPlainLines) {
        const oldWord = splitPlainLines[target.lineIdx][target.tokIdx];
        const updatedWord = applyFixedWord(oldWord, fixedVal);
        if (updatedWord && updatedWord !== oldWord) {
          splitPlainLines[target.lineIdx][target.tokIdx] = updatedWord;
          repairedCount += 1;
        }
      }
    }

    if (onRepairProgress) {
      onRepairProgress(b + 1, totalBatches, flaggedCount);
    }
  }

  let updatedPlainText = plainText;
  if (hasInteractiveTokens) {
    updatedPlainText = lines
      .map((tokens) =>
        tokens
          .map((t) => t.chosen)
          .join(" ")
          .replace(/\s+([.,!?;:،؛؟])/g, "$1")
          .replace(/\*\*\s+/g, "**")
          .replace(/\s+\*\*/g, "**")
      )
      .join("\n");
  } else if (splitPlainLines) {
    updatedPlainText = splitPlainLines.map((parts) => parts.join("")).join("\n");
  }

  return {
    lines,
    plainText: updatedPlainText,
    aiStats: {
      mode: "hybrid",
      totalWords,
      flaggedCount,
      repairedCount,
      apiCalls: totalBatches,
      totalTokens,
      skippedAi: false,
    },
  };
}

function findBrowserExecutable() {
  const candidates = [
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  ];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function generatePdfBuffer(text) {
  const browserExe = findBrowserExecutable();
  if (!browserExe) {
    throw new Error("Microsoft Edge or Google Chrome is required to export PDF.");
  }

  const stamp = `${Date.now()}_${Math.random().toString(36).slice(2)}`;
  const tmpHtml = path.join(os.tmpdir(), `mishkal_${stamp}.html`);
  const tmpPdf = path.join(os.tmpdir(), `mishkal_${stamp}.pdf`);

  const paragraphs = text
    .split(/\r?\n/)
    .map((line) => {
      const clean = line.trim();
      if (!clean) return '<p class="spacer">&nbsp;</p>';
      if (clean.startsWith("### ")) return `<h3>${escapeHtml(clean.slice(4))}</h3>`;
      if (clean.startsWith("## ")) return `<h2>${escapeHtml(clean.slice(3))}</h2>`;
      if (clean.startsWith("# ")) return `<h1>${escapeHtml(clean.slice(2))}</h1>`;
      return `<p>${escapeHtml(line)}</p>`;
    })
    .join("\n");

  const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <style>
    @page { size: A4; margin: 20mm 18mm; }
    body {
      font-family: "Traditional Arabic", "Amiri", "Scheherazade New", "Segoe UI", serif;
      font-size: 16pt;
      line-height: 2.05;
      color: #111;
      direction: rtl;
      text-align: right;
      margin: 0;
    }
    h1 { font-size: 22pt; margin: 0 0 12pt; }
    h2 { font-size: 19pt; margin: 14pt 0 8pt; }
    h3 { font-size: 17pt; margin: 12pt 0 6pt; }
    p { margin: 0 0 8pt; white-space: pre-wrap; }
    p.spacer { margin: 0; line-height: 0.9; }
  </style>
</head>
<body>
${paragraphs}
</body>
</html>`;

  fs.writeFileSync(tmpHtml, html, "utf8");
  try {
    await new Promise((resolve, reject) => {
      const proc = spawn(
        browserExe,
        [
          "--headless",
          "--disable-gpu",
          "--no-sandbox",
          `--print-to-pdf=${tmpPdf}`,
          "--no-pdf-header-footer",
          `file:///${tmpHtml.replace(/\\/g, "/")}`,
        ],
        { windowsHide: true }
      );
      let stderr = "";
      proc.stderr.on("data", (d) => (stderr += d.toString()));
      proc.on("close", (code) => {
        if (fs.existsSync(tmpPdf)) resolve();
        else reject(new Error(stderr || `PDF generator exited with code ${code}`));
      });
    });
    return fs.readFileSync(tmpPdf);
  } finally {
    try { fs.unlinkSync(tmpHtml); } catch {}
    try { fs.unlinkSync(tmpPdf); } catch {}
  }
}

async function generateDocxBuffer(text) {
  const lines = text.split(/\r?\n/);
  const children = lines.map((line) => {
    const clean = line.trim();
    const isH1 = clean.startsWith("# ");
    const isH2 = clean.startsWith("## ");
    const display = isH1 ? clean.slice(2) : isH2 ? clean.slice(3) : line;
    const fontSize = isH1 ? 36 : isH2 ? 32 : 28;
    const isBold = isH1 || isH2;

    return new Paragraph({
      bidirectional: true,
      alignment: AlignmentType.RIGHT,
      spacing: { after: 140, line: 360 },
      children: [
        new TextRun({
          text: display,
          rightToLeft: true,
          font: "Traditional Arabic",
          size: fontSize,
          bold: isBold,
        }),
      ],
    });
  });

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });
  return Packer.toBuffer(doc);
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || "/").split("?")[0];

  if (req.method === "GET" && urlPath === "/api/health") {
    const alive = await isMishkalWebAlive();
    const hasDir = fs.existsSync(MISHKAL_DIR);
    sendJson(res, 200, {
      ok: hasDir,
      engineReady: alive,
      mishkalDir: MISHKAL_DIR,
    });
    return;
  }

  if (req.method === "POST" && urlPath === "/api/import-file") {
    try {
      const body = await readJsonBody(req);
      const filename = String(body.filename || "").toLowerCase();
      const base64 = String(body.base64 || "");
      if (!base64) {
        sendJson(res, 400, { error: "No file data provided" });
        return;
      }
      const buffer = Buffer.from(base64, "base64");

      if (filename.endsWith(".docx")) {
        const result = await mammoth.extractRawText({ buffer });
        sendJson(res, 200, { text: (result.value || "").replace(/\r\n/g, "\n") });
        return;
      }

      if (filename.endsWith(".pdf")) {
        const parser = new PDFParse({ data: buffer });
        try {
          const result = await parser.getText();
          sendJson(res, 200, { text: (result.text || "").replace(/\r\n/g, "\n") });
        } finally {
          await parser.destroy();
        }
        return;
      }

      sendJson(res, 200, { text: buffer.toString("utf8") });
    } catch (err) {
      sendJson(res, 500, { error: err.message || "Failed to import file" });
    }
    return;
  }

  if (req.method === "POST" && urlPath === "/api/export-docx") {
    try {
      const body = await readJsonBody(req);
      const text = typeof body.text === "string" ? body.text : "";
      const buf = await generateDocxBuffer(text);
      res.writeHead(200, {
        "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": 'attachment; filename="tashkeel-result.docx"',
        "Content-Length": buf.length,
      });
      res.end(buf);
    } catch (err) {
      sendJson(res, 500, { error: err.message || "Failed to export Word document" });
    }
    return;
  }

  if (req.method === "POST" && urlPath === "/api/export-pdf") {
    try {
      const body = await readJsonBody(req);
      const text = typeof body.text === "string" ? body.text : "";
      const buf = await generatePdfBuffer(text);
      res.writeHead(200, {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="tashkeel-result.pdf"',
        "Content-Length": buf.length,
      });
      res.end(buf);
    } catch (err) {
      sendJson(res, 500, { error: err.message || "Failed to export PDF" });
    }
    return;
  }

  if (req.method === "POST" && urlPath === "/api/process-stream") {
    res.writeHead(200, {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    });

    const writeEvent = (obj) => {
      res.write(JSON.stringify(obj) + "\n");
    };

    try {
      const body = await readJsonBody(req);
      const text = typeof body.text === "string" ? body.text : "";
      const action = typeof body.action === "string" ? body.action : "Tashkeel2";
      const lastMark = body.lastMark !== false;
      const mushafStyle = body.mushafStyle !== false;
      const engine = body.engine === "ai" ? "ai" : "mishkal";
      const aiConfig = body.aiConfig || {};

      if (!text.trim()) {
        writeEvent({ type: "result", action, lines: [], plainText: "" });
        res.end();
        return;
      }

      const allowed = new Set([
        "Tashkeel2",
        "Tashkeel",
        "ReduceTashkeel",
        "StripHarakat",
        "Normalize",
      ]);
      if (!allowed.has(action)) {
        writeEvent({ type: "error", error: `Unsupported action: ${action}` });
        res.end();
        return;
      }

      const { rawLines, totalWork } = splitIntoChunks(text);
      writeEvent({ type: "progress", phase: "mishkal", done: 0, total: totalWork || 1, percent: 0 });

      const wantHybridAi =
        engine === "ai" &&
        (action === "Tashkeel2" || action === "Tashkeel" || action === "ReduceTashkeel");

      if (wantHybridAi && !String(aiConfig?.apiKey || "").trim()) {
        writeEvent({ type: "error", error: "API Key is required for Hybrid AI Repair mode." });
        res.end();
        return;
      }

      const sendMishkalProgress = (done, total) => {
        const ratio = wantHybridAi ? 0.8 : 1;
        const percent = Math.min(wantHybridAi ? 80 : 100, Math.round((done / total) * 100 * ratio));
        writeEvent({ type: "progress", phase: "mishkal", done, total, percent });
      };

      const finalizeHybridIfNeeded = async (resultPayload) => {
        if (!wantHybridAi) {
          writeEvent({ type: "result", action, ...resultPayload });
          return;
        }
        const repaired = await runHybridAiRepairOnResult({
          lines: resultPayload.lines || [],
          plainText: resultPayload.plainText || "",
          action,
          lastMark,
          aiConfig,
          onRepairProgress: (done, total, flaggedCount) => {
            const percent = 80 + Math.round((done / Math.max(1, total)) * 20);
            writeEvent({
              type: "progress",
              phase: "ai-repair",
              done,
              total,
              flaggedCount,
              percent: Math.min(100, percent),
            });
          },
        });
        writeEvent({
          type: "result",
          action,
          lines: repaired.lines,
          plainText: repaired.plainText,
          largeFileMode: resultPayload.largeFileMode,
          engine: "hybrid",
          baseEngine: resultPayload.engine,
          aiStats: repaired.aiStats,
          ...(resultPayload.warning ? { warning: resultPayload.warning } : {}),
        });
      };

      let baseResult;
      try {
        if (action === "Tashkeel2") {
          const includeTokens = totalWork <= 120;
          const { lines, plainText } = await processTashkeel2Lines(
            rawLines,
            lastMark,
            sendMishkalProgress,
            includeTokens,
            mushafStyle
          );
          baseResult = {
            lines,
            plainText,
            largeFileMode: !includeTokens,
            engine: "webserver",
          };
        } else {
          const plainText = await processLineActionStream(rawLines, action, sendMishkalProgress);
          baseResult = { plainText, lines: [], engine: "webserver" };
        }
      } catch (webErr) {
        if (
          action === "Tashkeel2" ||
          action === "Tashkeel" ||
          action === "ReduceTashkeel" ||
          action === "StripHarakat"
        ) {
          const fallbackText = await runMishkalConsoleFallback(text, action);
          writeEvent({
            type: "progress",
            phase: "mishkal",
            done: totalWork || 1,
            total: totalWork || 1,
            percent: wantHybridAi ? 80 : 100,
          });
          baseResult = {
            plainText: fallbackText,
            lines: [],
            engine: "console-fallback",
            warning: webErr.message,
          };
        } else {
          throw webErr;
        }
      }

      await finalizeHybridIfNeeded(baseResult);
      res.end();
      return;
    } catch (err) {
      writeEvent({ type: "error", error: err.message || "Internal server error" });
      res.end();
    }
    return;
  }

  if (req.method === "POST" && urlPath === "/api/process") {
    try {
      const body = await readJsonBody(req);
      const text = typeof body.text === "string" ? body.text : "";
      const action = typeof body.action === "string" ? body.action : "Tashkeel2";
      const lastMark = body.lastMark !== false;
      const mushafStyle = body.mushafStyle !== false;
      const engine = body.engine === "ai" ? "ai" : "mishkal";
      const aiConfig = body.aiConfig || {};

      if (!text.trim()) {
        sendJson(res, 200, { action, lines: [], plainText: "" });
        return;
      }

      const allowed = new Set([
        "Tashkeel2",
        "Tashkeel",
        "ReduceTashkeel",
        "StripHarakat",
        "Normalize",
      ]);
      if (!allowed.has(action)) {
        sendJson(res, 400, { error: `Unsupported action: ${action}` });
        return;
      }

      try {
        if (action === "Tashkeel2") {
          const rawLines = text.split(/\r?\n/);
          const lines = [];
          for (let i = 0; i < rawLines.length; i++) {
            const line = rawLines[i];
            if (!line.trim()) {
              lines.push([]);
              continue;
            }
            const data = await callMishkalAjax({
              text: line,
              action: "Tashkeel2",
              order: String(i),
            });
            const tokens = Array.isArray(data.result) ? data.result : [];
            const processed = tokens.map((t) => {
              const rawChosen = String(t.chosen || "").replace(/~+/g, "");
              const chosen = lastMark ? rawChosen : stripLastMarkFromWord(rawChosen);
              const suggestList = String(t.suggest || "")
                .split(";")
                .map((s) => s.replace(/~+/g, "").trim())
                .map((s) => (lastMark ? s : stripLastMarkFromWord(s)))
                .filter(Boolean);
              const uniqueSuggest = Array.from(new Set([chosen, ...suggestList])).filter(Boolean);
              return {
                chosen,
                suggest: uniqueSuggest,
              };
            });
            lines.push(processed);
          }

          const plainText = lines
            .map((tokens) =>
              tokens
                .map((t) => t.chosen)
                .join(" ")
                .replace(/\s+([.,!?;:،؛؟])/g, "$1")
            )
            .join("\n");

          sendJson(res, 200, { action, lines, plainText, engine: "webserver" });
          return;
        }

        const data = await callMishkalAjax({ text, action });
        const resultText = typeof data.result === "string" ? data.result : String(data.result ?? "");
        sendJson(res, 200, {
          action,
          plainText: resultText,
          lines: [],
          engine: "webserver",
        });
        return;
      } catch (webErr) {
        if (
          action === "Tashkeel2" ||
          action === "Tashkeel" ||
          action === "ReduceTashkeel" ||
          action === "StripHarakat"
        ) {
          const fallbackText = await runMishkalConsoleFallback(text, action);
          sendJson(res, 200, {
            action,
            plainText: fallbackText,
            lines: [],
            engine: "console-fallback",
            warning: webErr.message,
          });
          return;
        }
        throw webErr;
      }
    } catch (err) {
      sendJson(res, 500, { error: err.message || "Internal server error" });
    }
    return;
  }

  const safePath = urlPath === "/" ? "/index.html" : urlPath;
  const fullPath = path.join(PUBLIC_DIR, path.normalize(safePath));
  if (!fullPath.startsWith(PUBLIC_DIR) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
    return;
  }

  const ext = path.extname(fullPath).toLowerCase();
  res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
  fs.createReadStream(fullPath).pipe(res);
});

function shutdown() {
  if (mishkalProcess && !mishkalProcess.killed) {
    try {
      mishkalProcess.kill();
    } catch {
      // ignore
    }
  }
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

function openBrowser(url) {
  spawn("rundll32.exe", ["url.dll,FileProtocolHandler", url], {
    detached: true,
    stdio: "ignore",
  }).unref();
}

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    const appUrl = `http://127.0.0.1:${PORT}`;
    console.log(`Harakat Tashkeel is already running at ${appUrl}`);
    if (SHOULD_OPEN) {
      openBrowser(appUrl);
    }
    process.exit(0);
  }
  console.error("Server error:", err);
  process.exit(1);
});

server.requestTimeout = 0;
server.headersTimeout = 0;

server.listen(PORT, "127.0.0.1", () => {
  const appUrl = `http://127.0.0.1:${PORT}`;
  console.log(`Harakat Tashkeel running at ${appUrl}`);
  console.log("Close this window to stop the app.");
  if (SHOULD_OPEN) {
    openBrowser(appUrl);
  }
  ensureMishkalWeb()
    .then(() => console.log("Mishkal engine ready on port 8080"))
    .catch((err) => console.warn("Mishkal warmup note:", err.message));
});
