"use client";
import { ContinentGrid } from "@/components/countries/ContinentGrid";
import WorldMap from "@/components/maps/WorldMap";
import { PageHeader } from "@/components/ui";
import { useApp } from "@/hooks/useApp";

export default function Explore() {
  const { t } = useApp();
  return (
    <div className="space-y-6">
      <PageHeader title={t("explore.title")} sub={t("explore.hint")} />
      <WorldMap />
      <ContinentGrid />
    </div>
  );
}
