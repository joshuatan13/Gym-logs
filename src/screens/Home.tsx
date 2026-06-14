import { Card, Empty, SectionTitle, Stat } from "../components/ui";
import { useStore } from "../state/store";
import { WORKOUTS, WEEK } from "../data/program";
import {
  lastSession,
  nextWorkout,
  sessionsThisWeek,
  streak,
  volume,
} from "../lib/stats";
import { relativeDay } from "../lib/date";
import { todayWeekIndex } from "../lib/date";
import type { WorkoutType } from "../types";

export function Home({
  onStartWorkout,
  onQuick,
  onOpenSettings,
  onViewHistory,
}: {
  onStartWorkout: (t: WorkoutType) => void;
  onQuick: () => void;
  onOpenSettings: () => void;
  onViewHistory: () => void;
}) {
  const { data } = useStore();
  const sessions = data.sessions;
  const last = lastSession(sessions);
  const next = nextWorkout(sessions);
  const nextTpl = WORKOUTS[next];
  const todayIdx = todayWeekIndex();
  const todayPlanned = WEEK[todayIdx];

  return (
    <div className="space-y-5 fade-in">
      <header className="flex items-center justify-between pt-1">
        <div>
          <div className="text-fog-faint text-sm">{greeting()}, Joshua</div>
          <h1 className="font-display text-2xl font-bold">Lift Log</h1>
        </div>
        <button className="btn-ghost !px-3 !py-2" onClick={onOpenSettings} aria-label="Settings">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06A1.65 1.65 0 004.6 15a1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06A1.65 1.65 0 009 4.6a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z" />
          </svg>
        </button>
      </header>

      {/* Last + next — directly answers "what did I do last / what's next" */}
      <Card>
        <SectionTitle>Where you're at</SectionTitle>
        {last ? (
          <div className="text-sm text-fog">
            Last: <span className="font-semibold">{last.label}</span>{" "}
            <span className="text-fog-faint">· {relativeDay(last.date).toLowerCase()}</span>
          </div>
        ) : (
          <div className="text-sm text-fog-dim">No sessions yet — let's start one.</div>
        )}
        <div className="mt-3 rounded-xl bg-ink-800 border border-line p-3">
          <div className="label mb-1">Suggested next</div>
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="font-display text-lg font-bold text-lime truncate">{nextTpl.name}</div>
              <div className="text-xs text-fog-faint truncate">{nextTpl.blurb}</div>
            </div>
            <button className="btn-primary shrink-0" onClick={() => onStartWorkout(next)}>
              Start
            </button>
          </div>
        </div>
        {todayPlanned && todayPlanned.type !== next && (
          <div className="mt-2 text-xs text-fog-faint">
            Today on your weekly plan: {WORKOUTS[todayPlanned.type].name}
          </div>
        )}
      </Card>

      {/* Motivation stats */}
      <div className="flex gap-3">
        <Stat value={`${streak(sessions)}🔥`} label="Day streak" accent />
        <Stat value={sessionsThisWeek(sessions)} label="This week" />
        <Stat value={compact(volume(sessions))} label="Vol · 7d" />
      </div>

      {/* Quick action */}
      <Card onClick={onQuick} className="border-lime/30">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-semibold text-fog">Short on time?</div>
            <div className="text-sm text-fog-faint">
              Build a session that targets what you've been missing.
            </div>
          </div>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#cdff4a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 2L3 14h7l-1 8 10-12h-7z" />
          </svg>
        </div>
      </Card>

      {/* Full split */}
      <div>
        <SectionTitle right={<button className="btn-quiet !px-1 !py-0 text-xs" onClick={onViewHistory}>History</button>}>
          Your program
        </SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          {(["upper1", "lower1", "upper2", "lower2"] as WorkoutType[]).map((t) => (
            <Card key={t} onClick={() => onStartWorkout(t)} className="!p-3.5">
              <div className="font-semibold text-sm text-fog">{WORKOUTS[t].name}</div>
              <div className="mt-1 text-xs text-fog-faint">~{WORKOUTS[t].fullMinutes} min</div>
            </Card>
          ))}
          <Card onClick={() => onStartWorkout("cardio")} className="!p-3.5">
            <div className="font-semibold text-sm text-fog">Zone 2 Cardio</div>
            <div className="mt-1 text-xs text-fog-faint">~40 min</div>
          </Card>
          <Card onClick={() => onStartWorkout("mobility")} className="!p-3.5">
            <div className="font-semibold text-sm text-fog">Mobility & CARs</div>
            <div className="mt-1 text-xs text-fog-faint">~30 min</div>
          </Card>
        </div>
      </div>

      {/* Recent */}
      <div>
        <SectionTitle>Recent</SectionTitle>
        {sessions.length === 0 ? (
          <Empty title="Nothing logged yet" hint="Start a workout above to begin tracking." />
        ) : (
          <div className="space-y-2">
            {[...sessions]
              .sort((a, b) => b.createdAt - a.createdAt)
              .slice(0, 4)
              .map((s) => (
                <Card key={s.id} className="!p-3 flex items-center justify-between" onClick={onViewHistory}>
                  <div className="min-w-0">
                    <div className="font-medium text-sm text-fog truncate">{s.label}</div>
                    <div className="text-xs text-fog-faint">
                      {relativeDay(s.date)} · {s.exercises.filter((e) => !e.skipped).length} exercises
                    </div>
                  </div>
                  {s.backPainAfter != null && (
                    <span className="chip">back {s.backPainAfter}/10</span>
                  )}
                </Card>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function compact(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}
