import { z } from "zod";
import { emptyProgress, type Progress } from "@/features/progression/progression";
import type { Session } from "@/features/game-engine/engine";
import { supabase } from "@/lib/supabase/client";

export const credentialsSchema = z.object({ email: z.email(), password: z.string().min(8) });

export async function loadCloud(userId: string): Promise<Progress> {
  const { data, error } = await supabase!.from("profiles").select("progress").eq("user_id", userId).maybeSingle();
  if (error) throw error;
  return { ...emptyProgress(), ...(data?.progress as Partial<Progress> | undefined) };
}

export async function saveCloud(userId: string, progress: Progress) {
  const { error } = await supabase!.from("profiles").upsert({ user_id: userId, username: progress.username, avatar: progress.avatar, progress });
  if (error) throw error;
}

/** Sends answers (never a score) to the server. Returns the server's clock. */
export async function submitSession(s: Session): Promise<number | null> {
  const token = (await supabase?.auth.getSession())?.data.session?.access_token;
  if (!token) return null;
  const res = await fetch("/api/sessions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify({ id: s.id, config: s.config, seed: s.seed, answers: s.answers }),
  });
  if (!res.ok) throw new Error("sync");
  return ((await res.json()) as { now: number }).now;
}
