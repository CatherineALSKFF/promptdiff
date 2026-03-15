import { diffWords, diffChars, diffLines, type Change } from "diff";

export type DiffMode = "inline" | "split" | "unified";

export interface DiffChange {
  value: string;
  added: boolean;
  removed: boolean;
}

export interface DiffResult {
  changes: DiffChange[];
  additions: number;
  deletions: number;
  addedWords: number;
  removedWords: number;
  addedChars: number;
  removedChars: number;
}

function normalizeChanges(changes: Change[]): DiffChange[] {
  return changes.map((c) => ({
    value: c.value,
    added: !!c.added,
    removed: !!c.removed,
  }));
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function computeWordDiff(oldText: string, newText: string): DiffResult {
  const changes = diffWords(oldText, newText);
  const normalized = normalizeChanges(changes);

  let addedChars = 0;
  let removedChars = 0;
  let addedWords = 0;
  let removedWords = 0;
  let additions = 0;
  let deletions = 0;

  for (const change of normalized) {
    if (change.added) {
      addedChars += change.value.length;
      addedWords += countWords(change.value);
      additions++;
    } else if (change.removed) {
      removedChars += change.value.length;
      removedWords += countWords(change.value);
      deletions++;
    }
  }

  return {
    changes: normalized,
    additions,
    deletions,
    addedWords,
    removedWords,
    addedChars,
    removedChars,
  };
}

export function computeCharDiff(oldText: string, newText: string): DiffResult {
  const changes = diffChars(oldText, newText);
  const normalized = normalizeChanges(changes);

  let addedChars = 0;
  let removedChars = 0;
  let additions = 0;
  let deletions = 0;

  for (const change of normalized) {
    if (change.added) {
      addedChars += change.value.length;
      additions++;
    } else if (change.removed) {
      removedChars += change.value.length;
      deletions++;
    }
  }

  return {
    changes: normalized,
    additions,
    deletions,
    addedWords: 0,
    removedWords: 0,
    addedChars,
    removedChars,
  };
}

export interface LineDiffEntry {
  type: "added" | "removed" | "unchanged";
  value: string;
  lineNumber?: number;
  oldLineNumber?: number;
  newLineNumber?: number;
  wordChanges?: DiffChange[];
}

export function computeLineDiff(
  oldText: string,
  newText: string,
): LineDiffEntry[] {
  const lineChanges = diffLines(oldText, newText);
  const entries: LineDiffEntry[] = [];

  let oldLine = 1;
  let newLine = 1;

  for (let i = 0; i < lineChanges.length; i++) {
    const change = lineChanges[i];
    const lines = change.value.split("\n").filter((_, idx, arr) => {
      if (idx === arr.length - 1 && arr[idx] === "") return false;
      return true;
    });

    if (change.added) {
      for (const line of lines) {
        const wordChanges =
          i > 0 && lineChanges[i - 1].removed
            ? normalizeChanges(diffWords(lineChanges[i - 1].value, change.value))
            : undefined;
        entries.push({
          type: "added",
          value: line,
          newLineNumber: newLine++,
          wordChanges,
        });
      }
    } else if (change.removed) {
      for (const line of lines) {
        entries.push({
          type: "removed",
          value: line,
          oldLineNumber: oldLine++,
        });
      }
    } else {
      for (const line of lines) {
        entries.push({
          type: "unchanged",
          value: line,
          oldLineNumber: oldLine,
          newLineNumber: newLine,
        });
        oldLine++;
        newLine++;
      }
    }
  }

  return entries;
}

export interface SplitDiffLine {
  left: {
    lineNumber?: number;
    value: string;
    type: "unchanged" | "removed" | "empty";
    wordChanges?: DiffChange[];
  };
  right: {
    lineNumber?: number;
    value: string;
    type: "unchanged" | "added" | "empty";
    wordChanges?: DiffChange[];
  };
}

export function computeSplitDiff(
  oldText: string,
  newText: string,
): SplitDiffLine[] {
  const lineChanges = diffLines(oldText, newText);
  const result: SplitDiffLine[] = [];

  let oldLine = 1;
  let newLine = 1;

  for (let i = 0; i < lineChanges.length; i++) {
    const change = lineChanges[i];
    const lines = change.value.split("\n");
    if (lines[lines.length - 1] === "") lines.pop();

    if (change.added) {
      const prevChange = i > 0 ? lineChanges[i - 1] : null;
      if (prevChange?.removed) {
        const prevLines = prevChange.value.split("\n");
        if (prevLines[prevLines.length - 1] === "") prevLines.pop();
        const alreadyHandled = prevLines.length;
        const maxLen = Math.max(0, lines.length - alreadyHandled);
        for (let j = 0; j < maxLen; j++) {
          result.push({
            left: { value: "", type: "empty" },
            right: {
              lineNumber: newLine++,
              value: lines[alreadyHandled + j],
              type: "added",
            },
          });
        }
      } else {
        for (const line of lines) {
          result.push({
            left: { value: "", type: "empty" },
            right: { lineNumber: newLine++, value: line, type: "added" },
          });
        }
      }
    } else if (change.removed) {
      const nextChange =
        i + 1 < lineChanges.length ? lineChanges[i + 1] : null;
      if (nextChange?.added) {
        const nextLines = nextChange.value.split("\n");
        if (nextLines[nextLines.length - 1] === "") nextLines.pop();
        const pairedCount = Math.min(lines.length, nextLines.length);

        for (let j = 0; j < pairedCount; j++) {
          const wordChanges = normalizeChanges(
            diffWords(lines[j], nextLines[j]),
          );
          result.push({
            left: {
              lineNumber: oldLine++,
              value: lines[j],
              type: "removed",
              wordChanges,
            },
            right: {
              lineNumber: newLine++,
              value: nextLines[j],
              type: "added",
              wordChanges,
            },
          });
        }

        for (let j = pairedCount; j < lines.length; j++) {
          result.push({
            left: { lineNumber: oldLine++, value: lines[j], type: "removed" },
            right: { value: "", type: "empty" },
          });
        }
      } else {
        for (const line of lines) {
          result.push({
            left: { lineNumber: oldLine++, value: line, type: "removed" },
            right: { value: "", type: "empty" },
          });
        }
      }
    } else {
      for (const line of lines) {
        result.push({
          left: { lineNumber: oldLine, value: line, type: "unchanged" },
          right: { lineNumber: newLine, value: line, type: "unchanged" },
        });
        oldLine++;
        newLine++;
      }
    }
  }

  return result;
}
