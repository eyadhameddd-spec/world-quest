"use client";
import { motion } from "motion/react";
import Link from "next/link";
import type { ReactNode } from "react";

export function PageHeader({ title, sub }: { title: string; sub?: string }) {
  return (
    <header className="mb-6">
      <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
      {sub && <p className="mt-1 text-muted">{sub}</p>}
    </header>
  );
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const pct = Math.min(100, Math.max(0, value * 100));
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-white/10">
      <motion.div className="h-full rounded-full bg-gradient-to-r from-blue to-emerald rtl:bg-gradient-to-l" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.5 }} />
    </div>
  );
}

export function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="card p-4">
      <div className="text-2xl font-bold tabular-nums">{value}</div>
      <div className="text-sm text-muted">{label}</div>
    </div>
  );
}

export function Empty({ text, href, action }: { text: string; href?: string; action?: string }) {
  return (
    <div className="card border-dashed p-6 text-center text-muted">
      <p>{text}</p>
      {href && <Link className="btn btn-primary mt-4" href={href}>{action}</Link>}
    </div>
  );
}

export function Flag({ id, alt, className = "" }: { id: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- local SVGs need no optimisation
  return <img src={`/flags/${id}.svg`} alt={alt} className={`aspect-[4/3] rounded-md border border-white/15 object-contain ${className}`} loading="lazy" />;
}

export function Skeleton() {
  return (
    <div aria-busy="true" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton h-28" />)}
    </div>
  );
}
