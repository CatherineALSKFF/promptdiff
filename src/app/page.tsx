"use client";

import React, { useState, useCallback, useEffect, useMemo, useRef } from "react";
import PromptEditor from "@/components/prompt-editor";
import DiffView from "@/components/diff-view";
import StatsPanel from "@/components/stats-panel";
import VariableList from "@/components/variable-list";
import HistoryPanel from "@/components/history-panel";
import ModeToggle from "@/components/mode-toggle";
import {
  type DiffMode,
  computeWordDiff,
  computeSplitDiff,
  computeLineDiff,
} from "@/lib/diff-engine";
import { extractVariables } from "@/lib/variables";
import { countTokens } from "@/lib/tokenizer";
import { similarityPercentage } from "@/lib/similarity";
import {
  getHistory,
  saveToHistory,
  deleteFromHistory,
  clearHistory,
  encodeShareURL,
  type HistoryEntry,
} from "@/lib/history";
import { PRESETS } from "@/lib/presets";

export default function Home() {
  const [versionA, setVersionA] = useState("");
  const [versionB, setVersionB] = useState("");
  const [diffMode, setDiffMode] = useState<DiffMode>("inline");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [shareTooltip, setShareTooltip] = useState(false);
  const [presetsOpen, setPresetsOpen] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const [debouncedA, setDebouncedA] = useState("");
  const [debouncedB, setDebouncedB] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const encoded = params.get("d");
    if (encoded) {
      try {
        const data = JSON.parse(decodeURIComponent(atob(encoded)));
        if (data.a) setVersionA(data.a);
        if (data.b) setVersionB(data.b);
      } catch {
        // Invalid share data
      }
    }
    setHistory(getHistory());
  }, []);

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      setDebouncedA(versionA);
      setDebouncedB(versionB);
    }, 200);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [versionA, versionB]);

  const wordDiff = useMemo(
    () => computeWordDiff(debouncedA, debouncedB),
    [debouncedA, debouncedB],
  );

  const splitLines = useMemo(
    () => computeSplitDiff(debouncedA, debouncedB),
    [debouncedA, debouncedB],
  );

  const lineDiff = useMemo(
    () => computeLineDiff(debouncedA, debouncedB),
    [debouncedA, debouncedB],
  );

  const tokensA = useMemo(() => countTokens(debouncedA), [debouncedA]);
  const tokensB = useMemo(() => countTokens(debouncedB), [debouncedB]);
  const similarity = useMemo(
    () => similarityPercentage(debouncedA, debouncedB),
    [debouncedA, debouncedB],
  );

  const variablesA = useMemo(
    () => extractVariables(debouncedA),
    [debouncedA],
  );
  const variablesB = useMemo(
    () => extractVariables(debouncedB),
    [debouncedB],
  );

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "d") {
        e.preventDefault();
        setDiffMode((prev) => {
          const modes: DiffMode[] = ["inline", "split", "unified"];
          const idx = modes.indexOf(prev);
          return modes[(idx + 1) % modes.length];
        });
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const handleSwap = useCallback(() => {
    const tmpA = versionA;
    setVersionA(versionB);
    setVersionB(tmpA);
  }, [versionA, versionB]);

  const handleShare = useCallback(async () => {
    const url = encodeShareURL(versionA, versionB);
    await navigator.clipboard.writeText(url);
    setShareTooltip(true);
    setTimeout(() => setShareTooltip(false), 2000);
  }, [versionA, versionB]);

  const handleSave = useCallback(() => {
    if (!versionA && !versionB) return;
    const entry = saveToHistory(versionA, versionB);
    setHistory((prev) => [entry, ...prev]);
  }, [versionA, versionB]);

  const handleLoadHistory = useCallback((entry: HistoryEntry) => {
    setVersionA(entry.versionA);
    setVersionB(entry.versionB);
    setHistoryOpen(false);
  }, []);

  const handleDeleteHistory = useCallback((id: string) => {
    deleteFromHistory(id);
    setHistory((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const handleClearHistory = useCallback(() => {
    clearHistory();
    setHistory([]);
  }, []);

  const handlePreset = useCallback(
    (preset: (typeof PRESETS)[number]) => {
      setVersionA(preset.versionA);
      setVersionB(preset.versionB);
      setPresetsOpen(false);
    },
    [],
  );

  const hasContent = versionA.length > 0 || versionB.length > 0;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-zinc-950/80 border-b border-zinc-800/60">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-bold tracking-tight">
              <span className="gradient-text">prompt</span>
              <span className="text-zinc-400">diff</span>
            </h1>
            <ModeToggle mode={diffMode} onChange={setDiffMode} />
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => setPresetsOpen(!presetsOpen)}
                className="text-xs text-zinc-400 hover:text-zinc-200 transition-colors px-3 py-1.5 rounded-md hover:bg-zinc-800 border border-zinc-800/60"
              >
                Examples
              </button>
              {presetsOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setPresetsOpen(false)}
                  />
                  <div className="absolute right-0 top-full mt-1 w-64 bg-zinc-900 border border-zinc-800 rounded-lg shadow-xl z-50 py-1 overflow-hidden">
                    {PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        onClick={() => handlePreset(preset)}
                        className="w-full text-left px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <button
              onClick={handleSwap}
              className="text-xs text-zinc-400 hover:text-zinc-200 transition-colors px-3 py-1.5 rounded-md hover:bg-zinc-800 border border-zinc-800/60"
              title="Swap Version A and B"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="inline mr-1"
              >
                <path d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4" />
              </svg>
              Swap
            </button>

            <button
              onClick={handleSave}
              disabled={!hasContent}
              className="text-xs text-zinc-400 hover:text-zinc-200 transition-colors px-3 py-1.5 rounded-md hover:bg-zinc-800 border border-zinc-800/60 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Save
            </button>

            <button
              onClick={() => {
                setHistory(getHistory());
                setHistoryOpen(true);
              }}
              className="text-xs text-zinc-400 hover:text-zinc-200 transition-colors px-3 py-1.5 rounded-md hover:bg-zinc-800 border border-zinc-800/60"
            >
              History
            </button>

            <div className="relative">
              <button
                onClick={handleShare}
                disabled={!hasContent}
                className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors px-3 py-1.5 rounded-md hover:bg-indigo-500/10 border border-indigo-500/30 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Share
              </button>
              {shareTooltip && (
                <div className="absolute right-0 top-full mt-1 px-2 py-1 bg-zinc-800 rounded text-[10px] text-zinc-300 whitespace-nowrap">
                  Link copied to clipboard!
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1600px] mx-auto w-full px-4 sm:px-6 py-6 space-y-5">
        <div className="flex gap-4 flex-col lg:flex-row">
          <PromptEditor
            label="Version A"
            value={versionA}
            onChange={setVersionA}
            side="left"
          />
          <PromptEditor
            label="Version B"
            value={versionB}
            onChange={setVersionB}
            side="right"
          />
        </div>

        {hasContent && (
          <StatsPanel
            charsAdded={wordDiff.addedChars}
            charsRemoved={wordDiff.removedChars}
            wordsAdded={wordDiff.addedWords}
            wordsRemoved={wordDiff.removedWords}
            tokensA={tokensA}
            tokensB={tokensB}
            similarity={similarity}
          />
        )}

        {(variablesA.length > 0 || variablesB.length > 0) && (
          <VariableList variablesA={variablesA} variablesB={variablesB} />
        )}

        {hasContent && (
          <div className="diff-transition">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">
                Diff Output
              </h2>
              <span className="text-[10px] text-zinc-600">
                {diffMode === "inline"
                  ? "Inline view — all changes in a single stream"
                  : diffMode === "split"
                    ? "Split view — side-by-side comparison"
                    : "Unified view — changed sections with context"}
              </span>
            </div>
            <DiffView
              mode={diffMode}
              wordDiff={wordDiff}
              splitLines={splitLines}
              lineDiff={lineDiff}
            />
          </div>
        )}

        {!hasContent && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 flex items-center justify-center mb-4 border border-indigo-500/10">
              <svg
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="text-indigo-400"
              >
                <path d="M12 3v18M3 12h18" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-zinc-200 mb-2">
              Compare your prompts
            </h2>
            <p className="text-sm text-zinc-500 max-w-md mb-6">
              Paste two prompt versions above to see character-level diffs,
              token counts, variable detection, and similarity scores.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setPresetsOpen(true)}
                className="text-sm px-4 py-2 rounded-lg bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 transition-colors border border-indigo-500/20"
              >
                Try an example
              </button>
              <span className="text-xs text-zinc-600">
                or press{" "}
                <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 text-[10px] font-mono border border-zinc-700">
                  Cmd+D
                </kbd>{" "}
                to switch diff modes
              </span>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-zinc-800/60 py-4">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 flex items-center justify-between text-xs text-zinc-600">
          <span>promptdiff</span>
          <span>MIT License</span>
        </div>
      </footer>

      <HistoryPanel
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        entries={history}
        onLoad={handleLoadHistory}
        onDelete={handleDeleteHistory}
        onClear={handleClearHistory}
      />
    </div>
  );
}
