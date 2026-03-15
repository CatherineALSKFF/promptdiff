"use client";

import React from "react";
import type { VariableInfo } from "@/lib/variables";

interface VariableListProps {
  variablesA: VariableInfo[];
  variablesB: VariableInfo[];
}

export default function VariableList({
  variablesA,
  variablesB,
}: VariableListProps) {
  const allVars = new Map<string, { inA: boolean; inB: boolean; pattern: string }>();

  for (const v of variablesA) {
    allVars.set(v.name, { inA: true, inB: false, pattern: v.pattern });
  }
  for (const v of variablesB) {
    const existing = allVars.get(v.name);
    if (existing) {
      existing.inB = true;
    } else {
      allVars.set(v.name, { inA: false, inB: true, pattern: v.pattern });
    }
  }

  if (allVars.size === 0) return null;

  return (
    <div className="rounded-lg border border-zinc-800/60 bg-zinc-900/60 p-3">
      <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
        Variables Detected
      </h3>
      <div className="flex flex-wrap gap-1.5">
        {Array.from(allVars.entries()).map(([name, info]) => (
          <span
            key={name}
            className={`
              inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono
              ${
                info.inA && info.inB
                  ? "bg-violet-500/15 text-violet-300 border border-violet-500/20"
                  : info.inA
                    ? "bg-red-500/15 text-red-300 border border-red-500/20"
                    : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/20"
              }
            `}
          >
            <span className="opacity-60">{info.pattern}</span>
            {info.inA && info.inB && (
              <span className="text-[9px] text-violet-400 font-sans font-medium uppercase">
                both
              </span>
            )}
            {info.inA && !info.inB && (
              <span className="text-[9px] text-red-400 font-sans font-medium uppercase">
                A only
              </span>
            )}
            {!info.inA && info.inB && (
              <span className="text-[9px] text-emerald-400 font-sans font-medium uppercase">
                B only
              </span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
