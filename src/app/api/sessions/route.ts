import { createClient } from "@supabase/supabase-js";
import { verifySubmission } from "@/features/game-engine/validate";

export async function POST(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY; // server only
  if (!url || !secret) return Response.json({ error: "backend_not_configured" }, { status: 503 });

  const token = request.headers.get("authorization")?.replace("Bearer ", "");
  const admin = createClient(url, secret, { auth: { persistSession: false } });
  const user = token ? (await admin.auth.getUser(token)).data.user : null;
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401 });

  const verified = verifySubmission(await request.json().catch(() => null));
  if (!verified) return Response.json({ error: "invalid_session" }, { status: 400 });

  const { id, seed, config, result } = verified;
  const { error } = await admin.from("game_sessions").insert({
    id, user_id: user.id, seed, mode: config.mode, difficulty: config.difficulty, continent: config.continent ?? "",
    correct: result.correct, total: result.total, xp: result.xp,
    countries: result.correctQuestions.flatMap((q) => (q.countryId ? [q.countryId] : [])),
  });
  // 23505 = already recorded: report success so retries are harmless and nothing is counted twice.
  if (error && error.code !== "23505") return Response.json({ error: "database" }, { status: 500 });
  return Response.json({ now: Date.now(), xp: result.xp });
}
