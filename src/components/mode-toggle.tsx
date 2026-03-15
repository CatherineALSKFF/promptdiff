"use client";

import React from "react";
import type { DiffMode } from "@/lib/diff-engine";

interface ModeToggleProps {
  mode: DiffMode;
  onChange: (mode: DiffMode) => void;
}

const modes: { value: DiffMode; label: string; icon: string }[] = [
  { value: "inline", label: "Inline", icon: "M4 6h16M4 12h16M4 18h16" },
  { value: "split", label: "Split", icon: "M12 4v16M4 4h16v16H4z" },
  { value: "unified", label: "Unified", icon: "M4 6h16M4 10h16M4 14h8" },
];

export default function ModeToggle({ mode, onChange }: ModeToggleProps) {
  return (
    <div className="flex items-center bg-zinc-800/80 rounded-lg p-0.5 border border-zinc-700/50">
      {modes.map((m) => (
        <button
          key={m.value}
          onClick={() => onChange(m.value)}
          className={`
            flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200
            ${
              mode === m.value
                ? "bg-zinc-700 text-white shadow-sm"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-700/50"
            }
          `}
          title={`${m.label} diff view (Cmd+D to cycle)`}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={m.icon} />
          </svg>
          {m.label}
        </button>
      ))}
    </div>
  );
}
