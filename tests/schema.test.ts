import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

// A tiny stand-in for the parts of Supabase the schema depends on.
const SUPABASE_STUB = `
  create schema if not exists auth;
  create table auth.users (id uuid primary key default gen_random_uuid(), email text, raw_user_meta_data jsonb default '{}'::jsonb);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin;
`;

let db: PGlite;

async function actAs(userId: string | null) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${userId ?? ""}', false);`);
  if (userId) await db.exec("set role authenticated;");
}

async function newUser(email: string, name = "", grade: number | null = 3): Promise<string> {
  await db.exec("reset role;");
  const result = await db.query<{ id: string }>(
    `insert into auth.users (email, raw_user_meta_data) values ($1, $2::jsonb) returning id`,
    [email, JSON.stringify(name ? { full_name: name } : {})],
  );
  if (grade) await db.query("update public.profiles set grade = $1 where id = $2", [grade, result.rows[0].id]);
  return result.rows[0].id;
}

beforeAll(async () => {
  db = new PGlite();
  await db.exec(SUPABASE_STUB);
  await db.exec(readFileSync("supabase/schema.sql", "utf8"));
  await db.exec(readFileSync("supabase/seed-words.sql", "utf8"));
  await db.exec(`
    insert into public.units (id, track, grade, term, title_ar, title_en, sort) values
      ('g3-u1', 'curriculum', 3, 1, 'وحدة تالتة', 'Unit 1', 1),
      ('g2-u1', 'curriculum', 2, 1, 'وحدة تانية', 'Unit 1', 1);
    insert into public.lessons (id, unit_id, title_ar, sort) values ('g3-u1-l1', 'g3-u1', 'درس', 1);
    insert into public.words (unit_id, lesson_id, sort, term, meaning_ar, status) values
      ('g3-u1', 'g3-u1-l1', 1, 'alpha', 'ألفا', 'published'),
      ('g3-u1', null, 2, 'beta', 'بيتا', 'draft'),
      ('g2-u1', null, 1, 'gamma', 'جاما', 'published');
  `);
});

describe("schema and seed", () => {
  it("loads every seeded word as a draft in the remedial track", async () => {
    const result = await db.query<{ status: string; count: string }>("select w.status, count(*)::text as count from public.words w join public.units u on u.id = w.unit_id where u.track = 'remedial' group by w.status");
    expect(result.rows).toEqual([{ status: "draft", count: "2323" }]);
  });

  it("is safe to run the schema twice", async () => {
    await db.exec(readFileSync("supabase/schema.sql", "utf8"));
  });

  it("migrations can be run on a project that already has the columns", async () => {
    await db.exec(readFileSync("supabase/migrations/002-word-enrichment.sql", "utf8"));
    await db.exec(readFileSync("supabase/migrations/003-curriculum.sql", "utf8"));
  });

  it("creates a profile automatically for a new user", async () => {
    const id = await newUser("a@example.com", "منى أحمد");
    const profile = await db.query<{ display_name: string; role: string }>("select display_name, role from public.profiles where id = $1", [id]);
    expect(profile.rows[0]).toEqual({ display_name: "منى أحمد", role: "student" });
  });
});

describe("row level security", () => {
  it("a student sees only published curriculum words of their own grade", async () => {
    const third = await newUser("s1@example.com", "", 3);
    const second = await newUser("s1b@example.com", "", 2);
    const none = await newUser("s1c@example.com", "", null);
    await actAs(third);
    expect((await db.query<{ term: string }>("select term from public.words order by term")).rows.map((row) => row.term)).toEqual(["alpha"]);
    await actAs(second);
    expect((await db.query<{ term: string }>("select term from public.words order by term")).rows.map((row) => row.term)).toEqual(["gamma"]);
    await actAs(none);
    expect((await db.query("select term from public.words")).rows).toHaveLength(0);
  });

  it("remedial words stay hidden from students even when published", async () => {
    const student = await newUser("s1d@example.com", "", 3);
    await db.exec("reset role; update public.words set status = 'published' where unit_id = 'a1-01';");
    await actAs(student);
    const hidden = await db.query("select 1 from public.words where unit_id = 'a1-01'");
    expect(hidden.rows).toHaveLength(0);
  });

  it("the admin sees every word", async () => {
    const admin = await newUser("admin@example.com", "", 3);
    await db.exec(`reset role; update public.profiles set role = 'admin' where id = '${admin}';`);
    await actAs(admin);
    const all = await db.query<{ count: string }>("select count(*)::text as count from public.words");
    expect(Number(all.rows[0].count)).toBeGreaterThan(2000);
  });

  it("students cannot write to any table", async () => {
    const student = await newUser("s2@example.com");
    await actAs(student);
    await expect(db.exec("update public.profiles set role = 'admin'")).rejects.toThrow();
    await expect(db.exec(`insert into public.point_events (user_id, points, reason, day) values ('${student}', 999, 'cheat', now()::date)`)).rejects.toThrow();
    await expect(db.exec("update public.words set status = 'published'")).rejects.toThrow();
  });

  it("students read only their own progress", async () => {
    const first = await newUser("s3@example.com");
    const second = await newUser("s4@example.com");
    await db.exec(`reset role; insert into public.point_events (user_id, points, reason, ref, day) values ('${first}', 10, 'x', 'r1', now()::date), ('${second}', 5, 'x', 'r2', now()::date);`);
    await actAs(first);
    const mine = await db.query<{ user_id: string }>("select user_id from public.point_events");
    expect(mine.rows.every((row) => row.user_id === first)).toBe(true);
    expect(mine.rows.length).toBe(1);
  });

  it("parent phone numbers are hidden from students and visible to the admin", async () => {
    const student = await newUser("s5@example.com");
    const admin = await newUser("admin@example.com");
    await db.exec(`reset role; update public.profiles set role = 'admin' where id = '${admin}'; insert into public.parent_contacts (user_id, phone) values ('${student}', '+201001234567');`);
    await actAs(student);
    expect((await db.query("select * from public.parent_contacts")).rows).toHaveLength(0);
    await actAs(admin);
    expect((await db.query("select * from public.parent_contacts")).rows.length).toBeGreaterThan(0);
  });

  it("rejects malformed parent phone numbers", async () => {
    const student = await newUser("s6@example.com");
    await db.exec("reset role;");
    await expect(db.exec(`insert into public.parent_contacts (user_id, phone) values ('${student}', 'call me maybe')`)).rejects.toThrow();
  });

  it("awards each exercise on each word once per day", async () => {
    const student = await newUser("s7@example.com");
    await db.exec(`reset role; insert into public.point_events (user_id, points, reason, ref, day) values ('${student}', 10, 'ar2en', 'ar2en:w1', now()::date);`);
    await expect(db.exec(`insert into public.point_events (user_id, points, reason, ref, day) values ('${student}', 10, 'ar2en', 'ar2en:w1', now()::date)`)).rejects.toThrow();
  });
});

describe("leaderboard", () => {
  it("ranks students by points, hides opted-out students and flags the caller", async () => {
    await db.exec("reset role; delete from public.point_events;");
    const high = await newUser("l1@example.com", "الأولى");
    const low = await newUser("l2@example.com", "الثاني");
    const hidden = await newUser("l3@example.com", "مخفي");
    await db.exec(`
      update public.profiles set hidden_from_ranking = true where id = '${hidden}';
      insert into public.point_events (user_id, points, reason, ref, day) values
        ('${high}', 50, 'x', 'a', now()::date),
        ('${low}', 20, 'x', 'b', now()::date),
        ('${hidden}', 500, 'x', 'c', now()::date);
    `);
    await actAs(low);
    const board = await db.query<{ place: string; display_name: string; points: string; is_me: boolean }>("select * from public.leaderboard('all')");
    expect(board.rows.map((row) => row.display_name)).toEqual(["الأولى", "الثاني"]);
    expect(board.rows.map((row) => row.is_me)).toEqual([false, true]);
    expect(Number(board.rows[0].points)).toBe(50);
  });

  it("the weekly board ignores points from before the current week", async () => {
    await db.exec("reset role; delete from public.point_events;");
    const student = await newUser("l4@example.com", "قديم");
    await db.exec(`insert into public.point_events (user_id, points, reason, ref, day) values ('${student}', 40, 'x', 'old', (now() - interval '40 days')::date);`);
    await actAs(student);
    expect((await db.query("select * from public.leaderboard('week')")).rows).toHaveLength(0);
    expect((await db.query("select * from public.leaderboard('all')")).rows).toHaveLength(1);
  });

  it("only shows students of the caller's own grade", async () => {
    await db.exec("reset role; delete from public.point_events;");
    const mine = await newUser("g1@example.com", "تالتة", 3);
    const other = await newUser("g2@example.com", "تانية", 2);
    await db.exec(`insert into public.point_events (user_id, points, reason, ref, day) values ('${mine}', 10, 'x', 'a', now()::date), ('${other}', 99, 'x', 'b', now()::date);`);
    await actAs(mine);
    expect((await db.query<{ display_name: string }>("select display_name from public.leaderboard('all')")).rows.map((row) => row.display_name)).toEqual(["تالتة"]);
    await actAs(other);
    expect((await db.query<{ display_name: string }>("select display_name from public.leaderboard('all')")).rows.map((row) => row.display_name)).toEqual(["تانية"]);
  });

  it("an account without a grade gets an empty board", async () => {
    const lonely = await newUser("g3@example.com", "بلا صف", null);
    await actAs(lonely);
    expect((await db.query("select * from public.leaderboard('all')")).rows).toHaveLength(0);
  });

  it("anonymous visitors cannot call it", async () => {
    await db.exec("reset role; set role anon;");
    await expect(db.query("select * from public.leaderboard('all')")).rejects.toThrow();
    await db.exec("reset role;");
  });
});

describe("word enrichment columns", () => {
  it("defaults to empty hook data and lets the server role write it", async () => {
    await db.exec("reset role;");
    const row = await db.query<{ synonyms: string[]; extra_examples: unknown; memory_hook: string | null }>(
      "select synonyms, extra_examples, memory_hook from public.words limit 1",
    );
    expect(row.rows[0].synonyms).toEqual([]);
    expect(row.rows[0].extra_examples).toEqual([]);
    expect(row.rows[0].memory_hook).toBeNull();
    await db.exec("set role service_role;");
    await db.exec("update public.words set memory_hook = 'x', synonyms = array['a'] where id = (select id from public.words limit 1)");
    await db.exec("reset role;");
  });
});

describe("curriculum structure", () => {
  it("requires a grade and term for curriculum units and a level for remedial ones", async () => {
    await db.exec("reset role;");
    await expect(db.exec("insert into public.units (id, track, title_ar, title_en) values ('bad1', 'curriculum', 'x', 'x')")).rejects.toThrow();
    await expect(db.exec("insert into public.units (id, track, grade, term, title_ar, title_en) values ('bad2', 'remedial', 3, 1, 'x', 'x')")).rejects.toThrow();
    await expect(db.exec("insert into public.units (id, track, grade, term, title_ar, title_en) values ('bad3', 'curriculum', 4, 1, 'x', 'x')")).rejects.toThrow();
    await db.exec("insert into public.units (id, track, level, title_ar, title_en) values ('ok1', 'remedial', 'A1', 'x', 'x')");
  });

  it("deleting a lesson keeps its words, deleting a unit removes lessons and words", async () => {
    await db.exec("reset role;");
    await db.exec("delete from public.lessons where id = 'g3-u1-l1'");
    const kept = await db.query("select 1 from public.words where term = 'alpha'");
    expect(kept.rows).toHaveLength(1);
    await db.exec("delete from public.units where id = 'g2-u1'");
    expect((await db.query("select 1 from public.words where term = 'gamma'")).rows).toHaveLength(0);
  });

  it("deleting a unit clears the unit a student had chosen", async () => {
    const student = await newUser("pick@example.com", "", 3);
    await db.exec(`reset role; insert into public.units (id, track, grade, term, title_ar, title_en) values ('tmp-u', 'curriculum', 3, 2, 't', 't'); update public.profiles set current_unit = 'tmp-u' where id = '${student}';`);
    await db.exec("delete from public.units where id = 'tmp-u'");
    const row = await db.query<{ current_unit: string | null }>("select current_unit from public.profiles where id = $1", [student]);
    expect(row.rows[0].current_unit).toBeNull();
  });
});
