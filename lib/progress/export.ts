// lib/progress/export.ts: move progress between devices without an account.
// Progress JSON is compressed into a short text code; importing validates it before replacing anything.
import LZString from "lz-string";
import { parseProgress, type Progress } from "./model";

const PREFIX = "LTL1-";

export function exportCode(p: Progress): string {
  return PREFIX + LZString.compressToEncodedURIComponent(JSON.stringify(p));
}

export function importCode(code: string): Progress | null {
  const trimmed = code.trim();
  if (!trimmed.startsWith(PREFIX)) return null;
  try {
    const json = LZString.decompressFromEncodedURIComponent(trimmed.slice(PREFIX.length));
    if (!json) return null;
    return parseProgress(JSON.parse(json));
  } catch {
    return null;
  }
}
