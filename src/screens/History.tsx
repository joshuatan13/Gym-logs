import { useState } from "react";
import { Card, Empty } from "../components/ui";
import { useStore } from "../state/store";
import { relativeDay } from "../lib/date";
import { MUSCLE_LABELS } from "../lib/muscles";

export function History({ onClose }: { onClose: () => void }) {
  const { data, deleteSession } = useStore();
  const [expanded, setExpanded] = useState<string | null>(null);
  const sessions = [...data.sessions].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-ink-900">
      <div className="flex items-center justify-between border-b border-line px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <button className="btn-quiet !px-1" onClick={onClose}>
          ‹ Back
        </button>
        <div className="font-semibold text-sm">History</div>
        <span className="w-10" />
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 pb-10 space-y-2">
        {sessions.length === 0 && <Empty title="No sessions yet" />}
        {sessions.map((s) => {
          const isOpen = expanded === s.id;
          return (
            <Card key={s.id} className="!p-0 overflow-hidden">
              <button className="w-full p-4 text-left" onClick={() => setExpanded(isOpen ? null : s.id)}>
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-fog truncate">{s.label}</div>
                    <div className="text-xs text-fog-faint">
                      {s.date} · {relativeDay(s.date)} · {s.exercises.filter((e) => !e.skipped).length} exercises
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {s.backPainAfter != null && <span className="chip">back {s.backPainAfter}</span>}
                    <span className="text-fog-faint">{isOpen ? "▲" : "▼"}</span>
                  </div>
                </div>
              </button>
              {isOpen && (
                <div className="border-t border-line bg-ink-800 px-4 py-3 space-y-2 fade-in">
                  {(s.backPainBefore != null || s.backPainAfter != null) && (
                    <div className="text-xs text-fog-dim">
                      Back pain {s.backPainBefore ?? "—"} → {s.backPainAfter ?? "—"}
                    </div>
                  )}
                  {s.exercises.map((e, i) => (
                    <div key={i} className={e.skipped ? "opacity-40" : ""}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-fog">{e.name}</span>
                        <span className="text-xs text-fog-faint">
                          {e.muscles.slice(0, 2).map((m) => MUSCLE_LABELS[m]).join(", ")}
                        </span>
                      </div>
                      {!e.skipped && (
                        <div className="mt-0.5 flex flex-wrap gap-1.5">
                          {e.sets.map((st, j) => (
                            <span
                              key={j}
                              className={`text-[11px] rounded px-1.5 py-0.5 ${
                                st.done ? "bg-ink-600 text-fog" : "bg-ink-800 text-fog-faint line-through"
                              }`}
                            >
                              {st.weight || "—"} × {st.reps || "—"}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                  {s.notes && <div className="text-xs text-fog-dim italic">"{s.notes}"</div>}
                  <button
                    className="btn-quiet !px-1 !py-1 text-xs text-ember"
                    onClick={() => {
                      if (confirm("Delete this session?")) deleteSession(s.id);
                    }}
                  >
                    Delete session
                  </button>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
