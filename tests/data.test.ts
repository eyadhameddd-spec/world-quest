import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COUNTRIES, COUNTRY_BY_ID, countriesIn } from "@/data/countries";
import { CURATED } from "@/data/questions/trivia";
import { dictionaries, translate } from "@/lib/localization";
import { fold } from "@/lib/utils/search";

const unique = (list: string[]) => new Set(list).size === list.length;

describe("country dataset", () => {
  it("has exactly 195 countries, including Palestine and Vatican City", () => {
    expect(COUNTRIES).toHaveLength(195);
    expect(COUNTRY_BY_ID.has("ps") && COUNTRY_BY_ID.has("va")).toBe(true);
    for (const excluded of ["tw", "xk", "eh", "gl", "pr", "hk"]) expect(COUNTRY_BY_ID.has(excluded)).toBe(false);
  });
  it("has unique ids, ISO codes and names", () => {
    for (const pick of ["id", "iso2", "iso3"] as const) expect(unique(COUNTRIES.map((c) => c[pick]))).toBe(true);
    expect(unique(COUNTRIES.map((c) => c.name.en))).toBe(true);
    expect(unique(COUNTRIES.map((c) => c.name.ar))).toBe(true);
    for (const c of COUNTRIES) expect(c.iso2 + c.iso3).toMatch(/^[A-Z]{5}$/);
  });
  it("has a flag file, capital, currency and language for every country", () => {
    for (const c of COUNTRIES) {
      expect(existsSync(`public/flags/${c.id}.svg`), c.id).toBe(true);
      expect(c.capital.en && c.capital.ar, c.id).toBeTruthy();
      expect(c.name.ar, c.id).toMatch(/[\u0600-\u06ff]/);
      expect(c.capital.ar, c.id).toMatch(/[\u0600-\u06ff]/);
      expect(c.currencies.length && c.languages.length, c.id).toBeTruthy();
    }
  });
  it("maps countries to continents correctly", () => {
    const counts = Object.fromEntries((["africa", "asia", "europe", "north-america", "south-america", "oceania", "antarctica"] as const).map((c) => [c, countriesIn(c).length]));
    expect(counts).toEqual({ africa: 54, asia: 48, europe: 44, "north-america": 23, "south-america": 12, oceania: 14, antarctica: 0 });
    const spot = { eg: "africa", jp: "asia", ru: "europe", tr: "asia", mx: "north-america", cu: "north-america", br: "south-america", fj: "oceania" };
    for (const [id, continent] of Object.entries(spot)) expect(COUNTRY_BY_ID.get(id)!.continent).toBe(continent);
  });
  it("applies the documented corrections", () => {
    expect(COUNTRY_BY_ID.get("gq")!.capital.en).toBe("Ciudad de la Paz");
    expect(COUNTRY_BY_ID.get("bg")!.currencies.map((c) => c.code)).toEqual(["EUR"]);
    expect(COUNTRY_BY_ID.get("id")!.capital.en).toBe("Jakarta");
  });
});

describe("curated trivia", () => {
  it("has four distinct options in both languages and unique ids", () => {
    expect(unique(CURATED.map((q) => q.id))).toBe(true);
    for (const q of CURATED) {
      expect(q.options).toHaveLength(4);
      expect(unique(q.options.map((o) => o.en))).toBe(true);
      expect(unique(q.options.map((o) => o.ar))).toBe(true);
    }
    for (const d of ["easy", "medium", "hard"]) expect(CURATED.filter((q) => q.difficulty === d).length).toBeGreaterThanOrEqual(5);
  });
});

describe("localization", () => {
  it("has the same keys and placeholders in Arabic and English", () => {
    expect(Object.keys(dictionaries.ar).sort()).toEqual(Object.keys(dictionaries.en).sort());
    const vars = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const [k, v] of Object.entries(dictionaries.en)) expect(vars(dictionaries.ar[k as keyof typeof dictionaries.en]), k).toEqual(vars(v));
  });
  it("fills variables and folds Arabic spelling variants", () => {
    expect(translate("en", "play.score", { n: 3 })).toBe("Correct: 3");
    expect(fold("إسبانيا")).toBe(fold("اسبانيا"));
    expect(fold("São Tomé")).toBe("sao tome");
  });
});
