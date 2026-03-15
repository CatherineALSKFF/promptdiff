"use client";

import React from "react";
import type { DiffMode, DiffResult, SplitDiffLine, LineDiffEntry } from "@/lib/diff-engine";
import InlineDiff from "./inline-diff";
import SplitDiff from "./split-diff";
import UnifiedDiff from "./unified-diff";

interface DiffViewProps {
  mode: DiffMode;
  wordDiff: DiffResult;
  splitLines: SplitDiffLine[];
  lineDiff: LineDiffEntry[];
}

export default function DiffView({
  mode,
  wordDiff,
  splitLines,
  lineDiff,
}: DiffViewProps) {
  return (
    <div className="relative rounded-lg border border-zinc-800 bg-zinc-950/80 overflow-hidden">
      <div className="overflow-auto max-h-[60vh] scrollbar-thin">
        <div className="min-w-0">
          {mode === "inline" && <InlineDiff changes={wordDiff.changes} />}
          {mode === "split" && <SplitDiff lines={splitLines} />}
          {mode === "unified" && <UnifiedDiff entries={lineDiff} />}
        </div>
      </div>
    </div>
  );
}
