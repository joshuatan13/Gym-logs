import { useState } from "react";
import { StoreProvider, useStore } from "./state/store";
import { Nav } from "./components/Nav";
import type { Tab } from "./components/Nav";
import { Home } from "./screens/Home";
import { Train } from "./screens/Train";
import { Coach } from "./screens/Coach";
import { Stats } from "./screens/Stats";
import { Logger } from "./screens/Logger";
import { History } from "./screens/History";
import { Settings } from "./screens/Settings";
import { Onboarding } from "./screens/Onboarding";
import { draftFromWorkout } from "./lib/draft";
import type { Session, WorkoutType } from "./types";

function Shell() {
  const { data, addSession } = useStore();
  const [tab, setTab] = useState<Tab>("home");
  const [draft, setDraft] = useState<Session | null>(null);
  const [overlay, setOverlay] = useState<"history" | "settings" | null>(null);

  if (!data.onboarded) return <Onboarding />;

  const startWorkout = (t: WorkoutType) => setDraft(draftFromWorkout(t));
  const startSession = (s: Session) => setDraft(s);

  const finish = (s: Session) => {
    // Only save if at least one set was touched, otherwise treat as cancel.
    const touched = s.exercises.some((e) => !e.skipped && e.sets.some((st) => st.done || st.weight || st.reps !== ""));
    if (touched || s.backPainBefore != null || s.notes) addSession(s);
    setDraft(null);
    setTab("home");
  };

  return (
    <div className="min-h-screen">
      <main className="mx-auto max-w-md px-4 pb-24 pt-[max(0.5rem,env(safe-area-inset-top))]">
        {tab === "home" && (
          <Home
            onStartWorkout={startWorkout}
            onQuick={() => setTab("train")}
            onOpenSettings={() => setOverlay("settings")}
            onViewHistory={() => setOverlay("history")}
          />
        )}
        {tab === "train" && <Train onStartWorkout={startWorkout} onStartQuick={startSession} />}
        {tab === "coach" && <Coach onOpenSettings={() => setOverlay("settings")} />}
        {tab === "stats" && <Stats />}
      </main>

      <Nav tab={tab} onChange={setTab} />

      {draft && <Logger draft={draft} onSave={finish} onCancel={() => setDraft(null)} />}
      {overlay === "history" && <History onClose={() => setOverlay(null)} />}
      {overlay === "settings" && <Settings onClose={() => setOverlay(null)} />}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
