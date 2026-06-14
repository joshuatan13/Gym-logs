import type { Muscle, Session } from "../types";
import { daysAgo } from "./date";

export const MUSCLE_LABELS: Record<Muscle, string> = {
  chest: "Chest",
  back: "Back",
  lats: "Lats",
  shoulders: "Shoulders",
  biceps: "Biceps",
  triceps: "Triceps",
  quads: "Quads",
  hamstrings: "Hamstrings",
  glutes: "Glutes",
  calves: "Calves",
  adductors: "Adductors",
  abductors: "Abductors",
  core: "Core",
  lower_back: "Low back",
  hip_flexors: "Hip flexors",
  mobility: "Mobility",
};

// Weekly target sets per muscle group. Tuned to Joshua's split; the back/hip
// groups carry higher targets because they're his rehab priority.
export const WEEKLY_TARGET: Record<Muscle, number> = {
  chest: 9,
  back: 9,
  lats: 9,
  shoulders: 6,
  biceps: 6,
  triceps: 6,
  quads: 9,
  hamstrings: 9,
  glutes: 12,
  calves: 6,
  adductors: 6,
  abductors: 6,
  core: 12,
  lower_back: 9,
  hip_flexors: 9,
  mobility: 6,
};

// Display grouping for the balance view.
export const MUSCLE_ORDER: Muscle[] = [
  "chest",
  "back",
  "lats",
  "shoulders",
  "biceps",
  "triceps",
  "quads",
  "hamstrings",
  "glutes",
  "calves",
  "adductors",
  "abductors",
  "core",
  "lower_back",
  "hip_flexors",
  "mobility",
];

export interface MuscleStat {
  muscle: Muscle;
  setsDone: number;
  target: number;
  /** 0..1 progress toward weekly target (capped at 1 for display). */
  ratio: number;
  /** sets still needed this week (>= 0). */
  deficit: number;
}

/** Count completed sets per muscle over the last `windowDays` (default 7). */
export function muscleStats(sessions: Session[], windowDays = 7): MuscleStat[] {
  const counts: Partial<Record<Muscle, number>> = {};
  for (const s of sessions) {
    if (daysAgo(s.date) >= windowDays) continue;
    for (const ex of s.exercises) {
      if (ex.skipped) continue;
      const done = ex.sets.filter((set) => set.done).length || ex.sets.length;
      for (const m of ex.muscles) {
        counts[m] = (counts[m] ?? 0) + done;
      }
    }
  }
  return MUSCLE_ORDER.map((muscle) => {
    const setsDone = counts[muscle] ?? 0;
    const target = WEEKLY_TARGET[muscle];
    return {
      muscle,
      setsDone,
      target,
      ratio: target ? Math.min(1, setsDone / target) : 1,
      deficit: Math.max(0, target - setsDone),
    };
  });
}

/** Muscles most behind their weekly target, biggest deficit first. */
export function laggingMuscles(sessions: Session[], windowDays = 7): MuscleStat[] {
  return muscleStats(sessions, windowDays)
    .filter((m) => m.deficit > 0)
    .sort((a, b) => b.deficit - a.deficit);
}
