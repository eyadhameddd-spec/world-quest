"use client";
import { useState } from "react";
import { CountryCard } from "@/components/countries/CountryCard";
import { Empty, PageHeader } from "@/components/ui";
import { COUNTRIES } from "@/data/countries";
import { useApp } from "@/hooks/useApp";
import { fold } from "@/lib/utils/search";
import { CONTINENTS } from "@/types";

export default function Encyclopedia() {
  const { t, locale } = useApp();
  const [query, setQuery] = useState("");
  const [continent, setContinent] = useState("");
  const [region, setRegion] = useState("");
  const regions = [...new Map(COUNTRIES.filter((c) => !continent || c.continent === continent).map((c) => [c.region.en, c.region])).values()];
  const q = fold(query);
  const list = COUNTRIES.filter(
    (c) => (!continent || c.continent === continent) && (!region || c.region.en === region) && (!q || fold(c.name.en).includes(q) || fold(c.name.ar).includes(q)),
  ).sort((a, b) => a.name[locale].localeCompare(b.name[locale], locale));

  return (
    <>
      <PageHeader title={t("ency.title")} sub={t("ency.results", { n: list.length })} />
      <div className="mb-5 grid gap-2 sm:grid-cols-[2fr_1fr_1fr]">
        <input type="search" className="input" placeholder={t("ency.search")} aria-label={t("ency.search")} value={query} onChange={(e) => setQuery(e.target.value)} />
        <select className="input" aria-label={t("ency.allContinents")} value={continent} onChange={(e) => { setContinent(e.target.value); setRegion(""); }}>
          <option value="">{t("ency.allContinents")}</option>
          {CONTINENTS.filter((c) => c !== "antarctica").map((c) => <option key={c} value={c}>{t(`continent.${c}`)}</option>)}
        </select>
        <select className="input" aria-label={t("ency.allRegions")} value={region} onChange={(e) => setRegion(e.target.value)}>
          <option value="">{t("ency.allRegions")}</option>
          {regions.map((r) => <option key={r.en} value={r.en}>{r[locale]}</option>)}
        </select>
      </div>
      {list.length === 0 ? <Empty text={t("ency.none")} /> : <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">{list.map((c) => <CountryCard key={c.id} country={c} />)}</div>}
    </>
  );
}
