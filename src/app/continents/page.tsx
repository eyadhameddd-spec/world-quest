"use client";
import { ContinentGrid } from "@/components/countries/ContinentGrid";
import { PageHeader } from "@/components/ui";
import { useApp } from "@/hooks/useApp";

export default function Continents() {
  const { t } = useApp();
  return (
    <>
      <PageHeader title={t("nav.continents")} />
      <ContinentGrid />
    </>
  );
}
