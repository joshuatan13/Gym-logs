import type { Exercise, Muscle, Session } from "../types";
import { ALL_EXERCISES } from "../data/program";
import { laggingMuscles, muscleStats } from "./muscles";

export interface QuickPlan {
  budgetMin: number;
  totalMin: number;
  exercises: Exercise[];
  /** Muscles this plan targets that were lagging, for the explanation. */
  targeted: Muscle[];
  reason: string;
}

/**
 * Build a time-boxed session that prioritizes the muscle groups Joshua is most
 * behind on this week. Always reserves room for one piece of back/hip care
 * since that's the standing priority, then greedily fills the remaining budget
 * with exercises that cover the largest remaining deficits.
 */
export function buildQuickPlan(
  sessions: Session[],
  budgetMin: number,
  opts: { includeBackCare?: boolean; avoidIds?: string[] } = {},
): QuickPlan {
  const includeBackCare = opts.includeBackCare ?? true;
  const avoid = new Set(opts.avoidIds ?? []);
  const lagging = laggingMuscles(sessions);
  const deficit: Partial<Record<Muscle, number>> = {};
  for (const m of lagging) deficit[m.muscle] = m.deficit;

  // If nothing is lagging (fresh week / well-balanced), fall back to overall
  // lowest-volume groups so the plan still does something useful.
  if (lagging.length === 0) {
    for (const m of muscleStats(sessions)) deficit[m.muscle] = m.target - m.setsDone;
  }

  const chosen: Exercise[] = [];
  const targeted = new Set<Muscle>();
  let used = 0;

  const take = (ex: Exercise) => {
    chosen.push(ex);
    used += ex.minutes;
    for (const m of ex.muscles) targeted.add(m);
    // Decay the deficit we just addressed so we spread across groups.
    for (const m of ex.muscles) {
      if (deficit[m] != null) deficit[m] = (deficit[m] as number) - ex.defaultSets;
    }
    avoid.add(ex.id);
  };

  // 1) Reserve a back-care anchor.
  if (includeBackCare) {
    const backCare = ALL_EXERCISES.filter(
      (e) => e.backCare && !avoid.has(e.id) && e.minutes <= budgetMin,
    ).sort((a, b) => a.minutes - b.minutes);
    if (backCare.length) take(backCare[0]);
  }

  // 2) Greedy fill: each step pick the exercise with the best
  //    (deficit-covered per minute), skipping cardio/long mobility flows.
  const candidates = () =>
    ALL_EXERCISES.filter(
      (e) =>
        !avoid.has(e.id) &&
        e.kind !== "cardio" &&
        e.id !== "morning_cars" &&
        used + e.minutes <= budgetMin,
    );

  for (let guard = 0; guard < 30; guard++) {
    const pool = candidates();
    if (!pool.length) break;
    let best: Exercise | null = null;
    let bestScore = -Infinity;
    for (const e of pool) {
      const covered = e.muscles.reduce((sum, m) => sum + Math.max(0, deficit[m] ?? 0), 0);
      // small bonus for compound/main lifts so we don't fill with tiny warmups
      const kindBonus = e.kind === "main" ? 1.5 : e.kind === "corrective" ? 0.6 : 0.2;
      const score = (covered + kindBonus) / e.minutes;
      if (score > bestScore) {
        bestScore = score;
        best = e;
      }
    }
    if (!best || bestScore <= 0) break;
    take(best);
  }

  const targetedLagging = lagging.map((l) => l.muscle).filter((m) => targeted.has(m));
  const reason =
    targetedLagging.length > 0
      ? `Prioritizing what's behind this week — ${targetedLagging
          .slice(0, 3)
          .map((m) => m)
          .join(", ")}.`
      : "Balanced quick session across your lagging groups.";

  return {
    budgetMin,
    totalMin: used,
    exercises: chosen,
    targeted: targetedLagging,
    reason,
  };
}
