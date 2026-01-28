"use client";

import { KEYBOARD_ROWS, KEY_TO_RADICAL, RADICAL_CATEGORIES } from "@/data/radicals";
import type { Radical } from "@/types";

interface KeyboardProps {
  onKeyPress?: (key: string) => void;
  highlightedKeys?: string[];
  pressedKeys?: string[];
  disabled?: boolean;
  showRadicals?: boolean;
}

function getCategoryColor(category: string): string {
  switch (category) {
    case "natural":
      return "bg-blue-600 hover:bg-blue-500 border-blue-400";
    case "calligraphy":
      return "bg-green-600 hover:bg-green-500 border-green-400";
    case "human":
      return "bg-red-600 hover:bg-red-500 border-red-400";
    case "transform":
      return "bg-purple-600 hover:bg-purple-500 border-purple-400";
    default:
      return "bg-slate-600 hover:bg-slate-500 border-slate-400";
  }
}

function KeyButton({
  keyLabel,
  radical,
  onPress,
  highlighted,
  pressed,
  disabled,
  showRadical,
}: {
  keyLabel: string;
  radical?: Radical;
  onPress?: () => void;
  highlighted?: boolean;
  pressed?: boolean;
  disabled?: boolean;
  showRadical?: boolean;
}) {
  const baseClasses =
    "relative flex flex-col items-center justify-center rounded-lg border-2 font-bold transition-all duration-150 select-none";
  const sizeClasses = "w-10 h-14 sm:w-12 sm:h-16 md:w-14 md:h-18";

  let colorClasses = radical
    ? getCategoryColor(radical.category)
    : "bg-slate-700 hover:bg-slate-600 border-slate-500";

  if (highlighted) {
    colorClasses = "bg-yellow-500 hover:bg-yellow-400 border-yellow-300 ring-2 ring-yellow-300";
  }
  if (pressed) {
    colorClasses = "bg-white text-slate-900 border-white scale-95";
  }
  if (disabled) {
    colorClasses = "bg-slate-800 border-slate-700 opacity-50 cursor-not-allowed";
  }

  return (
    <button
      type="button"
      onClick={onPress}
      disabled={disabled}
      className={`${baseClasses} ${sizeClasses} ${colorClasses}`}
    >
      <span className="text-xs opacity-70">{keyLabel}</span>
      {showRadical && radical && (
        <span className="text-xl leading-none">{radical.char}</span>
      )}
    </button>
  );
}

export default function Keyboard({
  onKeyPress,
  highlightedKeys = [],
  pressedKeys = [],
  disabled = false,
  showRadicals = true,
}: KeyboardProps) {
  const handleKeyPress = (key: string) => {
    if (!disabled && onKeyPress) {
      onKeyPress(key);
    }
  };

  return (
    <div className="flex flex-col items-center gap-1 p-4 bg-slate-800 rounded-xl">
      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-2 mb-3 text-xs">
        {Object.entries(RADICAL_CATEGORIES).map(([key, { name, color }]) => (
          <div key={key} className="flex items-center gap-1">
            <div
              className={`w-3 h-3 rounded ${
                color === "blue"
                  ? "bg-blue-600"
                  : color === "green"
                    ? "bg-green-600"
                    : color === "red"
                      ? "bg-red-600"
                      : "bg-purple-600"
              }`}
            />
            <span className="text-slate-400">{name}</span>
          </div>
        ))}
      </div>

      {/* Keyboard rows */}
      {KEYBOARD_ROWS.map((row, rowIndex) => (
        <div
          key={rowIndex}
          className="flex gap-1"
          style={{ marginLeft: rowIndex === 1 ? "1rem" : rowIndex === 2 ? "2rem" : 0 }}
        >
          {row.map((key) => {
            const radical = KEY_TO_RADICAL[key];
            return (
              <KeyButton
                key={key}
                keyLabel={key}
                radical={radical}
                onPress={() => handleKeyPress(key)}
                highlighted={highlightedKeys.includes(key)}
                pressed={pressedKeys.includes(key)}
                disabled={disabled || !radical}
                showRadical={showRadicals}
              />
            );
          })}
        </div>
      ))}

      {/* Special keys */}
      <div className="flex gap-2 mt-2">
        <button
          type="button"
          onClick={() => handleKeyPress("BACKSPACE")}
          disabled={disabled}
          className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
        >
          Backspace
        </button>
        <button
          type="button"
          onClick={() => handleKeyPress("CLEAR")}
          disabled={disabled}
          className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
        >
          Clear
        </button>
        <button
          type="button"
          onClick={() => handleKeyPress("ENTER")}
          disabled={disabled}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
        >
          Enter
        </button>
      </div>
    </div>
  );
}
