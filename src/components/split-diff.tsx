"use client";

import React from "react";
import type { SplitDiffLine, DiffChange } from "@/lib/diff-engine";
import { VARIABLE_REGEX } from "@/lib/variables";

interface SplitDiffProps {
  lines: SplitDiffLine[];
}

function renderWordChanges(
  wordChanges: DiffChange[],
  side: "left" | "right",
) {
  return wordChanges.map((wc, i) => {
    if (side === "left" && wc.added) return null;
    if (side === "right" && wc.removed) return null;

    if (wc.removed && side === "left") {
      return (
        <span
          key={i}
          className="bg-red-500/30 text-red-200 rounded-sm px-0.5"
        >
          {wc.value}
        </span>
      );
    }
    if (wc.added && side === "right") {
      return (
        <span
          key={i}
          className="bg-emerald-500/30 text-emerald-200 rounded-sm px-0.5"
        >
          {wc.value}
        </span>
      );
    }
    return <span key={i}>{wc.value}</span>;
  });
}

function renderWithVariables(text: string) {
  const parts = text.split(VARIABLE_REGEX);
  return parts.map((part, i) => {
    if (VARIABLE_REGEX.test(part)) {
      return (
        <span
          key={i}
          className="bg-violet-500/20 text-violet-300 rounded px-0.5"
        >
          {part}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function SideLine({
  lineNumber,
  value,
  type,
  wordChanges,
  side,
}: {
  lineNumber?: number;
  value: string;
  type: string;
  wordChanges?: DiffChange[];
  side: "left" | "right";
}) {
  let bgClass = "";
  let textClass = "text-zinc-300";
  let gutterBg = "";

  if (type === "removed") {
    bgClass = "bg-red-500/10";
    textClass = "text-red-300";
    gutterBg = "bg-red-500/20";
  } else if (type === "added") {
    bgClass = "bg-emerald-500/10";
    textClass = "text-emerald-300";
    gutterBg = "bg-emerald-500/20";
  } else if (type === "empty") {
    bgClass = "bg-zinc-900/50";
    textClass = "text-transparent";
    gutterBg = "bg-zinc-900/50";
  }

  const content = wordChanges
    ? renderWordChanges(wordChanges, side)
    : renderWithVariables(value);

  return (
    <div className={`flex min-h-[1.75rem] ${bgClass} hover:brightness-110 transition-all`}>
      <span
        className={`w-10 shrink-0 text-right pr-2 text-xs text-zinc-600 select-none leading-7 ${gutterBg}`}
      >
        {lineNumber ?? ""}
      </span>
      <span className={`flex-1 px-2 leading-7 ${textClass} truncate`}>
        {type === "empty" ? "\u00a0" : content}
      </span>
    </div>
  );
}

export default function SplitDiff({ lines }: SplitDiffProps) {
  if (lines.length === 0) {
    return (
      <div className="flex items-center justify-center py-16 text-zinc-500">
        Enter text in both editors to see the diff
      </div>
    );
  }

  const allUnchanged = lines.every(
    (l) => l.left.type === "unchanged" && l.right.type === "unchanged",
  );
  if (allUnchanged) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="flex items-center gap-2 text-emerald-400">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M20 6L9 17l-5-5" />
          </svg>
          <span className="text-sm font-medium">
            Prompts are identical — no differences found
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="font-mono text-sm flex">
      <div className="flex-1 border-r border-zinc-800">
        {lines.map((line, i) => (
          <SideLine
            key={`l-${i}`}
            lineNumber={line.left.lineNumber}
            value={line.left.value}
            type={line.left.type}
            wordChanges={line.left.wordChanges}
            side="left"
          />
        ))}
      </div>
      <div className="flex-1">
        {lines.map((line, i) => (
          <SideLine
            key={`r-${i}`}
            lineNumber={line.right.lineNumber}
            value={line.right.value}
            type={line.right.type}
            wordChanges={line.right.wordChanges}
            side="right"
          />
        ))}
      </div>
    </div>
  );
}
