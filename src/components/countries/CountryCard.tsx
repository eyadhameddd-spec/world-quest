"use client";
import { CheckCircle2, Bookmark } from "lucide-react";
import Link from "next/link";
import { Flag } from "@/components/ui";
import { useApp } from "@/hooks/useApp";
import type { Country } from "@/types";

export function CountryCard({ country }: { country: Country }) {
  const { tx, t, progress } = useApp();
  return (
    <Link href={`/countries/${country.id}`} className="card card-hover flex items-center gap-3 p-3">
      <Flag id={country.id} alt="" className="w-14 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{tx(country.name)}</span>
        <span className="block truncate text-sm text-muted">{tx(country.capital)}</span>
      </span>
      {progress.learned.includes(country.id) && <Bookmark size={16} className="shrink-0 text-blue" aria-label={t("country.learned")} />}
      {progress.discovered.includes(country.id) && <CheckCircle2 size={18} className="shrink-0 text-emerald" aria-label={t("country.discovered")} />}
    </Link>
  );
}
