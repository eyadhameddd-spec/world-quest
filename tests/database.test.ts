// Runs the real migration in an in-process Postgres with a minimal stand-in for Supabase's auth schema.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";

const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";
const db = new PGlite();
const as = async (user: string, sql: string) => {
  await db.exec(`reset role; select set_config('app.uid', '${user}', false); set role authenticated;`);
  try {
    return await db.query(sql);
  } finally {
    await db.exec("reset role");
  }
};

beforeAll(async () => {
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth; create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.uid', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated;
    insert into auth.users values ('${A}'), ('${B}');
  `);
  await db.exec(readFileSync("supabase/migrations/0001_init.sql", "utf8"));
  await as(A, `insert into profiles (user_id, username) values ('${A}', 'Alaa')`);
  await db.exec(`insert into game_sessions (id, user_id, seed, mode, difficulty, correct, total, xp, countries)
    values (gen_random_uuid(), '${A}', 1, 'flags', 'easy', 2, 10, 200, '{eg,jo}'), (gen_random_uuid(), '${A}', 2, 'flags', 'easy', 1, 10, 100, '{eg}')`);
}, 60_000);

describe("row level security", () => {
  it("hides other players' saves and sessions", async () => {
    expect((await as(B, "select * from profiles")).rows).toHaveLength(0);
    expect((await as(B, "select * from game_sessions")).rows).toHaveLength(0);
  });
  it("blocks writing for someone else and writing scores at all", async () => {
    await expect(as(B, `insert into profiles (user_id) values ('${A}')`)).rejects.toThrow();
    await expect(as(B, `insert into game_sessions (id, user_id, seed, mode, difficulty, correct, total, xp) values (gen_random_uuid(), '${B}', 1, 'flags', 'easy', 1, 1, 100)`)).rejects.toThrow();
  });
  it("aggregates the leaderboard from validated sessions", async () => {
    const rows = (await as(B, "select username, xp::int, countries::int from leaderboard('week')")).rows;
    expect(rows).toEqual([{ username: "Alaa", xp: 300, countries: 2 }]);
  });
});
