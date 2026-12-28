"use client";
/* eslint-disable react-hooks/set-state-in-effect -- saved state lives in the browser, so it can only be read after mount */
import type { User } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { loadCloud, saveCloud } from "@/features/auth/cloud";
import { emptyProgress, mergeProgress, type Progress } from "@/features/progression/progression";
import { translate, type Key } from "@/lib/localization";
import { supabase } from "@/lib/supabase/client";
import { load, save } from "@/lib/utils/storage";
import type { Locale, Text } from "@/types";

const GUEST = "wq:progress";
const keyFor = (user: User | null) => (user ? `${GUEST}:${user.id}` : GUEST);

interface App {
  ready: boolean;
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: Key, vars?: Record<string, string | number>) => string;
  tx: (text: Text) => string;
  sound: boolean;
  setSound: (v: boolean) => void;
  progress: Progress;
  update: (fn: (p: Progress) => Progress) => void;
  user: User | null;
  syncError: boolean;
}

const Context = createContext<App | null>(null);
export const useApp = () => useContext(Context)!;

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [locale, setLocaleState] = useState<Locale>("en");
  const [sound, setSoundState] = useState(true);
  const [progress, setProgress] = useState<Progress>(emptyProgress);
  const [user, setUser] = useState<User | null>(null);
  const [syncError, setSyncError] = useState(false);
  const userRef = useRef<User | null>(null);
  const progressRef = useRef(progress);

  const commit = useCallback((next: Progress) => {
    progressRef.current = next;
    setProgress(next);
    save(keyFor(userRef.current), next);
  }, []);

  useEffect(() => {
    setLocaleState(load<Locale>("wq:locale") ?? "en");
    setSoundState(load<boolean>("wq:sound") ?? true);
    commit({ ...emptyProgress(), ...load<Progress>(GUEST) });
    setReady(true);

    const sub = supabase?.auth.onAuthStateChange((_event, session) => {
      const next = session?.user ?? null;
      if (next?.id === userRef.current?.id) return;
      userRef.current = next;
      setUser(next);
      const cached = { ...emptyProgress(), ...load<Progress>(keyFor(next)) };
      if (!next) return commit(cached);
      // Deferred: Supabase calls inside this callback would deadlock.
      setTimeout(async () => {
        try {
          const guest = load<Progress>(GUEST);
          let merged = mergeProgress(cached, await loadCloud(next.id));
          if (guest) merged = mergeProgress(guest, merged);
          commit(merged);
          await saveCloud(next.id, merged);
          save(GUEST, null); // only after the account copy is safely stored
          setSyncError(false);
        } catch {
          commit(cached);
          setSyncError(true);
        }
      }, 0);
    });

    const onStorage = (e: StorageEvent) => {
      if (e.key === keyFor(userRef.current) && e.newValue) {
        progressRef.current = JSON.parse(e.newValue) as Progress;
        setProgress(progressRef.current);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      sub?.data.subscription.unsubscribe();
      window.removeEventListener("storage", onStorage);
    };
  }, [commit]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  }, [locale]);

  const update = useCallback((fn: (p: Progress) => Progress) => {
    const next = fn(progressRef.current);
    if (next === progressRef.current) return;
    commit(next);
    const u = userRef.current;
    if (u) saveCloud(u.id, next).then(() => setSyncError(false), () => setSyncError(true));
  }, [commit]);

  const value: App = {
    ready, locale, sound, progress, update, user, syncError,
    setLocale: (l) => { setLocaleState(l); save("wq:locale", l); },
    setSound: (v) => { setSoundState(v); save("wq:sound", v); },
    t: (key, vars) => translate(locale, key, vars),
    tx: (text) => text[locale],
  };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
