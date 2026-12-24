#!/usr/bin/env node
/**
 * Prune strictly unused non-runtime files from a Harakat Tashkeel portable
 * build folder (or node_modules) without changing features or performance.
 *
 * Usage:
 *   node scripts/prune-portable.mjs <target-dir> [--dry-run] [--remove-directml]
 *
 * Safe defaults (always enabled):
 *   - Source maps (*.map)
 *   - TypeScript declarations (*.d.ts, *.d.mts, *.d.cts)
 *   - Type-only packages (node_modules/@types, node_modules/undici-types)
 *   - Unused non-ESM docx bundles (*.cjs, *.umd.cjs, *.iife.js)
 *   - Test fixtures inside node_modules/mammoth/test
 *
 * Optional (verify once on target Windows machine before shipping):
 *   --remove-directml   Remove DirectML.dll (delay-loaded only; server.mjs uses CPU EP)
 */

import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const targetArg = args.find((a) => !a.startsWith("--"));
const dryRun = args.includes("--dry-run");
const removeDirectML = args.includes("--remove-directml");

if (!targetArg) {
  console.error("Usage: node scripts/prune-portable.mjs <target-dir> [--dry-run] [--remove-directml]");
  process.exit(1);
}

const targetDir = path.resolve(targetArg);
const nodeModulesDir = path.basename(targetDir) === "node_modules"
  ? targetDir
  : path.join(targetDir, "node_modules");

if (!fs.existsSync(nodeModulesDir) || !fs.statSync(nodeModulesDir).isDirectory()) {
  console.error(`Error: node_modules not found at ${nodeModulesDir}`);
  process.exit(1);
}

let removedFiles = 0;
let removedBytes = 0;
const statsByCategory = new Map();

function record(category, bytes) {
  const prev = statsByCategory.get(category) || { files: 0, bytes: 0 };
  prev.files += 1;
  prev.bytes += bytes;
  statsByCategory.set(category, prev);
  removedFiles += 1;
  removedBytes += bytes;
}

function removeFile(filePath, category) {
  const st = fs.statSync(filePath);
  if (!st.isFile()) return;
  record(category, st.size);
  if (!dryRun) {
    fs.unlinkSync(filePath);
  }
}

function removeDirRecursive(dirPath, category) {
  if (!fs.existsSync(dirPath)) return;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      removeDirRecursive(full, category);
    } else if (entry.isFile()) {
      removeFile(full, category);
    }
  }
  if (!dryRun) {
    fs.rmSync(dirPath, { recursive: true, force: true });
  }
}

function toPosixRel(fullPath) {
  return path.relative(nodeModulesDir, fullPath).split(path.sep).join("/");
}

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = toPosixRel(full);

    if (entry.isDirectory()) {
      if (rel === "@types" || rel === "undici-types") {
        removeDirRecursive(full, "types-packages");
        continue;
      }
      if (rel === "mammoth/test") {
        removeDirRecursive(full, "mammoth-test");
        continue;
      }
      walk(full);
      continue;
    }

    if (!entry.isFile()) continue;

    if (rel.endsWith(".map")) {
      removeFile(full, "source-maps");
      continue;
    }
    if (rel.endsWith(".d.ts") || rel.endsWith(".d.mts") || rel.endsWith(".d.cts")) {
      removeFile(full, "type-declarations");
      continue;
    }
    if (
      rel.startsWith("docx/dist/") &&
      (rel.endsWith(".cjs") || rel.endsWith(".umd.cjs") || rel.endsWith(".iife.js"))
    ) {
      removeFile(full, "docx-non-esm");
      continue;
    }
    if (
      removeDirectML &&
      rel.startsWith("onnxruntime-node/bin/") &&
      path.basename(rel).toLowerCase() === "directml.dll"
    ) {
      removeFile(full, "directml-dll");
    }
  }
}

walk(nodeModulesDir);

const mb = (bytes) => `${(bytes / 1048576).toFixed(2)} MB`;
console.log(dryRun ? "Dry run (no files deleted):" : "Pruning complete:");
for (const [cat, info] of [...statsByCategory.entries()].sort((a, b) => b[1].bytes - a[1].bytes)) {
  console.log(`  - ${cat}: ${info.files} files (${mb(info.bytes)})`);
}
console.log(`Total: ${removedFiles} files, ${mb(removedBytes)} reclaimed.`);
