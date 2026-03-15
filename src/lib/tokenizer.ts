import { getEncoding, type Tiktoken } from "js-tiktoken";

let encoder: Tiktoken | null = null;

function getEncoder(): Tiktoken {
  if (!encoder) {
    encoder = getEncoding("cl100k_base");
  }
  return encoder;
}

export function countTokens(text: string): number {
  if (!text.trim()) return 0;
  try {
    const enc = getEncoder();
    return enc.encode(text).length;
  } catch {
    return Math.ceil(text.split(/\s+/).filter(Boolean).length * 1.3);
  }
}
