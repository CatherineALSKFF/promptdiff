"use client";

import React from "react";
import type { LineDiffEntry } from "@/lib/diff-engine";
import { VARIABLE_REGEX } from "@/lib/variables";

interface UnifiedDiffProps {
  entries: LineDiffEntry[];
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

export default function UnifiedDiff({ entries }: UnifiedDiffProps) {
  if (entries.length === 0) {
    return (
      <div className="flex items-center justify-center py-16 text-zinc-500">
        Enter text in both editors to see the diff
      </div>
    );
  }

  const allUnchanged = entries.every((e) => e.type === "unchanged");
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

  const CONTEXT = 3;
  const changedIndices = new Set<number>();
  entries.forEach((e, i) => {
    if (e.type !== "unchanged") {
      for (let j = Math.max(0, i - CONTEXT); j <= Math.min(entries.length - 1, i + CONTEXT); j++) {
        changedIndices.add(j);
      }
    }
  });

  const visibleEntries: { entry: LineDiffEntry; index: number; separator: boolean }[] = [];
  let lastIndex = -1;

  for (let i = 0; i < entries.length; i++) {
    if (!changedIndices.has(i)) continue;

    if (lastIndex >= 0 && i - lastIndex > 1) {
      visibleEntries.push({
        entry: entries[i],
        index: i,
        separator: true,
      });
    }

    visibleEntries.push({
      entry: entries[i],
      index: i,
      separator: false,
    });

    lastIndex = i;
  }

  if (visibleEntries.length === 0) {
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
    <div className="font-mono text-sm leading-relaxed">
      {visibleEntries.map(({ entry, index, separator }) => {
        const elements: React.ReactNode[] = [];

        if (separator) {
          elements.push(
            <div
              key={`sep-${index}`}
              className="flex items-center py-1 px-2 bg-zinc-800/50 border-y border-zinc-800"
            >
              <span className="text-xs text-zinc-500">
                ···
              </span>
            </div>,
          );
        }

        let bgClass = "";
        let textClass = "text-zinc-300";
        let prefix = " ";

        if (entry.type === "added") {
          bgClass = "bg-emerald-500/10 hover:bg-emerald-500/15";
          textClass = "text-emerald-300";
          prefix = "+";
        } else if (entry.type === "removed") {
          bgClass = "bg-red-500/10 hover:bg-red-500/15";
          textClass = "text-red-300";
          prefix = "-";
        } else {
          bgClass = "hover:bg-zinc-800/50";
        }

        elements.push(
          <div
            key={`line-${index}`}
            className={`flex min-h-[1.625rem] ${bgClass} transition-colors`}
          >
            <span className="w-10 shrink-0 text-right pr-2 text-xs text-zinc-600 select-none leading-relaxed">
              {entry.oldLineNumber ?? ""}
            </span>
            <span className="w-10 shrink-0 text-right pr-2 text-xs text-zinc-600 select-none leading-relaxed">
              {entry.newLineNumber ?? ""}
            </span>
            <span
              className={`w-5 shrink-0 text-center select-none font-bold ${
                entry.type === "added"
                  ? "text-emerald-500"
                  : entry.type === "removed"
                    ? "text-red-500"
                    : "text-zinc-700"
              }`}
            >
              {prefix}
            </span>
            <span className={`flex-1 px-2 ${textClass} ${entry.type === "removed" ? "line-through decoration-red-500/40" : ""}`}>
              {renderWithVariables(entry.value)}
            </span>
          </div>,
        );

        return <React.Fragment key={`group-${index}`}>{elements}</React.Fragment>;
      })}
    </div>
  );
}
