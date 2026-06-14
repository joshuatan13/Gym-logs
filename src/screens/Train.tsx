import { useState } from "react";
import { Card } from "../components/ui";
import { EXERCISES, WORKOUTS } from "../data/program";
import { MUSCLE_LABELS } from "../lib/muscles";
import type { Session, WorkoutType } from "../types";
import { Quick } from "./Quick";

const ORDER: WorkoutType[] = ["upper1", "lower1", "upper2", "lower2", "cardio", "mobility"];

export function Train({
  onStartWorkout,
  onStartQuick,
}: {
  onStartWorkout: (t: WorkoutType) => void;
  onStartQuick: (s: Session) => void;
}) {
  const [seg, setSeg] = useState<"program" | "quick">("program");
  const [open, setOpen] = useState<WorkoutType | null>(null);

  return (
    <div className="space-y-5 fade-in">
      <header className="pt-1">
        <h1 className="font-display text-2xl font-bold">Train</h1>
      </header>

      <div className="flex rounded-xl border border-line bg-ink-700 p-1">
        {(["program", "quick"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setSeg(s)}
            className={`flex-1 rounded-lg py-2 text-sm font-semibold capitalize transition ${
              seg === s ? "bg-lime text-ink-900" : "text-fog-dim"
            }`}
          >
            {s === "quick" ? "Short on time" : "Program"}
          </button>
        ))}
      </div>

      {seg === "quick" ? (
        <Quick onStart={onStartQuick} />
      ) : (
        <div className="space-y-3">
          {ORDER.map((t) => {
            const tpl = WORKOUTS[t];
            const isOpen = open === t;
            return (
              <Card key={t} className="!p-0 overflow-hidden">
                <div className="flex items-center justify-between p-4">
                  <button
                    className="min-w-0 text-left"
                    onClick={() => setOpen(isOpen ? null : t)}
                  >
                    <div className="font-semibold text-fog">{tpl.name}</div>
                    <div className="text-xs text-fog-faint truncate">
                      {tpl.blurb} · ~{tpl.fullMinutes}m
                    </div>
                  </button>
                  <button className="btn-primary !px-3 !py-1.5 shrink-0" onClick={() => onStartWorkout(t)}>
                    Start
                  </button>
                </div>
                {isOpen && (
                  <div className="border-t border-line bg-ink-800 px-4 py-3 space-y-3 fade-in">
                    {tpl.blocks.map((b) => (
                      <div key={b.title}>
                        <div className="label mb-1">{b.title}</div>
                        <ul className="space-y-1">
                          {b.exerciseIds.map((id) => {
                            const ex = EXERCISES[id];
                            if (!ex) return null;
                            return (
                              <li key={id} className="flex items-baseline justify-between gap-2 text-sm">
                                <span className="text-fog truncate">
                                  {ex.name}
                                  {ex.backCare && <span className="ml-1 text-cool text-xs">•</span>}
                                </span>
                                <span className="text-xs text-fog-faint shrink-0">
                                  {ex.defaultSets}×{ex.defaultReps}
                                  {ex.load ? ` · ${ex.load}` : ""}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                    <div className="text-[11px] text-fog-faint">
                      <span className="text-cool">•</span> = back / hip care ·{" "}
                      {primaryMuscles(t).map((m) => MUSCLE_LABELS[m]).join(", ")}
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function primaryMuscles(t: WorkoutType) {
  const counts: Record<string, number> = {};
  for (const b of WORKOUTS[t].blocks) {
    for (const id of b.exerciseIds) {
      for (const m of EXERCISES[id]?.muscles ?? []) counts[m] = (counts[m] ?? 0) + 1;
    }
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([m]) => m as keyof typeof MUSCLE_LABELS);
}
