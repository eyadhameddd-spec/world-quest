import type { Locale } from "@/types";
import { ar } from "./ar";
import { en, type Key } from "./en";

export type { Key };
export const dictionaries = { en, ar };

export function translate(locale: Locale, key: Key, vars: Record<string, string | number> = {}) {
  return dictionaries[locale][key].replace(/\{(\w+)\}/g, (m, name) => String(vars[name] ?? m));
}
