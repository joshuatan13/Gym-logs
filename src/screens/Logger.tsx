import { useMemo, useState } from "react";
import type { LoggedExercise, Session } from "../types";
import { ALL_EXERCISES } from "../data/program";
import { loggedFromId } from "../lib/draft";
import { MUSCLE_LABELS } from "../lib/muscles";

export function Logger({
  draft,
  onSave,
  onCancel,
}: {
  draft: Session;
  onSave: (s: Session) => void;
  onCancel: () => void;
}) {
  const [session, setSession] = useState<Session>(draft);
  const [picker, setPicker] = useState(false);

  const update = (patch: Partial<Session>) => setSession((s) => ({ ...s, ...patch }));

  const updateExercise = (idx: number, patch: Partial<LoggedExercise>) =>
    setSession((s) => ({
      ...s,
      exercises: s.exercises.map((e, i) => (i === idx ? { ...e, ...patch } : e)),
    }));

  const updateSet = (exIdx: number, setIdx: number, patch: Partial<LoggedExercise["sets"][number]>) =>
    setSession((s) => ({
      ...s,
      exercises: s.exercises.map((e, i) =>
        i === exIdx
          ? { ...e, sets: e.sets.map((st, j) => (j === setIdx ? { ...st, ...patch } : st)) }
          : e,
      ),
    }));

  const addSet = (exIdx: number) =>
    setSession((s) => ({
      ...s,
      exercises: s.exercises.map((e, i) => {
        if (i !== exIdx) return e;
        const last = e.sets[e.sets.length - 1];
        return { ...e, sets: [...e.sets, { weight: last?.weight ?? "", reps: last?.reps ?? "", done: false }] };
      }),
    }));

  const removeSet = (exIdx: number, setIdx: number) =>
    setSession((s) => ({
      ...s,
      exercises: s.exercises.map((e, i) =>
        i === exIdx ? { ...e, sets: e.sets.filter((_, j) => j !== setIdx) } : e,
      ),
    }));

  const addExercise = (id: string) => {
    const le = loggedFromId(id);
    if (le) setSession((s) => ({ ...s, exercises: [...s.exercises, le] }));
    setPicker(false);
  };

  const removeExercise = (idx: number) =>
    setSession((s) => ({ ...s, exercises: s.exercises.filter((_, i) => i !== idx) }));

  const completedSets = session.exercises.reduce(
    (n, e) => n + (e.skipped ? 0 : e.sets.filter((st) => st.done).length),
    0,
  );

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-ink-900">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-line px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <button className="btn-quiet !px-1" onClick={onCancel}>
          Cancel
        </button>
        <div className="text-center min-w-0">
          <div className="font-semibold text-sm truncate">{session.label}</div>
          <div className="text-xs text-fog-faint">{completedSets} sets done</div>
        </div>
        <button className="btn-primary !px-3 !py-1.5" onClick={() => onSave(session)}>
          Finish
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 pb-28 space-y-4">
        {/* Pre-session back pain */}
        <div className="card p-4">
          <div className="label mb-2">Back pain check-in</div>
          <PainRow
            label="Before"
            value={session.backPainBefore}
            onChange={(v) => update({ backPainBefore: v })}
          />
          <div className="h-3" />
          <PainRow
            label="After"
            value={session.backPainAfter}
            onChange={(v) => update({ backPainAfter: v })}
          />
        </div>

        {/* Exercises */}
        {session.exercises.map((ex, exIdx) => (
          <div key={`${ex.exerciseId}-${exIdx}`} className={`card p-4 ${ex.skipped ? "opacity-50" : ""}`}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="font-semibold text-fog leading-snug">{ex.name}</div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {ex.muscles.slice(0, 3).map((m) => (
                    <span key={m} className="chip !py-0.5">
                      {MUSCLE_LABELS[m]}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex gap-1 shrink-0">
                <button
                  className="btn-quiet !px-2 !py-1 text-xs"
                  onClick={() => updateExercise(exIdx, { skipped: !ex.skipped })}
                >
                  {ex.skipped ? "Undo" : "Skip"}
                </button>
                <button className="btn-quiet !px-2 !py-1 text-xs" onClick={() => removeExercise(exIdx)}>
                  ✕
                </button>
              </div>
            </div>

            {!ex.skipped && (
              <div className="mt-3 space-y-1.5">
                <div className="grid grid-cols-[1.5rem_1fr_1fr_2.25rem] gap-2 px-1 text-[10px] uppercase tracking-wide text-fog-faint">
                  <span>Set</span>
                  <span>Weight</span>
                  <span>Reps</span>
                  <span></span>
                </div>
                {ex.sets.map((st, setIdx) => (
                  <div key={setIdx} className="grid grid-cols-[1.5rem_1fr_1fr_2.25rem] gap-2 items-center">
                    <span className="text-center text-sm text-fog-faint">{setIdx + 1}</span>
                    <input
                      className="field !py-2 text-sm"
                      value={st.weight}
                      placeholder="—"
                      onChange={(e) => updateSet(exIdx, setIdx, { weight: e.target.value })}
                    />
                    <input
                      className="field !py-2 text-sm"
                      value={st.reps}
                      placeholder="—"
                      onChange={(e) => updateSet(exIdx, setIdx, { reps: e.target.value })}
                    />
                    <button
                      onClick={() => updateSet(exIdx, setIdx, { done: !st.done })}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        removeSet(exIdx, setIdx);
                      }}
                      className={`h-9 rounded-lg border transition active:scale-95 ${
                        st.done
                          ? "bg-lime border-lime text-ink-900"
                          : "border-line bg-ink-600 text-fog-faint"
                      }`}
                      aria-label="Toggle set done"
                    >
                      ✓
                    </button>
                  </div>
                ))}
                <button className="btn-quiet w-full !py-1.5 text-xs" onClick={() => addSet(exIdx)}>
                  + Add set
                </button>
              </div>
            )}
          </div>
        ))}

        <button className="btn-ghost w-full" onClick={() => setPicker(true)}>
          + Add exercise
        </button>

        {/* Notes */}
        <div className="card p-4">
          <div className="label mb-2">Session notes</div>
          <textarea
            className="field min-h-[72px] resize-none"
            placeholder="How did it feel? Anything to remember for next time…"
            value={session.notes ?? ""}
            onChange={(e) => update({ notes: e.target.value })}
          />
        </div>
      </div>

      {picker && <ExercisePicker onPick={addExercise} onClose={() => setPicker(false)} />}
    </div>
  );
}

function PainRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value?: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-fog-dim">{label}</span>
        <span className="font-semibold text-lime">{value == null ? "—" : `${value}/10`}</span>
      </div>
      <input
        type="range"
        min={0}
        max={10}
        step={1}
        value={value ?? 0}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 w-full accent-lime"
      />
    </div>
  );
}

function ExercisePicker({
  onPick,
  onClose,
}: {
  onPick: (id: string) => void;
  onClose: () => void;
}) {
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return ALL_EXERCISES.filter(
      (e) =>
        !term ||
        e.name.toLowerCase().includes(term) ||
        e.muscles.some((m) => MUSCLE_LABELS[m].toLowerCase().includes(term)),
    );
  }, [q]);

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-ink-900/95 backdrop-blur">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <input
          autoFocus
          className="field"
          placeholder="Search exercises or muscle…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button className="btn-quiet" onClick={onClose}>
          Close
        </button>
      </div>
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-3 space-y-2">
        {list.map((e) => (
          <button
            key={e.id}
            className="card w-full p-3 text-left active:scale-[0.99] transition"
            onClick={() => onPick(e.id)}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-sm text-fog">{e.name}</span>
              {e.backCare && <span className="chip !text-cool">back care</span>}
            </div>
            <div className="mt-1 text-xs text-fog-faint">
              {e.muscles.map((m) => MUSCLE_LABELS[m]).join(" · ") || "Cardio"} · ~{e.minutes}m
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
