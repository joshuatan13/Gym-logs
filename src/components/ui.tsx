import type { ReactNode } from "react";

export function Card({
  children,
  className = "",
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div
      className={`card p-4 ${onClick ? "cursor-pointer active:scale-[0.99] transition" : ""} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-2 mt-1">
      <h2 className="text-sm font-semibold text-fog-dim">{children}</h2>
      {right}
    </div>
  );
}

export function Stat({
  value,
  label,
  accent = false,
}: {
  value: ReactNode;
  label: string;
  accent?: boolean;
}) {
  return (
    <div className="card p-3 flex-1 min-w-0">
      <div
        className={`font-display text-2xl font-bold leading-none ${accent ? "text-lime" : "text-fog"}`}
      >
        {value}
      </div>
      <div className="mt-1 text-[11px] uppercase tracking-wide text-fog-faint truncate">
        {label}
      </div>
    </div>
  );
}

/** Thin progress meter used for muscle balance. */
export function Meter({ ratio, tone = "lime" }: { ratio: number; tone?: "lime" | "ember" | "cool" }) {
  const pct = Math.round(Math.min(1, Math.max(0, ratio)) * 100);
  const color = tone === "ember" ? "bg-ember" : tone === "cool" ? "bg-cool" : "bg-lime";
  return (
    <div className="h-2 w-full rounded-full bg-ink-500 overflow-hidden">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

/** Simple SVG line chart (no deps). values 0..10 expected for pain. */
export function MiniLine({
  series,
  max = 10,
  height = 64,
}: {
  series: { label: string; points: (number | undefined)[]; color: string }[];
  max?: number;
  height?: number;
}) {
  const n = Math.max(...series.map((s) => s.points.length), 1);
  const w = 280;
  const pad = 6;
  const x = (i: number) => (n <= 1 ? pad : pad + (i * (w - pad * 2)) / (n - 1));
  const y = (v: number) => height - pad - (v / max) * (height - pad * 2);

  return (
    <svg viewBox={`0 0 ${w} ${height}`} className="w-full" preserveAspectRatio="none">
      {[0, max / 2, max].map((g) => (
        <line
          key={g}
          x1={pad}
          x2={w - pad}
          y1={y(g)}
          y2={y(g)}
          stroke="#2a2a35"
          strokeWidth="1"
        />
      ))}
      {series.map((s) => {
        const pts = s.points
          .map((p, i) => (p == null ? null : `${x(i)},${y(p)}`))
          .filter(Boolean)
          .join(" ");
        return (
          <g key={s.label}>
            <polyline points={pts} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
            {s.points.map((p, i) =>
              p == null ? null : <circle key={i} cx={x(i)} cy={y(p)} r="2.5" fill={s.color} />,
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function Empty({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="card p-8 text-center">
      <div className="text-fog-dim font-medium">{title}</div>
      {hint && <div className="mt-1 text-sm text-fog-faint">{hint}</div>}
    </div>
  );
}
