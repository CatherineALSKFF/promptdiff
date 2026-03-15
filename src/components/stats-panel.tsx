"use client";

import React, { useEffect, useRef, useState } from "react";

interface StatsPanelProps {
  charsAdded: number;
  charsRemoved: number;
  wordsAdded: number;
  wordsRemoved: number;
  tokensA: number;
  tokensB: number;
  similarity: number;
}

function AnimatedNumber({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const prev = prevRef.current;
    const diff = value - prev;
    if (diff === 0) return;

    const steps = 15;
    let step = 0;
    const interval = setInterval(() => {
      step++;
      const progress = step / steps;
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(prev + diff * eased));
      if (step >= steps) {
        clearInterval(interval);
        setDisplay(value);
      }
    }, 20);

    prevRef.current = value;
    return () => clearInterval(interval);
  }, [value]);

  return (
    <span className="tabular-nums">
      {typeof display === "number" && display % 1 !== 0
        ? display.toFixed(1)
        : display}
      {suffix}
    </span>
  );
}

function StatCard({
  label,
  children,
  accent,
}: {
  label: string;
  children: React.ReactNode;
  accent?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-0.5 px-4 py-2">
      <span className={`text-lg font-bold ${accent || "text-zinc-100"}`}>
        {children}
      </span>
      <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-medium">
        {label}
      </span>
    </div>
  );
}

export default function StatsPanel({
  charsAdded,
  charsRemoved,
  wordsAdded,
  wordsRemoved,
  tokensA,
  tokensB,
  similarity,
}: StatsPanelProps) {
  return (
    <div className="flex items-center justify-center flex-wrap gap-1 py-3 px-4 rounded-lg bg-zinc-900/60 border border-zinc-800/60">
      <StatCard label="Chars Added" accent="text-emerald-400">
        +<AnimatedNumber value={charsAdded} />
      </StatCard>
      <div className="w-px h-8 bg-zinc-800" />
      <StatCard label="Chars Removed" accent="text-red-400">
        -<AnimatedNumber value={charsRemoved} />
      </StatCard>
      <div className="w-px h-8 bg-zinc-800" />
      <StatCard label="Words Added" accent="text-emerald-400">
        +<AnimatedNumber value={wordsAdded} />
      </StatCard>
      <div className="w-px h-8 bg-zinc-800" />
      <StatCard label="Words Removed" accent="text-red-400">
        -<AnimatedNumber value={wordsRemoved} />
      </StatCard>
      <div className="w-px h-8 bg-zinc-800" />
      <StatCard label="Tokens (A)">
        <AnimatedNumber value={tokensA} />
      </StatCard>
      <div className="w-px h-8 bg-zinc-800" />
      <StatCard label="Tokens (B)">
        <AnimatedNumber value={tokensB} />
      </StatCard>
      <div className="w-px h-8 bg-zinc-800" />
      <StatCard
        label="Similarity"
        accent={
          similarity > 80
            ? "text-emerald-400"
            : similarity > 50
              ? "text-amber-400"
              : "text-red-400"
        }
      >
        <AnimatedNumber value={similarity} suffix="%" />
      </StatCard>
    </div>
  );
}
