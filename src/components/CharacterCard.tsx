"use client";

import type { Character } from "@/types";
import { cangjieCodeToChars, cangjieCodeToRadicals } from "@/data/radicals";

interface CharacterCardProps {
  character: Character;
  showCode?: boolean;
  showDecomposition?: boolean;
  size?: "sm" | "md" | "lg";
  onClick?: () => void;
  highlighted?: boolean;
}

export default function CharacterCard({
  character,
  showCode = true,
  showDecomposition = true,
  size = "md",
  onClick,
  highlighted = false,
}: CharacterCardProps) {
  const primaryPinyin = character.pinyin[0];
  const primaryCode = character.cangjie[0];
  const radicals = cangjieCodeToRadicals(primaryCode);
  const radicalChars = cangjieCodeToChars(primaryCode);

  const sizeClasses = {
    sm: "p-3",
    md: "p-4",
    lg: "p-6",
  };

  const charSizeClasses = {
    sm: "text-4xl",
    md: "text-6xl",
    lg: "text-8xl",
  };

  return (
    <div
      onClick={onClick}
      className={`
        bg-slate-800 rounded-xl ${sizeClasses[size]}
        ${onClick ? "cursor-pointer hover:bg-slate-700" : ""}
        ${highlighted ? "ring-2 ring-blue-400" : ""}
        transition-all duration-200
      `}
    >
      {/* Main character */}
      <div className="text-center mb-3">
        <span className={`${charSizeClasses[size]} font-serif text-white`}>
          {character.char}
        </span>
      </div>

      {/* Pinyin */}
      <div className="text-center mb-3">
        <span className="text-xl text-blue-400 font-medium">
          {primaryPinyin?.toneMarked}
        </span>
        {character.pinyin.length > 1 && (
          <span className="text-sm text-slate-400 ml-2">
            ({character.pinyin.slice(1).map((p) => p.toneMarked).join(", ")})
          </span>
        )}
      </div>

      {/* Definition */}
      <div className="text-center mb-4">
        <p className="text-slate-300 text-sm line-clamp-2">
          {character.definitions[0]}
        </p>
      </div>

      {showCode && (
        <div className="border-t border-slate-700 pt-3">
          {/* Cangjie code */}
          <div className="flex justify-center items-center gap-2 mb-2">
            <span className="text-lg font-mono text-green-400 uppercase">
              {primaryCode}
            </span>
            <span className="text-slate-500">=</span>
            <span className="text-lg text-yellow-400">{radicalChars}</span>
          </div>

          {showDecomposition && (
            <div className="flex justify-center gap-1 flex-wrap">
              {radicals.map((radical, i) => (
                <div
                  key={i}
                  className="flex flex-col items-center px-2 py-1 bg-slate-700 rounded"
                >
                  <span className="text-lg">{radical.char}</span>
                  <span className="text-xs text-slate-400">{radical.key}</span>
                </div>
              ))}
            </div>
          )}

          {/* Mnemonic hint */}
          {radicals.length > 0 && (
            <p className="text-center text-xs text-slate-500 mt-2">
              {radicals.map((r) => r.name).join(" + ")} = {character.char}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

// Compact version for lists
export function CharacterCardCompact({
  character,
  onClick,
}: {
  character: Character;
  onClick?: () => void;
}) {
  const primaryPinyin = character.pinyin[0];
  const primaryCode = character.cangjie[0];

  return (
    <div
      onClick={onClick}
      className={`
        flex items-center gap-3 p-3 bg-slate-800 rounded-lg
        ${onClick ? "cursor-pointer hover:bg-slate-700" : ""}
        transition-colors
      `}
    >
      <span className="text-3xl font-serif">{character.char}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-blue-400">{primaryPinyin?.toneMarked}</span>
          <span className="text-green-400 font-mono uppercase text-sm">
            {primaryCode}
          </span>
        </div>
        <p className="text-slate-400 text-sm truncate">
          {character.definitions[0]}
        </p>
      </div>
    </div>
  );
}
