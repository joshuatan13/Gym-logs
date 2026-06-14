export type Tab = "home" | "train" | "coach" | "stats";

const ITEMS: { tab: Tab; label: string; icon: string }[] = [
  { tab: "home", label: "Home", icon: "M3 11l9-8 9 8M5 10v10h14V10" },
  { tab: "train", label: "Train", icon: "M4 9v6M8 7v10M16 7v10M20 9v6M8 12h8" },
  { tab: "coach", label: "Coach", icon: "M4 5h16v11H8l-4 4z" },
  { tab: "stats", label: "Stats", icon: "M4 20V10M10 20V4M16 20v-7M22 20H2" },
];

export function Nav({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-30 border-t border-line bg-ink-800/90 backdrop-blur-lg pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-md">
        {ITEMS.map((it) => {
          const active = it.tab === tab;
          return (
            <button
              key={it.tab}
              onClick={() => onChange(it.tab)}
              className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition ${
                active ? "text-lime" : "text-fog-faint"
              }`}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={it.icon} />
              </svg>
              {it.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
