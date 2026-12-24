const COLORS = ["#3d5fc4", "#15803d", "#b45309", "#7c3aed", "#be123c", "#0e7490"];

/** A circle with the first letter of the name. The color comes from the name, so the same person always looks the same. */
export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  const letter = Array.from(name.trim())[0] ?? "؟";
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return (
    <span
      aria-hidden="true"
      className="grid shrink-0 place-items-center rounded-full font-black text-white"
      style={{ width: size, height: size, background: COLORS[hash % COLORS.length], fontSize: size * 0.42 }}
    >
      {letter}
    </span>
  );
}
