import { useEffect, useRef, useState } from "react";
import { useStore } from "../state/store";
import { hasApiKey, ruleBasedReply, streamCoachReply } from "../lib/coach";
import type { CoachMessage } from "../types";

const SUGGESTED = [
  "My lower back felt tight today — what should I adjust?",
  "I've got 20 minutes. What should I prioritize?",
  "How do I progress my deadlift safely with my back?",
  "Am I on track this week?",
];

export function Coach({ onOpenSettings }: { onOpenSettings: () => void }) {
  const { data, setCoach } = useStore();
  const [draft, setDraft] = useState("");
  const [streaming, setStreaming] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const keyed = hasApiKey(data.settings);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [data.coach, streaming]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    setError(null);
    setDraft("");
    const userMsg: CoachMessage = { role: "user", content, ts: Date.now() };
    const history = [...data.coach, userMsg];
    setCoach(history);

    if (!keyed) {
      const reply = ruleBasedReply(data.sessions);
      setCoach([...history, { role: "assistant", content: reply, ts: Date.now() }]);
      return;
    }

    setBusy(true);
    setStreaming("");
    try {
      const full = await streamCoachReply(data.settings, data.sessions, history, (chunk) =>
        setStreaming((s) => (s ?? "") + chunk),
      );
      setCoach([...history, { role: "assistant", content: full, ts: Date.now() }]);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Something went wrong.";
      setError(msg);
      // keep the user message; let them retry
    } finally {
      setStreaming(null);
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-9.5rem)] fade-in">
      <header className="flex items-center justify-between pt-1 pb-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Coach</h1>
          <p className="text-xs text-fog-faint">
            {keyed ? "Knows your program, logs & back-pain trend." : "Offline mode — add an API key for full coaching."}
          </p>
        </div>
        {data.coach.length > 0 && (
          <button className="btn-quiet !px-2 text-xs" onClick={() => setCoach([])}>
            Clear
          </button>
        )}
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto no-scrollbar space-y-3 pb-2">
        {data.coach.length === 0 && !streaming && (
          <div className="space-y-3">
            <div className="card p-4 text-sm text-fog-dim">
              I'm your back-aware strength coach. Ask me about today's session, your back,
              progression, or what to do with limited time.
            </div>
            <div className="grid gap-2">
              {SUGGESTED.map((s) => (
                <button
                  key={s}
                  className="card p-3 text-left text-sm text-fog active:scale-[0.99] transition"
                  onClick={() => send(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {data.coach.map((m, i) => (
          <Bubble key={i} role={m.role} text={m.content} />
        ))}
        {streaming != null && <Bubble role="assistant" text={streaming || "…"} />}
        {error && (
          <div className="card border-ember/40 p-3 text-sm text-ember">
            {error}
            {error.toLowerCase().includes("api") || error.toLowerCase().includes("auth") ? (
              <button className="mt-1 block underline" onClick={onOpenSettings}>
                Check your API key
              </button>
            ) : null}
          </div>
        )}
      </div>

      <div className="flex items-end gap-2 border-t border-line pt-3">
        <textarea
          className="field resize-none max-h-28"
          rows={1}
          placeholder="Ask your coach…"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(draft);
            }
          }}
        />
        <button className="btn-primary !px-4 !py-2.5" disabled={busy || !draft.trim()} onClick={() => send(draft)}>
          {busy ? "…" : "Send"}
        </button>
      </div>
    </div>
  );
}

function Bubble({ role, text }: { role: "user" | "assistant"; text: string }) {
  const isUser = role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] whitespace-pre-wrap rounded-xl2 px-3.5 py-2.5 text-sm leading-relaxed ${
          isUser ? "bg-lime text-ink-900 font-medium" : "card text-fog"
        }`}
      >
        {text}
      </div>
    </div>
  );
}
