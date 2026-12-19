// Turns data/old-words.csv into exports/words-for-ai.json: one entry per unit, with the plain word list.
// The file is sent to an AI model together with docs/ai-import-prompt.md to get back import-ready JSON.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  const input = text.replace(/^\uFEFF/, "");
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
  if (cell !== "" || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

const [header, ...rows] = parseCsv(readFileSync("data/old-words.csv", "utf8"));
const column = (name) => header.indexOf(name);
const units = new Map();
for (const row of rows) {
  const id = row[column("unit")];
  if (!units.has(id)) {
    units.set(id, { unit_id: id, level: row[column("level")], title_ar: row[column("unit_title_ar")], title_en: row[column("unit_title_en")], words: [] });
  }
  units.get(id).words.push({ term: row[column("word")], pos: row[column("pos")], meaning_ar: row[column("meaning_ar")] });
}

mkdirSync("exports", { recursive: true });
const all = [...units.values()];
writeFileSync("exports/words-for-ai.json", `${JSON.stringify(all, null, 1)}\n`);
console.log(`${all.length} units, ${all.reduce((sum, unit) => sum + unit.words.length, 0)} words -> exports/words-for-ai.json`);
