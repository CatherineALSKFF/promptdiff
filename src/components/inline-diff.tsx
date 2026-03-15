"use client";

import React from "react";
import type { DiffChange } from "@/lib/diff-engine";
import { VARIABLE_REGEX } from "@/lib/variables";

interface InlineDiffProps {
  changes: DiffChange[];
}

function renderTextWithVariables(text: string, baseClass: string) {
  const parts = text.split(VARIABLE_REGEX);
  return parts.map((part, i) => {
    if (VARIABLE_REGEX.test(part)) {
      return (
        <span
          key={i}
          className={`${baseClass} bg-violet-500/20 text-violet-300 rounded px-0.5`}
        >
          {part}
        </span>
      );
    }
    return (
      <span key={i} className={baseClass}>
        {part}
      </span>
    );
  });
}

export default function InlineDiff({ changes }: InlineDiffProps) {
  if (changes.length === 0) {
    return (
      <div className="flex items-center justify-center py-16 text-zinc-500">
        Enter text in both editors to see the diff
      </div>
    );
  }

  const allUnchanged = changes.every((c) => !c.added && !c.removed);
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

  let lineNum = 1;

  return (
    <div className="font-mono text-sm leading-relaxed">
      {changes.map((change, idx) => {
        const lines = change.value.split("\n");
        const fragments: React.ReactNode[] = [];

        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          const isLastPart = i === lines.length - 1 && line === "";

          if (isLastPart) continue;

          if (change.added) {
            fragments.push(
              <div
                key={`${idx}-${i}`}
                className="flex group hover:bg-emerald-500/10 transition-colors"
              >
                <span className="w-12 shrink-0 text-right pr-3 text-zinc-600 select-none text-xs leading-relaxed">
                  {lineNum}
                </span>
                <span className="w-6 shrink-0 text-emerald-500 select-none font-bold">
                  +
                </span>
                <span className="flex-1 bg-emerald-500/15 text-emerald-300 px-2 rounded-sm">
                  {renderTextWithVariables(line, "")}
                </span>
              </div>,
            );
          } else if (change.removed) {
            fragments.push(
              <div
                key={`${idx}-${i}`}
                className="flex group hover:bg-red-500/10 transition-colors"
              >
                <span className="w-12 shrink-0 text-right pr-3 text-zinc-600 select-none text-xs leading-relaxed">
                  {lineNum}
                </span>
                <span className="w-6 shrink-0 text-red-500 select-none font-bold">
                  -
                </span>
                <span className="flex-1 bg-red-500/15 text-red-300 line-through px-2 rounded-sm decoration-red-500/40">
                  {renderTextWithVariables(line, "")}
                </span>
              </div>,
            );
          } else {
            fragments.push(
              <div
                key={`${idx}-${i}`}
                className="flex group hover:bg-zinc-800/50 transition-colors"
              >
                <span className="w-12 shrink-0 text-right pr-3 text-zinc-600 select-none text-xs leading-relaxed">
                  {lineNum}
                </span>
                <span className="w-6 shrink-0 text-zinc-700 select-none">
                  &nbsp;
                </span>
                <span className="flex-1 text-zinc-300 px-2">
                  {renderTextWithVariables(line, "")}
                </span>
              </div>,
            );
          }
          lineNum++;
        }

        return <React.Fragment key={idx}>{fragments}</React.Fragment>;
      })}
    </div>
  );
}
