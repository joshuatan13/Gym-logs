import type { AppData } from "../types";

const KEY = "liftlog.v1";

export const DEFAULT_DATA: AppData = {
  sessions: [],
  coach: [],
  settings: {
    apiKey: "",
    model: "claude-opus-4-8",
    units: "lb",
  },
  onboarded: false,
};

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULT_DATA);
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return {
      ...structuredClone(DEFAULT_DATA),
      ...parsed,
      settings: { ...DEFAULT_DATA.settings, ...(parsed.settings ?? {}) },
    };
  } catch {
    return structuredClone(DEFAULT_DATA);
  }
}

export function saveData(data: AppData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // storage full / disabled — ignore for a personal app
  }
}

export function exportData(data: AppData): string {
  return JSON.stringify(data, null, 2);
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}
