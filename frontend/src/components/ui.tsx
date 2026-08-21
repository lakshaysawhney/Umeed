import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ShieldCheck, Lock } from "lucide-react";

/* ---------- Screen: sets the one active accent for everything inside ---------- */

export type Accent = "coral" | "yellow" | "sage" | "trust";

export function Screen({
  accent = "coral",
  className = "",
  children,
}: {
  accent?: Accent;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div data-accent={accent} className={`min-h-screen bg-cream ${className}`}>
      {children}
    </div>
  );
}

/* ---------- Button ---------- */

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "outline";
  size?: "md" | "lg";
}

export function Button({ variant = "primary", size = "md", className = "", children, ...props }: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-transform duration-200 active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none select-none";
  const sizes = size === "lg" ? "min-h-14 px-8 text-lg" : "min-h-[44px] px-6 text-base";
  const variants: Record<string, string> = {
    primary: "bg-[var(--accent)] text-white hover:brightness-95 shadow-sm",
    secondary: "bg-[var(--accent-soft)] text-[var(--accent-strong)] hover:brightness-95",
    outline: "border-2 border-[var(--accent)] text-[var(--accent-strong)] bg-transparent hover:bg-[var(--accent-soft)]",
    ghost: "text-ink-soft hover:bg-cream-100",
  };
  return (
    <button className={`${base} ${sizes} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

/* ---------- Card ---------- */

export function Card({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <div className={`rounded-card bg-paper border border-border p-6 shadow-[0_2px_10px_rgba(61,58,52,0.05)] ${className}`}>
      {children}
    </div>
  );
}

/* ---------- Badge / pill ---------- */

export function Pill({ children, tone = "accent" }: { children: ReactNode; tone?: "accent" | "neutral" }) {
  const cls =
    tone === "accent"
      ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
      : "bg-cream-200 text-ink-soft";
  return <span className={`inline-flex items-center gap-1 rounded-pill px-3 py-1 text-sm font-medium ${cls}`}>{children}</span>;
}

/* ---------- Trust badge (blue zone only) ---------- */

export function TrustBadge({ label = "Encrypted end-to-end · TEE-protected" }: { label?: string }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-pill bg-trust-50 border border-trust-100 px-4 py-2 text-trust-700 text-sm font-medium">
      <ShieldCheck size={18} className="text-trust-500" />
      {label}
    </div>
  );
}

export function LockRow({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-trust-50 border border-trust-100 p-4">
      <Lock size={20} className="text-trust-500 mt-0.5 shrink-0" />
      <div className="text-ink-soft text-[15px] leading-relaxed">{children}</div>
    </div>
  );
}

/* ---------- Progress bar ---------- */

export function ProgressBar({ value, max = 100 }: { value: number; max?: number }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className="h-3 w-full rounded-pill bg-cream-200 overflow-hidden" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div
        className="h-full rounded-pill bg-[var(--accent)] transition-[width] duration-700 ease-out"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/* ---------- Emoji reaction — large tap targets, motor-friendly ---------- */

export const REACTIONS = [
  { key: "happy", emoji: "😄", label: "Happy" },
  { key: "okay", emoji: "🙂", label: "Okay" },
  { key: "unsure", emoji: "😐", label: "Not sure" },
  { key: "uncomfortable", emoji: "😣", label: "Uncomfortable" },
] as const;

export type ReactionKey = (typeof REACTIONS)[number]["key"];

export function EmojiReactionPicker({
  value,
  onChange,
}: {
  value?: ReactionKey;
  onChange: (key: ReactionKey) => void;
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" role="radiogroup" aria-label="How did it feel?">
      {REACTIONS.map((r) => (
        <button
          key={r.key}
          role="radio"
          aria-checked={value === r.key}
          onClick={() => onChange(r.key)}
          className={`min-h-[88px] rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-colors ${
            value === r.key
              ? "border-[var(--accent)] bg-[var(--accent-soft)]"
              : "border-border bg-paper hover:bg-cream-100"
          }`}
        >
          <span className="text-4xl" aria-hidden>
            {r.emoji}
          </span>
          <span className="text-sm font-medium text-ink-soft">{r.label}</span>
        </button>
      ))}
    </div>
  );
}

/* ---------- Speech bubble for mascot dialogue ---------- */

export function MascotBubble({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative rounded-2xl rounded-bl-sm bg-paper border border-border px-5 py-4 shadow-sm ${className}`}>
      <p className="text-ink text-[16px] leading-relaxed m-0">{children}</p>
    </div>
  );
}

/* ---------- Simple, calm sparkline / trend chart (no external chart lib) ---------- */

export function MiniTrend({
  points,
  width = 220,
  height = 64,
  color,
}: {
  points: number[];
  width?: number;
  height?: number;
  color?: string;
}) {
  if (points.length < 2) return null;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const stepX = width / (points.length - 1);
  const coords = points.map((p, i) => {
    const x = i * stepX;
    const y = height - ((p - min) / range) * (height - 8) - 4;
    return [x, y] as const;
  });
  const path = coords.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ");
  const areaPath = `${path} L${width},${height} L0,${height} Z`;
  const stroke = color ?? "var(--accent)";
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Trend chart">
      <path d={areaPath} fill={stroke} opacity="0.12" />
      <path d={path} fill="none" stroke={stroke} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      {coords.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === coords.length - 1 ? 4.5 : 0} fill={stroke} />
      ))}
    </svg>
  );
}

/* ---------- Section heading ---------- */

export function SectionHeading({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) {
  return (
    <div className="mb-6">
      {eyebrow && <p className="text-sm font-semibold text-[var(--accent-strong)] tracking-wide uppercase mb-1">{eyebrow}</p>}
      <h1 className="text-[28px] sm:text-[32px] font-semibold text-ink m-0">{title}</h1>
      {subtitle && <p className="text-ink-soft mt-2 text-[17px] max-w-2xl">{subtitle}</p>}
    </div>
  );
}
