import type { Session, WorkoutType } from "../types";
import { ROTATION, WORKOUTS } from "../data/program";
import { daysAgo, todayISO, toISO } from "./date";

/** Parse a leading number out of a free-form weight string ("120 plate" -> 120). */
export function parseWeight(s: string): number | null {
  const m = s.match(/-?\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : null;
}

export function lastSession(sessions: Session[]): Session | null {
  if (!sessions.length) return null;
  return [...sessions].sort((a, b) => b.createdAt - a.createdAt)[0];
}

/** Suggest the next lift in rotation based on the last *named* workout done. */
export function nextWorkout(sessions: Session[]): WorkoutType {
  const lastNamed = [...sessions]
    .sort((a, b) => b.createdAt - a.createdAt)
    .find((s) => s.workoutType !== "quick");
  if (!lastNamed || lastNamed.workoutType === "mobility") return ROTATION[0];
  const idx = ROTATION.indexOf(lastNamed.workoutType as WorkoutType);
  if (idx === -1) return ROTATION[0];
  return ROTATION[(idx + 1) % ROTATION.length];
}

/**
 * Streak = consecutive days (ending today or yesterday) on which a session was
 * logged. Yesterday counts so a rest "today" doesn't instantly zero it out.
 */
export function streak(sessions: Session[]): number {
  if (!sessions.length) return 0;
  const dates = new Set(sessions.map((s) => s.date));
  let count = 0;
  const cursor = new Date();
  // allow the streak to "hold" if today isn't logged yet but yesterday was
  if (!dates.has(todayISO())) cursor.setDate(cursor.getDate() - 1);
  for (;;) {
    if (dates.has(toISO(cursor))) {
      count++;
      cursor.setDate(cursor.getDate() - 1);
    } else break;
  }
  return count;
}

export function sessionsThisWeek(sessions: Session[]): number {
  return sessions.filter((s) => daysAgo(s.date) < 7).length;
}

/** Total volume (sum of weight*reps over completed sets) for a window. */
export function volume(sessions: Session[], windowDays = 7): number {
  let total = 0;
  for (const s of sessions) {
    if (daysAgo(s.date) >= windowDays) continue;
    for (const ex of s.exercises) {
      for (const set of ex.sets) {
        if (!set.done) continue;
        const w = parseWeight(set.weight);
        const r = parseWeight(set.reps);
        if (w != null && r != null) total += w * r;
      }
    }
  }
  return Math.round(total);
}

export interface PR {
  exerciseId: string;
  name: string;
  weight: number;
  reps: number;
  date: string;
}

/**
 * Detect PRs: for each exercise, the session that achieved the highest single
 * set weight. Returns the most recent PRs first.
 */
export function recentPRs(sessions: Session[], limit = 5): PR[] {
  const best: Record<string, PR> = {};
  for (const s of [...sessions].sort((a, b) => a.createdAt - b.createdAt)) {
    for (const ex of s.exercises) {
      for (const set of ex.sets) {
        if (!set.done) continue;
        const w = parseWeight(set.weight);
        const r = parseWeight(set.reps);
        if (w == null) continue;
        const cur = best[ex.exerciseId];
        if (!cur || w > cur.weight) {
          best[ex.exerciseId] = {
            exerciseId: ex.exerciseId,
            name: ex.name,
            weight: w,
            reps: r ?? 0,
            date: s.date,
          };
        }
      }
    }
  }
  return Object.values(best)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, limit);
}

export interface BackPainPoint {
  date: string;
  before?: number;
  after?: number;
}

export function backPainSeries(sessions: Session[], limit = 14): BackPainPoint[] {
  return [...sessions]
    .filter((s) => s.backPainBefore != null || s.backPainAfter != null)
    .sort((a, b) => a.createdAt - b.createdAt)
    .slice(-limit)
    .map((s) => ({ date: s.date, before: s.backPainBefore, after: s.backPainAfter }));
}

export function workoutName(type: WorkoutType | "quick"): string {
  return type === "quick" ? "Quick session" : WORKOUTS[type].name;
}
