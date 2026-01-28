"use client";

import { useState, useEffect, useCallback } from "react";
import {
  getLearnedCount,
  getAllProgress,
  updateProgress,
  markAsLearned,
} from "@/lib/db";
import type { ProgressRecord } from "@/types";

export function useProgress() {
  const [learnedCharacters, setLearnedCharacters] = useState(0);
  const [learnedRadicals, setLearnedRadicals] = useState(0);
  const [allProgress, setAllProgress] = useState<ProgressRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const [charCount, radCount, progress] = await Promise.all([
        getLearnedCount("character"),
        getLearnedCount("radical"),
        getAllProgress(),
      ]);
      setLearnedCharacters(charCount);
      setLearnedRadicals(radCount);
      setAllProgress(progress);
    } catch (err) {
      console.error("Failed to load progress:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const recordAttempt = useCallback(
    async (charOrKey: string, type: "character" | "radical", correct: boolean) => {
      await updateProgress(charOrKey, type, correct);
      await refresh();
    },
    [refresh]
  );

  const markLearned = useCallback(
    async (charOrKey: string, type: "character" | "radical") => {
      await markAsLearned(charOrKey, type);
      await refresh();
    },
    [refresh]
  );

  return {
    learnedCharacters,
    learnedRadicals,
    allProgress,
    loading,
    recordAttempt,
    markLearned,
    refresh,
  };
}

export { getAllProgress, getLearnedCount, updateProgress, markAsLearned };
