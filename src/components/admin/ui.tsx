"use client";

import { useEffect } from "react";
import { Check, Loader2, Search, X } from "lucide-react";

export const fieldClass =
  "w-full rounded-xl border border-[var(--admin-border)] bg-[var(--admin-card)] px-3.5 py-2.5 text-sm text-[var(--admin-ink)] outline-none transition placeholder:text-[var(--admin-faint)] focus:border-[var(--admin-gold)] focus:ring-2 focus:ring-[color-mix(in_oklab,var(--admin-gold)_35%,transparent)]";

export const labelClass =
  "mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[var(--admin-faint)]";

export function Field({
  label,
  children,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className={labelClass}>{label}</span>
      {children}
    </label>
  );
}

export function AdminButton({
  children,
  variant = "primary",
  className = "",
  loading,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "dark" | "ghost" | "danger" | "soft";
  loading?: boolean;
}) {
  const styles = {
    primary:
      "bg-[var(--admin-gold)] text-[#0b1a12] hover:brightness-105",
    dark: "bg-[var(--admin-ink-strong)] text-[var(--admin-gold)] hover:opacity-90 dark-btn",
    soft:
      "bg-[var(--admin-card)] text-[var(--admin-ink)] border border-[var(--admin-border)] hover:bg-[var(--admin-soft)]",
    ghost:
      "bg-transparent text-[var(--admin-muted)] hover:bg-[var(--admin-soft)] border border-[var(--admin-border)]",
    danger:
      "bg-[var(--admin-danger-bg)] text-[var(--admin-danger-text)] border border-transparent hover:brightness-95",
  }[variant];

  return (
    <button
      {...props}
      disabled={props.disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55 ${styles} ${className}`}
    >
      {loading ? <Loader2 size={14} className="animate-spin" /> : null}
      {children}
    </button>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "success" | "warn" | "info";
}) {
  const toneClass = {
    neutral: "bg-[var(--admin-soft)] text-[var(--admin-muted)]",
    success: "bg-[var(--admin-success-bg)] text-[var(--admin-success-text)]",
    warn: "bg-[var(--admin-warn-bg)] text-[var(--admin-warn-text)]",
    info: "bg-[color-mix(in_oklab,var(--admin-gold)_28%,transparent)] text-[#5c4a28] [html[data-admin-theme=dark]_&]:text-[#f0dfc0]",
  }[tone];
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${toneClass}`}>
      {children}
    </span>
  );
}

export function Toast({
  message,
  onClose,
}: {
  message: string | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!message) return;
    const t = window.setTimeout(onClose, 2800);
    return () => window.clearTimeout(t);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[90] flex justify-center px-4">
      <div className="pointer-events-auto flex max-w-sm items-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--admin-gold)_40%,transparent)] bg-[#0b1a12] px-4 py-2.5 text-sm text-[#f3efe6] shadow-xl">
        <Check size={14} className="text-[var(--admin-gold)]" />
        <span className="flex-1">{message}</span>
        <button type="button" onClick={onClose} className="text-white/50 hover:text-white">
          <X size={14} />
        </button>
      </div>
    </div>
  );
}

export function SearchBar({
  value,
  onChange,
  placeholder = "Search…",
  dark,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  dark?: boolean;
}) {
  return (
    <label className="relative block min-w-0 flex-1">
      <Search
        className={`pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${
          dark ? "text-white/40" : "text-[var(--admin-faint)]"
        }`}
      />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-full border px-4 py-2.5 pl-10 text-sm outline-none transition ${
          dark
            ? "border-white/10 bg-[#14261c] text-white placeholder:text-white/35 focus:border-[var(--admin-gold)]/50"
            : fieldClass + " rounded-full"
        }`}
      />
    </label>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[var(--admin-ink)] sm:text-[1.85rem]">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1 max-w-2xl text-sm text-[var(--admin-muted)]">{subtitle}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Card({
  children,
  className = "",
  dark,
}: {
  children: React.ReactNode;
  className?: string;
  dark?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-5 shadow-sm ${
        dark
          ? "border-transparent bg-[#0b1a12] text-[#f3efe6]"
          : "border-[var(--admin-border)] bg-[var(--admin-card)] text-[var(--admin-ink)]"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function SkeletonRows({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="h-14 animate-pulse rounded-2xl bg-[var(--admin-soft)]"
          style={{ animationDelay: `${i * 80}ms` }}
        />
      ))}
    </div>
  );
}

export function SlideOver({
  open,
  title,
  onClose,
  children,
  wide,
  xl,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
  xl?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const width = xl ? "max-w-5xl" : wide ? "max-w-2xl" : "max-w-lg";

  return (
    <div className="fixed inset-0 z-[80] flex justify-end">
      <button
        type="button"
        aria-label="Close panel"
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <aside
        className={`relative flex h-full w-full flex-col bg-[var(--admin-card)] text-[var(--admin-ink)] shadow-2xl ${width}`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[var(--admin-border)] px-5 py-4">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--admin-ink)]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[var(--admin-border)] p-2 text-[var(--admin-muted)] transition hover:bg-[var(--admin-soft)]"
          >
            <X size={16} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
      </aside>
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-[var(--admin-border-strong)] bg-[var(--admin-card)] px-5 py-12 text-center">
      <p className="text-sm font-medium text-[var(--admin-muted)]">{title}</p>
      {hint ? <p className="mt-1 text-xs text-[var(--admin-faint)]">{hint}</p> : null}
    </div>
  );
}

export function Sparkline({
  values,
  color = "#d4b483",
}: {
  values: number[];
  color?: string;
}) {
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = Math.max(max - min, 1);
  const points = values
    .map((v, i) => {
      const x = (i / Math.max(values.length - 1, 1)) * 100;
      const y = 100 - ((v - min) / range) * 80 - 10;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg viewBox="0 0 100 100" className="h-10 w-full" preserveAspectRatio="none">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}
