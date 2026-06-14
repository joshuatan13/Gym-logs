# Lift Log

A personal gym tracker built around Joshua's **SF-with-Rhey** program — a 6-day
split (Upper #1, Lower #1, Upper #2, Lower #2, Zone-2 cardio, mobility/CARs) with
a strong emphasis on low-back and hip rehab.

It's a minimalist, installable web app (PWA). Everything is stored **locally on
your device** — no account, no server.

## What it solves

| Pain point | How the app helps |
|---|---|
| **Forgetting what I did last** | Home shows your last session, days-ago, current streak, and the **next workout in rotation** with a one-tap Start. |
| **Short on time** | **Train → Short on time**: pick your available minutes and it reads your recent volume per muscle group, finds what's **lagging**, and builds a time-boxed session — always seeding in back/hip care. |
| **Chronic back pain** | A **Claude-powered coach** that knows your program, recent logs, and back-pain trend. Plus per-session before/after pain sliders and a trend chart. |
| **Staying motivated** | Streaks, weekly volume, auto-detected PRs, and full session history. |

## Tech

- React + TypeScript + Vite + Tailwind CSS
- Data in `localStorage` (export to JSON from Settings)
- Coach via the Anthropic API (`@anthropic-ai/sdk`), called directly from the
  browser with **your own** API key. Works offline with a rule-based fallback.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # production build → dist/
npm run preview  # serve the built app
```

Open it on your phone and "Add to Home Screen" to use it like a native app.

### Enabling the AI coach

1. Get an Anthropic API key: <https://console.anthropic.com/settings/keys>
2. In the app: **Home → ⚙︎ Settings → Anthropic API key**, paste it.

The key is stored only on your device and sent directly to Anthropic. Default
model is Claude Opus 4.8 (switchable to Sonnet/Haiku in Settings). Without a key,
the coach still gives useful data-driven advice from your logs.

## Customizing the program

The whole program lives in [`src/data/program.ts`](src/data/program.ts):
exercises (with muscle tags, default sets/reps/load, time estimates, and a
`backCare` flag), the workout templates, and the weekly rotation. Edit there to
adjust loads or swap exercises — the suggestion engine and balance stats update
automatically. Weekly set targets per muscle group are in
[`src/lib/muscles.ts`](src/lib/muscles.ts).
