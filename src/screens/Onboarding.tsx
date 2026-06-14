import { useStore } from "../state/store";

export function Onboarding() {
  const { setOnboarded } = useStore();

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-between bg-ink-900 px-6 py-10 pt-[max(2.5rem,env(safe-area-inset-top))]">
      <div className="space-y-6 fade-in">
        <div>
          <div className="font-display text-4xl font-bold text-lime">Lift Log</div>
          <p className="mt-2 text-fog-dim">
            Your program, your way — built from your SF-with-Rhey split.
          </p>
        </div>

        <ul className="space-y-4">
          <Feature
            title="Never lose your place"
            body="See what you did last and what's next in your rotation the moment you open the app."
          />
          <Feature
            title="Short on time? Train smart."
            body="Tell it how many minutes you've got — it targets the muscle groups you've been neglecting."
          />
          <Feature
            title="A back-aware coach"
            body="Log back pain each session and ask Claude for safe progressions tuned to your chronic low back."
          />
          <Feature
            title="Stay pushed"
            body="Streaks, weekly volume and auto-detected PRs keep the momentum going."
          />
        </ul>
      </div>

      <div className="space-y-3">
        <button className="btn-primary w-full !py-3.5 text-base" onClick={() => setOnboarded(true)}>
          Let's go
        </button>
        <p className="text-center text-xs text-fog-faint">
          Everything is stored privately on your device.
        </p>
      </div>
    </div>
  );
}

function Feature({ title, body }: { title: string; body: string }) {
  return (
    <li className="flex gap-3">
      <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-lime" />
      <div>
        <div className="font-semibold text-fog">{title}</div>
        <div className="text-sm text-fog-faint">{body}</div>
      </div>
    </li>
  );
}
