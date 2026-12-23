import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import ort from "onnxruntime-node";
import {
  resolveModel,
  loadConfig,
  stripDiacritics,
  encode,
  LABEL_TO_COMBO,
  isArabicLetter as ichkilIsArabicLetter,
} from "ichkil";
import mammoth from "mammoth";
import { Document, Packer, Paragraph, TextRun, AlignmentType } from "docx";
import { PDFParse } from "pdf-parse";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3456);
const LOCAL_MODEL_DIR = path.join(__dirname, "models");
const MODEL_DIR = process.env.ICHKIL_MODEL_DIR || LOCAL_MODEL_DIR;
const PUBLIC_DIR = path.join(__dirname, "public");
const SHOULD_OPEN = process.argv.includes("--open");

const AI_CONFIDENCE_THRESHOLD = 0.75;
const ALT_PROB_THRESHOLD = 0.04;

let ichkilEngine = null;
let ichkilLoading = null;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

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
const TANWIN_SET = new Set(["\u064B", "\u064C", "\u064D"]);
const DIACRITIC_STRIP_RE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

async function ensureIchkilEngine() {
  if (ichkilEngine) return ichkilEngine;
  if (ichkilLoading) return ichkilLoading;

  ichkilLoading = (async () => {
    const localOnnx = path.join(MODEL_DIR, "model.onnx");
    const localConfig = path.join(MODEL_DIR, "config.json");

    let onnxPath;
    let config;
    let source = "local";

    if (fs.existsSync(localOnnx) && fs.existsSync(localConfig)) {
      onnxPath = localOnnx;
      config = loadConfig(localConfig);
    } else {
      const bundle = await resolveModel();
      onnxPath = bundle.onnxPath;
      config = bundle.config;
      source = "cache";
    }

    const session = await ort.InferenceSession.create(onnxPath, {
      executionProviders: ["cpu"],
      graphOptimizationLevel: "all",
    });

    ichkilEngine = {
      session,
      config,
      sym2id: config.sym2id,
      unkId: config.sym2id["<unk>"] ?? 1,
      numTags: config.num_tags,
      maxSeqLen: config.max_seq_len || 1024,
      inputName: session.inputNames[0] || "input_ids",
      outputName: session.outputNames[0] || "logits",
      modelVersion: String(config.version || "0.3.0"),
      onnxPath,
      source,
    };
    return ichkilEngine;
  })();

  try {
    return await ichkilLoading;
  } finally {
    ichkilLoading = null;
  }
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

function stripAllHarakat(str) {
  return String(str || "").replace(DIACRITIC_STRIP_RE, "");
}

function hasAnyHarakat(str) {
  return /[\u064B-\u065F\u0670]/.test(str);
}

function isArabicLetter(ch) {
  return /[\u0621-\u064A]/.test(ch);
}

function stripEdgePunctuation(token) {
  const s = String(token || "");
  const m = s.match(/^([^\u0621-\u064A\u064B-\u065F\u0670]*)([\s\S]*?)([^\u0621-\u064A\u064B-\u065F\u0670]*)$/);
  if (!m || !m[2]) return { lead: s, core: "", tail: "" };
  return { lead: m[1], core: m[2], tail: m[3] };
}

function stripLastMarkFromWord(word) {
  const { lead, core, tail } = stripEdgePunctuation(word);
  if (!core) return word;
  const harakatRe = /[\u064B-\u065F\u0670]$/;
  let out = core;
  while (harakatRe.test(out)) {
    out = out.slice(0, -1);
  }
  return lead + out + tail;
}

function normalizeArabicText(text) {
  let s = String(text || "").normalize("NFC");
  s = s
    .replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627") // آ أ إ ٱ -> ا
    .replace(/\u06CC/g, "\u064A") // Farsi yeh -> ي
    .replace(/\u06A9/g, "\u0643") // Keheh -> ك
    .replace(/\u06C1/g, "\u0647") // Heh goal -> ه
    .replace(/\u0640/g, "") // tatweel
    .replace(/[\u200B-\u200F\uFEFF]/g, "");
  return s;
}

function reduceWordHarakat(word) {
  const { lead, core, tail } = stripEdgePunctuation(word);
  if (!core || !hasAnyHarakat(core)) return word;

  const units = [];
  for (const ch of core) {
    if (HARAKAT_MARKS.has(ch)) {
      if (units.length > 0) units[units.length - 1].marks += ch;
    } else {
      units.push({ ch, marks: "" });
    }
  }

  const lastIdx = units.length - 1;
  for (let i = 0; i < units.length; i++) {
    const cur = units[i];
    const prev = i > 0 ? units[i - 1] : null;
    const next = i + 1 < units.length ? units[i + 1] : null;
    const hasShadda = cur.marks.includes(SHADDA);
    const hasTanwin = [...cur.marks].some((m) => TANWIN_SET.has(m));

    if (hasShadda || hasTanwin) continue;

    // Remove fatha before bare madd alif / alif maqsurah
    if (cur.marks === FATHA && next && (next.ch === "ا" || next.ch === "ى") && !next.marks) {
      cur.marks = "";
      continue;
    }
    // Remove kasra before bare madd ya
    if (cur.marks === KASRA && next && next.ch === "ي" && !next.marks) {
      cur.marks = "";
      continue;
    }
    // Remove damma before bare madd waw
    if (cur.marks === DAMMA && next && next.ch === "و" && !next.marks) {
      cur.marks = "";
      continue;
    }
    // Remove sukun on Lam Qamariyah and redundant medial sukuns
    if (cur.marks === SUKUN) {
      const isAlLam =
        cur.ch === "ل" &&
        prev &&
        prev.ch === "ا" &&
        (i === 1 || (i === 2 && "وفبك".includes(units[0].ch)));
      if (isAlLam || i < lastIdx) {
        cur.marks = "";
      }
    }
  }

  return lead + units.map((u) => u.ch + u.marks).join("") + tail;
}

function softmax(slice) {
  let max = -Infinity;
  for (let i = 0; i < slice.length; i++) {
    if (slice[i] > max) max = slice[i];
  }
  const exps = new Float64Array(slice.length);
  let sum = 0;
  for (let i = 0; i < slice.length; i++) {
    const v = Math.exp(slice[i] - max);
    exps[i] = v;
    sum += v;
  }
  for (let i = 0; i < slice.length; i++) exps[i] /= sum;
  return exps;
}

function splitLongLine(text, maxLen = 800) {
  if (text.length <= maxLen) return [text];
  const chunks = [];
  let remaining = text;
  while (remaining.length > maxLen) {
    let cut = -1;
    for (const sep of [". ", "، ", "؛ ", ": ", "! ", "? ", "؟ ", " "]) {
      const idx = remaining.lastIndexOf(sep, maxLen);
      if (idx > 80) {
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

function buildWordSuggestions(charEntries, bestWord, maxSuggestions = 5) {
  const candidates = [];
  const uncertain = charEntries
    .filter((e) => e.isAr && e.alts.length > 0)
    .sort((a, b) => a.p1 - b.p1);

  for (const pos of uncertain.slice(0, 3)) {
    for (const alt of pos.alts) {
      const rebuilt = charEntries
        .map((e) => (e === pos ? e.ch + alt.combo : e.ch + e.bestCombo))
        .join("");
      candidates.push({ word: rebuilt, score: alt.prob });
    }
  }

  // Pairwise combo for top 2 uncertain letters (helps cases like وَجِدَ -> وَجَدَ or زَرْعَ -> زَرَعَ)
  if (uncertain.length >= 2) {
    const [u1, u2] = uncertain;
    const alt1 = u1.alts[0];
    const alt2 = u2.alts[0];
    if (alt1 && alt2) {
      const rebuilt = charEntries
        .map((e) => {
          if (e === u1) return e.ch + alt1.combo;
          if (e === u2) return e.ch + alt2.combo;
          return e.ch + e.bestCombo;
        })
        .join("");
      candidates.push({ word: rebuilt, score: Math.min(alt1.prob, alt2.prob) });
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  const out = [bestWord];
  for (const c of candidates) {
    if (!out.includes(c.word)) out.push(c.word);
    if (out.length >= maxSuggestions) break;
  }
  return out;
}

async function analyzeChunkWithIchkil(chunk, { lastMark = true, reduced = false } = {}) {
  const engine = await ensureIchkilEngine();
  const base = stripDiacritics(chunk);
  if (!base) return [];

  const ids = encode(base, engine.sym2id, engine.unkId);
  const inputTensor = new ort.Tensor(
    "int64",
    BigInt64Array.from(ids, BigInt),
    [1, ids.length]
  );
  const result = await engine.session.run({ [engine.inputName]: inputTensor });
  const logits = result[engine.outputName].data;
  const numTags = engine.numTags;

  const chars = Array.from(base);
  const tokens = [];
  let i = 0;

  while (i < chars.length) {
    if (/\s/.test(chars[i])) {
      i++;
      continue;
    }
    const start = i;
    while (i < chars.length && !/\s/.test(chars[i])) i++;

    const entries = [];
    let minProb = 1.0;
    let arCount = 0;

    for (let pos = start; pos < i; pos++) {
      const ch = chars[pos];
      if (!ichkilIsArabicLetter(ch)) {
        entries.push({ ch, isAr: false, bestCombo: "", p1: 1.0, alts: [] });
        continue;
      }
      arCount += 1;
      const probs = softmax(logits.subarray(pos * numTags, (pos + 1) * numTags));
      const ranked = [];
      for (let k = 0; k < numTags; k++) {
        ranked.push({ k, p: probs[k] });
      }
      ranked.sort((a, b) => b.p - a.p);

      const best = ranked[0];
      const bestCombo = LABEL_TO_COMBO[best.k] || "";
      if (best.p < minProb) minProb = best.p;

      const alts = [];
      for (let r = 1; r < Math.min(4, ranked.length); r++) {
        const cand = ranked[r];
        if (cand.p >= ALT_PROB_THRESHOLD && cand.k !== 0) {
          const combo = LABEL_TO_COMBO[cand.k] || "";
          if (combo !== bestCombo) {
            alts.push({ combo, prob: cand.p });
          }
        }
      }

      entries.push({ ch, isAr: true, bestCombo, p1: best.p, alts });
    }

    const rawChosen = entries.map((e) => e.ch + e.bestCombo).join("");
    const transform = (w) => {
      let v = lastMark ? w : stripLastMarkFromWord(w);
      if (reduced) v = reduceWordHarakat(v);
      return v;
    };

    const chosen = transform(rawChosen);
    const rawSuggest = arCount > 0 ? buildWordSuggestions(entries, rawChosen) : [rawChosen];
    const suggest = Array.from(new Set(rawSuggest.map(transform))).filter(Boolean);
    const confidence = arCount > 0 ? Number(minProb.toFixed(4)) : 1;

    tokens.push({
      chosen,
      suggest,
      confidence,
      ...(arCount > 0 && confidence < AI_CONFIDENCE_THRESHOLD ? { lowConf: true } : {}),
    });
  }

  return tokens;
}

function splitIntoChunks(text) {
  const rawLines = text.split(/\r?\n/);
  const totalWork = rawLines.filter((l) => l.trim().length > 0).length;
  return { rawLines, totalWork };
}

async function processIchkilLines(rawLines, action, lastMark, onProgress, includeTokens = true) {
  const engine = await ensureIchkilEngine();
  const maxChunkLen = Math.min(800, Math.max(200, engine.maxSeqLen - 64));
  const reduced = action === "ReduceTashkeel";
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

    const mdMatch = line.match(/^(\s*(?:#{1,6}\s+|[-*+]\s+|>\s+))(.*)$/);
    const mdPrefix = mdMatch ? mdMatch[1] : "";
    const textPart = mdMatch ? mdMatch[2] : line;

    if (!textPart.trim()) {
      if (includeTokens) lines.push([{ chosen: line.trimEnd(), suggest: [line.trimEnd()], confidence: 1 }]);
      plainLines.push(line);
      doneWork += 1;
      if (onProgress) onProgress(doneWork, totalWork);
      continue;
    }

    const subChunks = splitLongLine(textPart, maxChunkLen);
    const lineTokens = [];
    const subPlainParts = [];

    for (const chunk of subChunks) {
      if (!chunk.trim()) {
        subPlainParts.push(chunk);
        continue;
      }
      const chunkTokens = await analyzeChunkWithIchkil(chunk, { lastMark, reduced });
      if (includeTokens) lineTokens.push(...chunkTokens);
      subPlainParts.push(chunkTokens.map((t) => t.chosen).join(" "));
    }

    plainLines.push(mdPrefix + subPlainParts.join(" ").replace(/\s{2,}/g, " "));
    if (includeTokens) {
      if (mdPrefix) {
        const pref = mdPrefix.trimEnd();
        lines.push([{ chosen: pref, suggest: [pref], confidence: 1 }, ...lineTokens]);
      } else {
        lines.push(lineTokens);
      }
    }

    doneWork += 1;
    if (onProgress) onProgress(doneWork, totalWork);
  }

  return { lines: includeTokens ? lines : [], plainText: plainLines.join("\n") };
}

function countArabicLetters(str) {
  const matches = str.match(/[\u0621-\u064A]/g);
  return matches ? matches.length : 0;
}

function needsAiRepair(tokenOrText, { action = "Tashkeel2", confidence = null } = {}) {
  const token = typeof tokenOrText === "string" ? tokenOrText : tokenOrText?.chosen || "";
  const conf =
    typeof confidence === "number"
      ? confidence
      : typeof tokenOrText?.confidence === "number"
        ? tokenOrText.confidence
        : null;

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

  // Zero harakat on an Arabic word of 2+ letters
  if (!hasAnyHarakat(core)) {
    return true;
  }

  // Ichkil neural confidence check (calibrated: < 0.75 catches real errors & typos with near-0 false positives)
  if ((action === "Tashkeel2" || action === "Tashkeel" || action === "ReduceTashkeel") && conf !== null && conf < AI_CONFIDENCE_THRESHOLD) {
    return true;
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
        ? "Apply full Arabic harakat including accurate final-letter i'rab."
        : "Apply full Arabic harakat inside each word, omitting final-letter i'rab.";

  return (
    "You are an expert Arabic proofreader and linguist. " +
    "You will receive a JSON array of ONLY the Arabic words that an offline neural diacritizer (Ichkil) flagged with low confidence, missing harakat, or typo/OCR issues, each with short context (ctx). " +
    "For each item {i, w, ctx}: fix any typo/OCR error if present and diacritize w accurately using ctx. " +
    modeRule + " " +
    "If w is a valid proper noun, loanword, or already correct, return it accurately vocalized or unchanged. " +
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
  const targets = [];
  let totalWords = 0;

  let splitPlainLines = null;
  if (hasInteractiveTokens) {
    for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
      const tokens = lines[lineIdx];
      const rawWords = tokens.map((t) => String(t.chosen || ""));
      for (let tokIdx = 0; tokIdx < tokens.length; tokIdx++) {
        const tok = tokens[tokIdx];
        const w = rawWords[tokIdx];
        if (countArabicLetters(w) > 0) totalWords += 1;
        if (needsAiRepair(tok, { action })) {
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
        if (needsAiRepair(w, { action })) {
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
          tok.lowConf = false;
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
    updatedPlainText = lines.map((tokens) => tokens.map((t) => t.chosen).join(" ")).join("\n");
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
  const tmpHtml = path.join(os.tmpdir(), `harakat_${stamp}.html`);
  const tmpPdf = path.join(os.tmpdir(), `harakat_${stamp}.pdf`);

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

async function runCoreAction(text, action, lastMark, onProgress) {
  if (action === "StripHarakat") {
    return { plainText: stripAllHarakat(text), lines: [], largeFileMode: false, engine: "ichkil-onnx" };
  }
  if (action === "Normalize") {
    return { plainText: normalizeArabicText(text), lines: [], largeFileMode: false, engine: "ichkil-onnx" };
  }
  const { rawLines, totalWork } = splitIntoChunks(text);
  const includeTokens = totalWork <= 120;
  const { lines, plainText } = await processIchkilLines(
    rawLines,
    action,
    lastMark,
    onProgress,
    includeTokens
  );
  return {
    lines,
    plainText,
    largeFileMode: !includeTokens,
    engine: "ichkil-onnx",
  };
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || "/").split("?")[0];

  if (req.method === "GET" && urlPath === "/api/health") {
    const hasLocalModel =
      fs.existsSync(path.join(MODEL_DIR, "model.onnx")) &&
      fs.existsSync(path.join(MODEL_DIR, "config.json"));
    sendJson(res, 200, {
      ok: true,
      engineReady: Boolean(ichkilEngine),
      engine: "ichkil-onnx",
      modelSource: ichkilEngine?.source || (hasLocalModel ? "local" : "remote-cache"),
      modelVersion: ichkilEngine?.modelVersion || "0.3.0",
      modelDir: MODEL_DIR,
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
      Connection: "keep-alive",
    });

    const writeEvent = (obj) => {
      res.write(JSON.stringify(obj) + "\n");
    };

    try {
      const body = await readJsonBody(req);
      const text = typeof body.text === "string" ? body.text : "";
      const action = typeof body.action === "string" ? body.action : "Tashkeel2";
      const lastMark = body.lastMark !== false;
      const engine = body.engine === "ai" ? "ai" : "ichkil";
      const aiConfig = body.aiConfig || {};

      if (!text.trim()) {
        writeEvent({ type: "result", action, lines: [], plainText: "" });
        res.end();
        return;
      }

      const allowed = new Set(["Tashkeel2", "Tashkeel", "ReduceTashkeel", "StripHarakat", "Normalize"]);
      if (!allowed.has(action)) {
        writeEvent({ type: "error", error: `Unsupported action: ${action}` });
        res.end();
        return;
      }

      const { totalWork } = splitIntoChunks(text);
      writeEvent({ type: "progress", phase: "ichkil", done: 0, total: totalWork || 1, percent: 0 });

      const wantHybridAi =
        engine === "ai" &&
        (action === "Tashkeel2" || action === "Tashkeel" || action === "ReduceTashkeel");

      if (wantHybridAi && !String(aiConfig?.apiKey || "").trim()) {
        writeEvent({ type: "error", error: "API Key is required for Hybrid AI Repair mode." });
        res.end();
        return;
      }

      const onBaseProgress = (done, total) => {
        const ratio = wantHybridAi ? 0.8 : 1;
        const percent = Math.min(wantHybridAi ? 80 : 100, Math.round((done / total) * 100 * ratio));
        writeEvent({ type: "progress", phase: "ichkil", done, total, percent });
      };

      const baseResult = await runCoreAction(text, action, lastMark, onBaseProgress);

      if (!wantHybridAi) {
        writeEvent({ type: "result", action, ...baseResult });
        res.end();
        return;
      }

      const repaired = await runHybridAiRepairOnResult({
        lines: baseResult.lines || [],
        plainText: baseResult.plainText || "",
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
        largeFileMode: baseResult.largeFileMode,
        engine: "hybrid",
        baseEngine: baseResult.engine,
        aiStats: repaired.aiStats,
      });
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
      const engine = body.engine === "ai" ? "ai" : "ichkil";
      const aiConfig = body.aiConfig || {};

      if (!text.trim()) {
        sendJson(res, 200, { action, lines: [], plainText: "" });
        return;
      }

      const allowed = new Set(["Tashkeel2", "Tashkeel", "ReduceTashkeel", "StripHarakat", "Normalize"]);
      if (!allowed.has(action)) {
        sendJson(res, 400, { error: `Unsupported action: ${action}` });
        return;
      }

      const baseResult = await runCoreAction(text, action, lastMark, null);
      const wantHybridAi =
        engine === "ai" &&
        (action === "Tashkeel2" || action === "Tashkeel" || action === "ReduceTashkeel");

      if (wantHybridAi) {
        const repaired = await runHybridAiRepairOnResult({
          lines: baseResult.lines || [],
          plainText: baseResult.plainText || "",
          action,
          lastMark,
          aiConfig,
        });
        sendJson(res, 200, {
          action,
          lines: repaired.lines,
          plainText: repaired.plainText,
          engine: "hybrid",
          baseEngine: baseResult.engine,
          aiStats: repaired.aiStats,
        });
        return;
      }

      sendJson(res, 200, { action, ...baseResult });
      return;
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
  if (ichkilEngine?.session?.release) {
    ichkilEngine.session.release().catch(() => {});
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
  console.log(`Harakat Tashkeel v1.1.0 (Ichkil ONNX) running at ${appUrl}`);
  console.log("Close this window to stop the app.");
  if (SHOULD_OPEN) {
    openBrowser(appUrl);
  }
  ensureIchkilEngine()
    .then((e) => console.log(`Ichkil ONNX v${e.modelVersion} ready (${e.source}: ${e.onnxPath})`))
    .catch((err) => console.warn("Ichkil warmup note:", err.message));
});
