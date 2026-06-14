import { useState } from "react";
import { Card, SectionTitle } from "../components/ui";
import { useStore } from "../state/store";
import { exportData } from "../lib/storage";

export function Settings({ onClose }: { onClose: () => void }) {
  const { data, setSettings, reset } = useStore();
  const [showKey, setShowKey] = useState(false);

  function download() {
    const blob = new Blob([exportData(data)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `liftlog-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-ink-900">
      <div className="flex items-center justify-between border-b border-line px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <button className="btn-quiet !px-1" onClick={onClose}>
          ‹ Back
        </button>
        <div className="font-semibold text-sm">Settings</div>
        <span className="w-10" />
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 pb-10 space-y-5">
        <div>
          <SectionTitle>AI Coach</SectionTitle>
          <Card className="space-y-3">
            <p className="text-sm text-fog-dim">
              The coach uses Claude. Paste an Anthropic API key — it's stored only on this device
              (localStorage) and sent straight to Anthropic.
            </p>
            <div>
              <label className="label">Anthropic API key</label>
              <div className="mt-1 flex gap-2">
                <input
                  className="field font-mono text-xs"
                  type={showKey ? "text" : "password"}
                  placeholder="sk-ant-…"
                  value={data.settings.apiKey}
                  onChange={(e) => setSettings({ apiKey: e.target.value.trim() })}
                />
                <button className="btn-ghost !px-3" onClick={() => setShowKey((s) => !s)}>
                  {showKey ? "Hide" : "Show"}
                </button>
              </div>
              <a
                className="mt-1 inline-block text-xs text-cool underline"
                href="https://console.anthropic.com/settings/keys"
                target="_blank"
                rel="noreferrer"
              >
                Get a key →
              </a>
            </div>
            <div>
              <label className="label">Model</label>
              <select
                className="field mt-1"
                value={data.settings.model}
                onChange={(e) => setSettings({ model: e.target.value })}
              >
                <option value="claude-opus-4-8">Claude Opus 4.8 (best)</option>
                <option value="claude-sonnet-4-6">Claude Sonnet 4.6 (faster)</option>
                <option value="claude-haiku-4-5">Claude Haiku 4.5 (fastest)</option>
              </select>
            </div>
          </Card>
        </div>

        <div>
          <SectionTitle>Preferences</SectionTitle>
          <Card>
            <label className="label">Units</label>
            <div className="mt-2 flex rounded-xl border border-line bg-ink-700 p-1">
              {(["lb", "kg"] as const).map((u) => (
                <button
                  key={u}
                  onClick={() => setSettings({ units: u })}
                  className={`flex-1 rounded-lg py-2 text-sm font-semibold uppercase transition ${
                    data.settings.units === u ? "bg-lime text-ink-900" : "text-fog-dim"
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </Card>
        </div>

        <div>
          <SectionTitle>Your data</SectionTitle>
          <Card className="space-y-2">
            <p className="text-sm text-fog-dim">
              {data.sessions.length} sessions stored locally on this device.
            </p>
            <button className="btn-ghost w-full" onClick={download}>
              Export backup (JSON)
            </button>
            <button
              className="btn-quiet w-full text-ember"
              onClick={() => {
                if (confirm("Erase ALL sessions, coach history and settings? This can't be undone.")) {
                  reset();
                  onClose();
                }
              }}
            >
              Reset everything
            </button>
          </Card>
        </div>

        <p className="text-center text-xs text-fog-faint">
          Lift Log · built around your SF-with-Rhey program
        </p>
      </div>
    </div>
  );
}
