import { useMemo, useState } from "react";
import { Card, SectionTitle } from "../components/ui";
import { useStore } from "../state/store";
import { buildQuickPlan } from "../lib/suggest";
import { laggingMuscles, MUSCLE_LABELS } from "../lib/muscles";
import type { Exercise, Session } from "../types";
import { draftFromExercises } from "../lib/draft";

const PRESETS = [15, 25, 40];

export function Quick({ onStart }: { onStart: (s: Session) => void }) {
  const { data } = useStore();
  const [minutes, setMinutes] = useState(25);
  const [backCare, setBackCare] = useState(true);
  const [removed, setRemoved] = useState<string[]>([]);
  const [seed, setSeed] = useState(0); // bump to regenerate

  const plan = useMemo(
    () =>
      buildQuickPlan(data.sessions, minutes, {
        includeBackCare: backCare,
        avoidIds: removed,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data.sessions, minutes, backCare, removed, seed],
  );

  const lagging = laggingMuscles(data.sessions).slice(0, 4);

  const drop = (ex: Exercise) => setRemoved((r) => [...r, ex.id]);

  return (
    <div className="space-y-5 fade-in">
      <header className="pt-1">
        <h1 className="font-display text-2xl font-bold">Short on time</h1>
        <p className="text-sm text-fog-faint">
          Tell me how long you've got — I'll target what you've been skipping.
        </p>
      </header>

      {/* Time budget */}
      <Card>
        <SectionTitle>How long do you have?</SectionTitle>
        <div className="flex gap-2">
          {PRESETS.map((m) => (
            <button
              key={m}
              onClick={() => setMinutes(m)}
              className={`flex-1 rounded-xl border py-3 font-display text-lg font-bold transition ${
                minutes === m
                  ? "border-lime bg-lime/10 text-lime"
                  : "border-line bg-ink-600 text-fog-dim"
              }`}
            >
              {m}
              <span className="ml-0.5 text-xs font-medium">min</span>
            </button>
          ))}
        </div>
        <input
          type="range"
          min={10}
          max={60}
          step={5}
          value={minutes}
          onChange={(e) => setMinutes(Number(e.target.value))}
          className="mt-4 w-full accent-lime"
        />
        <label className="mt-3 flex items-center gap-2 text-sm text-fog-dim">
          <input
            type="checkbox"
            checked={backCare}
            onChange={(e) => setBackCare(e.target.checked)}
            className="accent-lime h-4 w-4"
          />
          Always include back / hip care
        </label>
      </Card>

      {/* What's lagging */}
      {lagging.length > 0 && (
        <div>
          <SectionTitle>Behind this week</SectionTitle>
          <div className="flex flex-wrap gap-2">
            {lagging.map((m) => (
              <span key={m.muscle} className="chip !text-ember">
                {MUSCLE_LABELS[m.muscle]} {m.setsDone}/{m.target}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Plan */}
      <div>
        <SectionTitle
          right={
            <button
              className="btn-quiet !px-1 !py-0 text-xs"
              onClick={() => {
                setRemoved([]);
                setSeed((s) => s + 1);
              }}
            >
              Reset
            </button>
          }
        >
          Your plan · {plan.totalMin} / {minutes} min
        </SectionTitle>
        <p className="mb-2 text-xs text-fog-faint">{plan.reason}</p>
        <div className="space-y-2">
          {plan.exercises.map((ex) => (
            <Card key={ex.id} className="!p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm text-fog truncate">{ex.name}</span>
                  {ex.backCare && <span className="chip !text-cool !py-0">back care</span>}
                </div>
                <div className="text-xs text-fog-faint">
                  {ex.defaultSets} × {ex.defaultReps} · {ex.muscles.map((m) => MUSCLE_LABELS[m]).join(", ") || "Cardio"} · ~{ex.minutes}m
                </div>
              </div>
              <button className="btn-quiet !px-2 !py-1 text-xs shrink-0" onClick={() => drop(ex)}>
                ✕
              </button>
            </Card>
          ))}
          {plan.exercises.length === 0 && (
            <Card className="text-sm text-fog-dim">
              Increase the time a little and I'll fill in some work.
            </Card>
          )}
        </div>
      </div>

      <button
        className="btn-primary w-full !py-3"
        disabled={plan.exercises.length === 0}
        onClick={() => onStart(draftFromExercises(plan.exercises, minutes))}
      >
        Start this session
      </button>
    </div>
  );
}
