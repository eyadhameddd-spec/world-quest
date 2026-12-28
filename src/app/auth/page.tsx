"use client";
import { useState } from "react";
import { Empty, PageHeader } from "@/components/ui";
import { credentialsSchema } from "@/features/auth/cloud";
import { useApp } from "@/hooks/useApp";
import type { Key } from "@/lib/localization";
import { supabase } from "@/lib/supabase/client";

export default function Auth() {
  const { t, user } = useApp();
  const [mode, setMode] = useState<"login" | "register" | "recover">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<Key | null>(null);
  const [busy, setBusy] = useState(false);

  if (!supabase) return <Empty text={t("auth.unconfigured")} href="/games" action={t("landing.start")} />;
  if (user)
    return (
      <div className="card mx-auto max-w-md p-6 text-center">
        <p className="mb-4">{t("auth.signedIn", { email: user.email ?? "" })}</p>
        <button className="btn btn-ghost" onClick={() => supabase!.auth.signOut()}>{t("auth.logout")}</button>
      </div>
    );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = credentialsSchema.safeParse({ email, password: mode === "recover" ? "placeholder" : password });
    if (!parsed.success) return setMessage("auth.invalid");
    setBusy(true);
    const { error } =
      mode === "login" ? await supabase!.auth.signInWithPassword(parsed.data)
      : mode === "register" ? await supabase!.auth.signUp(parsed.data)
      : await supabase!.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/auth/reset` });
    setBusy(false);
    setMessage(error ? "auth.failed" : mode === "login" ? null : "auth.check");
  }

  return (
    <div className="mx-auto max-w-md">
      <PageHeader title={t("auth.title")} />
      <form onSubmit={submit} noValidate className="card space-y-3 p-5">
        <label className="block">{t("auth.email")}<input type="email" autoComplete="email" dir="ltr" className="input mt-1" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        {mode !== "recover" && <label className="block">{t("auth.password")}<input type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} dir="ltr" className="input mt-1" value={password} onChange={(e) => setPassword(e.target.value)} /></label>}
        <button disabled={busy} className="btn btn-primary w-full">{t(`auth.${mode}`)}</button>
        {message && <p role="status" className="text-orange">{t(message)}</p>}
        <div className="flex flex-wrap justify-between gap-2 text-sm text-blue">
          <button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setMessage(null); }}>{t(mode === "login" ? "auth.register" : "auth.login")}</button>
          <button type="button" onClick={() => { setMode("recover"); setMessage(null); }}>{t("auth.forgot")}</button>
        </div>
      </form>
    </div>
  );
}
