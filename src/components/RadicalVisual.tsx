/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useState, useEffect, useMemo } from "react";
import type { Radical } from "@/types";
import { cangjieCodeToRadicals } from "@/data/radicals";

interface RadicalVisualProps {
  code: string;
  animate?: boolean;
  speed?: number; // ms per step
}

function getCategoryBgColor(category: string): string {
  switch (category) {
    case "natural":
      return "bg-blue-600";
    case "calligraphy":
      return "bg-green-600";
    case "human":
      return "bg-red-600";
    case "transform":
      return "bg-purple-600";
    default:
      return "bg-slate-600";
  }
}

export default function RadicalVisual({
  code,
  animate = true,
  speed = 600,
}: RadicalVisualProps) {
  const radicals = useMemo(() => cangjieCodeToRadicals(code), [code]);
  const initialCount = animate ? 0 : radicals.length;
  const [visibleCount, setVisibleCount] = useState(initialCount);
  const [isAnimating, setIsAnimating] = useState(animate);

  useEffect(() => {
    if (!animate) {
      return;
    }

    // Reset for animation - intentional sync with props
    setVisibleCount(0);
    setIsAnimating(true);

    const timer = setInterval(() => {
      setVisibleCount((prev) => {
        if (prev >= radicals.length) {
          clearInterval(timer);
          setIsAnimating(false);
          return prev;
        }
        return prev + 1;
      });
    }, speed);

    return () => clearInterval(timer);
  }, [code, animate, speed, radicals.length]);

  const restart = () => {
    setVisibleCount(0);
    setIsAnimating(true);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Animated radicals display */}
      <div className="flex items-center gap-2">
        {radicals.map((radical, i) => (
          <div
            key={i}
            className={`
              flex flex-col items-center p-3 rounded-lg transition-all duration-300
              ${getCategoryBgColor(radical.category)}
              ${i < visibleCount ? "opacity-100 scale-100" : "opacity-0 scale-75"}
            `}
          >
            <span className="text-3xl">{radical.char}</span>
            <span className="text-xs mt-1">{radical.key}</span>
          </div>
        ))}
      </div>

      {/* Code display */}
      <div className="flex items-center gap-2 text-lg">
        <span className="font-mono text-green-400 uppercase">
          {code.slice(0, visibleCount)}
          <span className="opacity-30">{code.slice(visibleCount)}</span>
        </span>
      </div>

      {/* Restart button */}
      {!isAnimating && animate && (
        <button
          onClick={restart}
          className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
        >
          Replay animation
        </button>
      )}
    </div>
  );
}

// Single radical display
export function RadicalDisplay({
  radical,
  size = "md",
  showDetails = true,
}: {
  radical: Radical;
  size?: "sm" | "md" | "lg";
  showDetails?: boolean;
}) {
  const sizeClasses = {
    sm: "w-12 h-12",
    md: "w-20 h-20",
    lg: "w-28 h-28",
  };

  const textSizes = {
    sm: "text-2xl",
    md: "text-4xl",
    lg: "text-6xl",
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={`
          ${sizeClasses[size]} ${getCategoryBgColor(radical.category)}
          flex items-center justify-center rounded-xl
        `}
      >
        <span className={textSizes[size]}>{radical.char}</span>
      </div>
      {showDetails && (
        <>
          <div className="text-center">
            <span className="font-mono text-lg text-green-400">{radical.key}</span>
            <span className="text-slate-400 mx-2">-</span>
            <span className="text-slate-300">{radical.name}</span>
          </div>
          <p className="text-xs text-slate-500 text-center max-w-xs">
            {radical.mnemonic}
          </p>
        </>
      )}
    </div>
  );
}
