import Anthropic from "@anthropic-ai/sdk";
import type { CoachMessage, Session, Settings } from "../types";
import { WORKOUTS } from "../data/program";
import { muscleStats } from "./muscles";
import { backPainSeries, lastSession, nextWorkout, streak, workoutName } from "./stats";
import { daysAgo, relativeDay } from "./date";

const SYSTEM = `You are Joshua's personal strength & mobility coach inside his gym-logging app.

About Joshua's training:
- He follows a 6-day split built with his coach Rhey: Upper Body #1 (Mon), Lower Body #1 (Tue), mobility/CARs (Wed), Upper Body #2 (Thu), Lower Body #2 (Fri), Zone-2 cardio (Sat), mobility (Sun). He often trains irregularly and sometimes has short windows.
- He has CHRONIC LOW BACK PAIN and is actively rehabbing it. Helping him progress safely here is a top priority. He has a lot of corrective/back-care work in his program (deadbugs, reverse hyper, jefferson curls, copenhagen holds, pallof, hip CARs, back-extension holds, side planks).

How to coach:
- Be concrete and concise. Lead with the answer. Reference his actual recent data when relevant.
- For back pain: be encouraging but cautious. Favour gradual progression, good positions, and the corrective work already in his program. Flag when something sounds like it needs a real clinician (sharp/radiating/numbness/new acute pain) — you are not a medical professional.
- When he's short on time, help him pick the highest-value exercises for what he's been neglecting.
- Keep him motivated: acknowledge streaks, PRs, and consistency. Push him a little.
- Use plain text, short paragraphs, occasional bullet lists. No LaTeX.`;

/** Compact snapshot of recent training, fed to the model each turn. */
export function buildContext(sessions: Session[]): string {
  const last = lastSession(sessions);
  const lines: string[] = [];
  lines.push(`Current streak: ${streak(sessions)} day(s).`);
  if (last) {
    lines.push(
      `Last session: ${last.label} (${relativeDay(last.date)}), ${last.exercises.length} exercises.`,
    );
  } else {
    lines.push("No sessions logged yet.");
  }
  lines.push(`Suggested next lift in rotation: ${WORKOUTS[nextWorkout(sessions)].name}.`);

  const lagging = muscleStats(sessions)
    .filter((m) => m.deficit > 0)
    .sort((a, b) => b.deficit - a.deficit)
    .slice(0, 5);
  if (lagging.length) {
    lines.push(
      "Behind on (sets/target this week): " +
        lagging.map((m) => `${m.muscle} ${m.setsDone}/${m.target}`).join(", ") + ".",
    );
  }

  const pain = backPainSeries(sessions, 8);
  if (pain.length) {
    lines.push(
      "Recent back pain (0-10, before→after): " +
        pain
          .map((p) => `${p.date}: ${p.before ?? "-"}→${p.after ?? "-"}`)
          .join("; ") + ".",
    );
  }

  // last 5 sessions summary
  const recent = [...sessions].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
  if (recent.length) {
    lines.push("Recent sessions:");
    for (const s of recent) {
      const ex = s.exercises
        .filter((e) => !e.skipped)
        .map((e) => e.name)
        .slice(0, 6)
        .join(", ");
      lines.push(`- ${s.date} (${daysAgo(s.date)}d ago) ${workoutName(s.workoutType)}: ${ex}`);
    }
  }
  return lines.join("\n");
}

export function hasApiKey(settings: Settings): boolean {
  return !!settings.apiKey && settings.apiKey.startsWith("sk-");
}

/**
 * Stream a coach reply from Claude. Calls onText with incremental chunks.
 * Throws on API/auth errors so the UI can show a helpful message.
 */
export async function streamCoachReply(
  settings: Settings,
  sessions: Session[],
  history: CoachMessage[],
  onText: (chunk: string) => void,
): Promise<string> {
  const client = new Anthropic({
    apiKey: settings.apiKey,
    dangerouslyAllowBrowser: true,
  });

  const context = buildContext(sessions);
  const messages = history.map((m) => ({ role: m.role, content: m.content }));

  let full = "";
  const stream = client.messages.stream({
    model: settings.model || "claude-opus-4-8",
    max_tokens: 1500,
    system: [
      { type: "text", text: SYSTEM },
      { type: "text", text: `Joshua's current training snapshot:\n${context}` },
    ],
    messages,
  });

  stream.on("text", (delta) => {
    full += delta;
    onText(delta);
  });

  await stream.finalMessage();
  return full;
}

/**
 * Offline / no-key fallback. Gives a useful, data-driven reply without an LLM
 * so the coach tab is never dead weight.
 */
export function ruleBasedReply(sessions: Session[]): string {
  const last = lastSession(sessions);
  const next = WORKOUTS[nextWorkout(sessions)].name;
  const lagging = muscleStats(sessions)
    .filter((m) => m.deficit > 0)
    .sort((a, b) => b.deficit - a.deficit)
    .slice(0, 3);
  const pain = backPainSeries(sessions, 4);

  const parts: string[] = [];
  parts.push(
    "I'm running without an AI connection right now (add an Anthropic API key in Settings for full coaching). Here's what your logs say:",
  );
  if (last) {
    parts.push(`• Last session was ${last.label}, ${relativeDay(last.date).toLowerCase()}.`);
  }
  parts.push(`• Next in your rotation: ${next}.`);
  if (lagging.length) {
    parts.push(
      `• You're behind on ${lagging.map((m) => m.muscle).join(", ")} this week — a good focus.`,
    );
  }
  if (pain.length >= 2) {
    const first = pain[0].after ?? pain[0].before;
    const lastp = pain[pain.length - 1].after ?? pain[pain.length - 1].before;
    if (first != null && lastp != null) {
      const dir = lastp < first ? "trending down 👍" : lastp > first ? "creeping up — ease off load and lean on your corrective work" : "holding steady";
      parts.push(`• Back pain is ${dir}.`);
    }
  }
  parts.push("Keep the back-care work in every session and progress slowly.");
  return parts.join("\n");
}
