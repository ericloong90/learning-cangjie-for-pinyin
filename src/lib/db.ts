"use client";

import Dexie, { type EntityTable } from "dexie";
import type { ProgressRecord } from "@/types";

const db = new Dexie("CangjieLearnDB") as Dexie & {
  progress: EntityTable<ProgressRecord, "id">;
};

db.version(1).stores({
  progress: "++id, charOrKey, type, lastPracticed, learned",
});

export { db };

export async function getProgress(
  charOrKey: string,
  type: "character" | "radical"
): Promise<ProgressRecord | undefined> {
  return db.progress.where({ charOrKey, type }).first();
}

export async function updateProgress(
  charOrKey: string,
  type: "character" | "radical",
  correct: boolean
): Promise<void> {
  const existing = await getProgress(charOrKey, type);

  if (existing) {
    await db.progress.update(existing.id!, {
      attempts: existing.attempts + 1,
      correct: existing.correct + (correct ? 1 : 0),
      lastPracticed: new Date(),
      learned: existing.correct + (correct ? 1 : 0) >= 3,
    });
  } else {
    await db.progress.add({
      charOrKey,
      type,
      attempts: 1,
      correct: correct ? 1 : 0,
      lastPracticed: new Date(),
      learned: false,
    });
  }
}

export async function markAsLearned(
  charOrKey: string,
  type: "character" | "radical"
): Promise<void> {
  const existing = await getProgress(charOrKey, type);

  if (existing) {
    await db.progress.update(existing.id!, { learned: true });
  } else {
    await db.progress.add({
      charOrKey,
      type,
      attempts: 0,
      correct: 0,
      lastPracticed: new Date(),
      learned: true,
    });
  }
}

export async function getLearnedCount(
  type: "character" | "radical"
): Promise<number> {
  return db.progress.where({ type, learned: true }).count();
}

export async function getAllProgress(): Promise<ProgressRecord[]> {
  return db.progress.toArray();
}

export async function getRecentProgress(limit = 10): Promise<ProgressRecord[]> {
  return db.progress.orderBy("lastPracticed").reverse().limit(limit).toArray();
}
