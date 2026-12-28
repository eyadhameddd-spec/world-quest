"use client";
import { Compass, Gamepad2, Globe2, LayoutDashboard, Menu, Settings, Trophy, User, Award, Map, BookOpen } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useApp } from "@/hooks/useApp";
import type { Key } from "@/lib/localization";

const LINKS: [string, Key, typeof Globe2][] = [
  ["/dashboard", "nav.dashboard", LayoutDashboard],
  ["/explore", "nav.explore", Compass],
  ["/games", "nav.games", Gamepad2],
  ["/countries", "nav.countries", BookOpen],
  ["/continents", "nav.continents", Map],
  ["/achievements", "nav.achievements", Award],
  ["/leaderboard", "nav.leaderboard", Trophy],
  ["/profile", "nav.profile", User],
  ["/settings", "nav.settings", Settings],
];

export function Shell({ children }: { children: ReactNode }) {
  const { t, locale, setLocale, syncError } = useApp();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => path === href || path.startsWith(href + "/");

  const item = ([href, key, Icon]: (typeof LINKS)[number], column = false) => (
    <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active(href) ? "page" : undefined}
      className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors ${column ? "min-w-0 flex-1 flex-col gap-1 text-xs" : ""} ${active(href) ? "text-blue bg-blue/10" : "text-muted hover:text-white"}`}>
      <Icon size={column ? 20 : 16} aria-hidden />
      <span>{t(key)}</span>
    </Link>
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
          <Link href="/" className="flex shrink-0 items-center gap-2 whitespace-nowrap font-extrabold tracking-wide" dir="ltr">
            <Globe2 className="text-blue" size={22} aria-hidden /> WORLD QUEST
          </Link>
          <nav className="ms-auto hidden gap-0.5 xl:flex">{LINKS.map((l) => item(l))}</nav>
          <button className="btn btn-ghost ms-auto !min-h-9 !px-3 text-sm xl:ms-2" onClick={() => setLocale(locale === "en" ? "ar" : "en")}>{t("lang.switch")}</button>
        </div>
      </header>

      {syncError && <p role="alert" className="bg-orange/15 px-4 py-2 text-center text-sm text-orange">{t("err.sync")}</p>}

      <motion.main key={path} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-6 xl:pb-10">
        {children}
      </motion.main>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg pb-[env(safe-area-inset-bottom)] xl:hidden">
        {open && <div className="grid grid-cols-2 gap-1 border-b border-line p-3 sm:grid-cols-5">{LINKS.slice(4).map((l) => item(l))}</div>}
        <div className="flex px-1 py-1">
          {LINKS.slice(0, 4).map((l) => item(l, true))}
          <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex flex-1 flex-col items-center gap-1 py-2 text-xs text-muted">
            <Menu size={20} aria-hidden /> {t("nav.more")}
          </button>
        </div>
      </nav>
    </div>
  );
}
