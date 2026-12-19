export type HatId = "none" | "cap" | "phones" | "crown" | "halo" | "wizard";
export type ColorId = "blue" | "coral" | "green" | "purple" | "gold" | "pink" | "teal";

export interface BoLook {
  hat: HatId;
  color: ColorId;
}

const COLOR_HEX: Record<ColorId, string> = {
  blue: "#3d5bff",
  coral: "#ff6b57",
  green: "#1fb57a",
  purple: "#8a5cf6",
  gold: "#e0a800",
  pink: "#ec4899",
  teal: "#0ea5a4",
};

export const DEFAULT_LOOK: BoLook = { hat: "none", color: "blue" };

export function colorHex(id: ColorId): string {
  return COLOR_HEX[id] ?? COLOR_HEX.blue;
}
