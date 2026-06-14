import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { AppData, CoachMessage, Session, Settings } from "../types";
import { DEFAULT_DATA, loadData, saveData } from "../lib/storage";

interface Store {
  data: AppData;
  addSession: (s: Session) => void;
  updateSession: (s: Session) => void;
  deleteSession: (id: string) => void;
  setSettings: (patch: Partial<Settings>) => void;
  setCoach: (messages: CoachMessage[]) => void;
  setOnboarded: (v: boolean) => void;
  reset: () => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => loadData());

  // Persist on every change (debounced via microtask batching is fine here).
  useEffect(() => {
    saveData(data);
  }, [data]);

  const store = useMemo<Store>(
    () => ({
      data,
      addSession: (s) =>
        setData((d) => ({ ...d, sessions: [...d.sessions, s] })),
      updateSession: (s) =>
        setData((d) => ({
          ...d,
          sessions: d.sessions.map((x) => (x.id === s.id ? s : x)),
        })),
      deleteSession: (id) =>
        setData((d) => ({ ...d, sessions: d.sessions.filter((x) => x.id !== id) })),
      setSettings: (patch) =>
        setData((d) => ({ ...d, settings: { ...d.settings, ...patch } })),
      setCoach: (messages) => setData((d) => ({ ...d, coach: messages })),
      setOnboarded: (v) => setData((d) => ({ ...d, onboarded: v })),
      reset: () => setData(structuredClone(DEFAULT_DATA)),
    }),
    [data],
  );

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
