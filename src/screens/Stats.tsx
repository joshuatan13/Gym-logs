import { Card, Empty, MiniLine, Meter, SectionTitle, Stat } from "../components/ui";
import { useStore } from "../state/store";
import { muscleStats, MUSCLE_LABELS } from "../lib/muscles";
import { backPainSeries, recentPRs, sessionsThisWeek, streak, volume } from "../lib/stats";
import { relativeDay } from "../lib/date";

export function Stats() {
  const { data } = useStore();
  const sessions = data.sessions;
  const stats = muscleStats(sessions).filter((m) => m.target > 0);
  const pain = backPainSeries(sessions);
  const prs = recentPRs(sessions);

  return (
    <div className="space-y-5 fade-in">
      <header className="pt-1">
        <h1 className="font-display text-2xl font-bold">Stats</h1>
      </header>

      <div className="flex gap-3">
        <Stat value={`${streak(sessions)}🔥`} label="Streak" accent />
        <Stat value={sessionsThisWeek(sessions)} label="Sessions · 7d" />
        <Stat value={compact(volume(sessions))} label="Volume · 7d" />
      </div>

      {/* Back pain trend */}
      <div>
        <SectionTitle>Back pain trend</SectionTitle>
        {pain.length >= 2 ? (
          <Card>
            <MiniLine
              max={10}
              series={[
                { label: "before", points: pain.map((p) => p.before), color: "#ff7a4d" },
                { label: "after", points: pain.map((p) => p.after), color: "#cdff4a" },
              ]}
            />
            <div className="mt-2 flex items-center gap-4 text-xs text-fog-faint">
              <span className="flex items-center gap-1">
                <span className="inline-block h-2 w-2 rounded-full bg-ember" /> before
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block h-2 w-2 rounded-full bg-lime" /> after
              </span>
              <span className="ml-auto">{pain.length} sessions</span>
            </div>
          </Card>
        ) : (
          <Empty title="Log back pain to see the trend" hint="The before/after sliders are on every session." />
        )}
      </div>

      {/* Muscle balance */}
      <div>
        <SectionTitle right={<span className="text-xs text-fog-faint">sets · last 7d</span>}>
          Muscle balance
        </SectionTitle>
        <Card className="space-y-2.5">
          {stats.map((m) => (
            <div key={m.muscle}>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-fog-dim">{MUSCLE_LABELS[m.muscle]}</span>
                <span className={m.deficit > 0 ? "text-ember" : "text-fog-faint"}>
                  {m.setsDone}/{m.target}
                </span>
              </div>
              <Meter ratio={m.ratio} tone={m.deficit > 0 ? "ember" : "lime"} />
            </div>
          ))}
        </Card>
      </div>

      {/* PRs */}
      <div>
        <SectionTitle>Personal bests</SectionTitle>
        {prs.length ? (
          <div className="space-y-2">
            {prs.map((p) => (
              <Card key={p.exerciseId} className="!p-3 flex items-center justify-between">
                <div className="min-w-0">
                  <div className="font-medium text-sm text-fog truncate">{p.name}</div>
                  <div className="text-xs text-fog-faint">{relativeDay(p.date)}</div>
                </div>
                <div className="font-display font-bold text-lime shrink-0">
                  {p.weight}
                  {p.reps ? <span className="text-xs text-fog-faint"> × {p.reps}</span> : null}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Empty title="No PRs yet" hint="Log weights and they'll show up here." />
        )}
      </div>
    </div>
  );
}

function compact(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}
