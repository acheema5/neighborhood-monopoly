import type { Business } from "./types";

export type BrandBusiness = Pick<Business, "id" | "name" | "category" | "categoryGroup">;

/** FNV-1a — small, stable hash so every business always draws the same way. */
export function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

export type LogoShape = "circle" | "squircle" | "arch" | "seal";
export type LogoType = "serif-italic" | "serif" | "sans-bold" | "sans-wide";

export interface Brand {
  bg: string;
  fg: string;
  shape: LogoShape;
  type: LogoType;
  mark: string;
}

// Hand-picked pairs that read like real shop branding (all pass contrast for the monogram).
const PALETTES: Array<[string, string]> = [
  ["#1f3a2e", "#f3e6c8"],
  ["#b8432f", "#fff4e6"],
  ["#f2d57e", "#2a2118"],
  ["#22344f", "#f1e3c6"],
  ["#f3ebdc", "#7a2e22"],
  ["#5b2a4a", "#f6d9c9"],
  ["#232323", "#e9c46a"],
  ["#e6def2", "#43306b"],
  ["#d6e8d4", "#1f5135"],
  ["#c96f3b", "#fffaf0"],
  ["#0f5c6e", "#f7e7c4"],
  ["#f4c7b8", "#6a1e1e"],
  ["#2f2a5a", "#f3c9a0"],
  ["#e8433a", "#fff"],
];

const SHAPES: LogoShape[] = ["circle", "squircle", "arch", "seal"];
const TYPES: LogoType[] = ["serif-italic", "serif", "sans-bold", "sans-wide"];
const SKIP_WORDS = new Set(["the", "of", "and", "nyc", "new", "york", "co", "shop", "cafe", "café"]);

function monogram(name: string) {
  const words = name
    .replace(/[’'`.]/g, "")
    .split(/[\s&/-]+/)
    .filter(Boolean);
  const meaningful = words.filter((w) => !SKIP_WORDS.has(w.toLowerCase()));
  const picked = (meaningful.length ? meaningful : words).slice(0, 2);
  return picked.map((w) => w.charAt(0).toUpperCase()).join("");
}

export function brandFor(business: BrandBusiness): Brand {
  const h = hash(business.name);
  const [bg, fg] = PALETTES[h % PALETTES.length];
  return {
    bg,
    fg,
    shape: SHAPES[(h >>> 5) % SHAPES.length],
    type: TYPES[(h >>> 9) % TYPES.length],
    mark: monogram(business.name),
  };
}
