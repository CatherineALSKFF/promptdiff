"use client";

import React, { useRef, useCallback, useEffect, useState } from "react";
import { VARIABLE_REGEX } from "@/lib/variables";

interface PromptEditorProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  side: "left" | "right";
}

export default function PromptEditor({
  label,
  value,
  onChange,
  side,
}: PromptEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);
  const highlightRef = useRef<HTMLDivElement>(null);
  const [lineCount, setLineCount] = useState(1);
  const [copied, setCopied] = useState(false);

  const updateLineNumbers = useCallback(() => {
    const lines = value.split("\n").length;
    setLineCount(Math.max(lines, 1));
  }, [value]);

  useEffect(() => {
    updateLineNumbers();
  }, [updateLineNumbers]);

  const handleScroll = useCallback(() => {
    if (textareaRef.current && lineNumbersRef.current && highlightRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
      highlightRef.current.scrollTop = textareaRef.current.scrollTop;
      highlightRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  }, []);

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }, [value]);

  const renderHighlightedText = useCallback(() => {
    if (!value) return null;
    const parts = value.split(VARIABLE_REGEX);
    return parts.map((part, i) => {
      if (VARIABLE_REGEX.test(part)) {
        return (
          <span
            key={i}
            className="bg-violet-500/25 text-violet-300 rounded px-0.5"
          >
            {part}
          </span>
        );
      }
      return <span key={i}>{part}</span>;
    });
  }, [value]);

  const borderColor =
    side === "left"
      ? "border-zinc-700/50 focus-within:border-emerald-500/40"
      : "border-zinc-700/50 focus-within:border-blue-500/40";

  const labelColor =
    side === "left" ? "text-emerald-400" : "text-blue-400";

  return (
    <div className="flex flex-col flex-1 min-w-0">
      <div className="flex items-center justify-between mb-2 px-1">
        <span className={`text-sm font-semibold ${labelColor} tracking-wide`}>
          {label}
        </span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-500 tabular-nums">
            {value.length} chars
          </span>
          <button
            onClick={handleCopy}
            className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors px-2 py-0.5 rounded hover:bg-zinc-800"
            title="Copy to clipboard"
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
      </div>
      <div
        className={`relative flex rounded-lg border ${borderColor} bg-zinc-900/80 transition-colors overflow-hidden`}
      >
        <div
          ref={lineNumbersRef}
          className="select-none w-10 shrink-0 py-3 text-right pr-2 text-xs text-zinc-600 font-mono leading-[1.625rem] overflow-hidden border-r border-zinc-800"
          aria-hidden="true"
        >
          {Array.from({ length: lineCount }, (_, i) => (
            <div key={i + 1}>{i + 1}</div>
          ))}
        </div>
        <div className="relative flex-1 min-h-[200px]">
          <div
            ref={highlightRef}
            className="absolute inset-0 py-3 px-3 font-mono text-sm leading-[1.625rem] whitespace-pre-wrap break-words text-transparent pointer-events-none overflow-hidden"
            aria-hidden="true"
          >
            {renderHighlightedText()}
            {"\n"}
          </div>
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onScroll={handleScroll}
            className="relative w-full h-full min-h-[200px] resize-y py-3 px-3 bg-transparent text-zinc-300 font-mono text-sm leading-[1.625rem] outline-none placeholder:text-zinc-600 caret-zinc-300"
            style={{ caretColor: "inherit" }}
            placeholder={
              side === "left"
                ? "Paste your original prompt here..."
                : "Paste the revised prompt here..."
            }
            spellCheck={false}
          />
        </div>
      </div>
    </div>
  );
}
