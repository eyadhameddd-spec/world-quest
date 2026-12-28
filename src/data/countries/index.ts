import raw from "../generated/countries.json";
import type { ContinentId, Country } from "@/types";

export const COUNTRIES = raw as Country[];
export const COUNTRY_BY_ID = new Map(COUNTRIES.map((c) => [c.id, c]));

export const countriesIn = (continent: ContinentId) => COUNTRIES.filter((c) => c.continent === continent);
