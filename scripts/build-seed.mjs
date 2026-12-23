// Builds supabase/seed-words.sql from data/old-words.csv.
// Every word is inserted as a draft: nothing reaches students until it is reviewed and published
// from the admin dashboard.
import { readFileSync, writeFileSync } from "node:fs";

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  const input = text.replace(/^﻿/, "");
  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    if (quoted) {
      if (char === '"' && input[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && input[index + 1] === "\n") index += 1;
      row.push(cell);
      if (row.some((value) => value !== "")) rows.push(row);
      row = [];
      cell = "";
    } else cell += char;
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

const quote = (value) => (value ? `'${value.replaceAll("'", "''")}'` : "null");

const [header, ...rows] = parseCsv(readFileSync("data/old-words.csv", "utf8"));
const col = Object.fromEntries(header.map((name, index) => [name, index]));

const units = new Map();
const words = [];
const seen = new Set();
for (const row of rows) {
  const unitId = row[col.unit];
  const term = row[col.word].trim();
  if (!unitId || !term) continue;
  const key = `${unitId}|${term.toLowerCase()}`;
  if (seen.has(key)) continue;
  seen.add(key);
  if (!units.has(unitId)) {
    units.set(unitId, { level: row[col.level], titleAr: row[col.unit_title_ar], titleEn: row[col.unit_title_en], sort: units.size + 1 });
  }
  words.push({ unitId, term, pos: row[col.pos] || "noun", meaning: row[col.meaning_ar].trim(), exampleEn: row[col.example_en], exampleAr: row[col.example_ar] });
}

const lines = ["-- Built by scripts/build-seed.mjs. Every word is a draft until published from the admin dashboard.", "begin;"];
for (const [id, unit] of units) {
  lines.push(
    `insert into public.units (id, track, level, title_ar, title_en, sort) values (${quote(id)}, 'remedial', ${quote(unit.level)}, ${quote(unit.titleAr)}, ${quote(unit.titleEn)}, ${unit.sort}) on conflict (id) do nothing;`,
  );
}
for (let start = 0; start < words.length; start += 200) {
  const batch = words.slice(start, start + 200).map(
    (word) => `(${quote(word.unitId)}, ${quote(word.term)}, ${quote(word.pos)}, ${quote(word.meaning)}, ${quote(word.exampleEn)}, ${quote(word.exampleAr)}, 'draft')`,
  );
  lines.push(
    `insert into public.words (unit_id, term, pos, meaning_ar, example_en, example_ar, status) values\n${batch.join(",\n")}\non conflict (unit_id, term) do nothing;`,
  );
}
lines.push("commit;");
writeFileSync("supabase/seed-words.sql", `${lines.join("\n")}\n`);
console.log(`${units.size} units, ${words.length} words -> supabase/seed-words.sql`);
