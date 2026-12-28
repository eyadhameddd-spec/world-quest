"use client";
import { useState } from "react";
import { Empty, PageHeader } from "@/components/ui";
import { useApp } from "@/hooks/useApp";
import type { Key } from "@/lib/localization";
import { supabase } from "@/lib/supabase/client";

export default function Reset() {
  const { t, user } = useApp();
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<Key | null>(null);
  // The recovery link signs the user in; without that there is nothing to update.
  if (!supabase || !user) return <Empty text={t(supabase ? "auth.check" : "auth.unconfigured")} href="/auth" action={t("auth.title")} />;
  return (
    <div className="mx-auto max-w-md">
      <PageHeader title={t("auth.newPassword")} />
      <form className="card space-y-3 p-5" onSubmit={async (e) => {
        e.preventDefault();
        if (password.length < 8) return setMessage("auth.invalid");
        const { error } = await supabase!.auth.updateUser({ password });
        setMessage(error ? "auth.failed" : "auth.updated");
      }}>
        <input type="password" autoComplete="new-password" dir="ltr" className="input" aria-label={t("auth.newPassword")} value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn btn-primary w-full">{t("profile.save")}</button>
        {message && <p role="status">{t(message)}</p>}
      </form>
    </div>
  );
}
