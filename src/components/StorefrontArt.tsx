import type { ReactNode } from "react";
import type { CategoryGroup } from "../data/types";
import { brandFor, hash } from "../data/brand";
import type { Brand, BrandBusiness } from "../data/brand";
import { LogoContent } from "./BusinessLogo";

interface StorefrontArtProps {
  business: BrandBusiness;
  className?: string;
  /** Thumbnails show the shop's logo on its sign instead of the (unreadable) name. */
  hideSign?: boolean;
}

type Building = "walkup" | "brownstone" | "castiron" | "modern" | "deli";
type Display = "coffee" | "bakery" | "food" | "bar" | "books" | "music" | "fashion" | "gifts" | "show";

const SKY: Record<CategoryGroup, string> = {
  "Food & Drink": "#f4e4d4",
  Culture: "#dde6ef",
  Fashion: "#ebe0ee",
};

const BUILDINGS: Record<CategoryGroup, Building[]> = {
  "Food & Drink": ["walkup", "brownstone", "deli", "castiron", "modern", "walkup"],
  Culture: ["walkup", "brownstone", "castiron", "modern"],
  Fashion: ["castiron", "modern", "walkup", "brownstone"],
};

const DISPLAY_BY_CATEGORY: Record<string, Display> = {
  Coffee: "coffee",
  "Coffee & Bakery": "coffee",
  Bakery: "bakery",
  "Ice Cream": "bakery",
  Dessert: "bakery",
  Bar: "bar",
  Books: "books",
  Music: "music",
  Vintage: "fashion",
  Fashion: "fashion",
  "Plants & Gifts": "gifts",
  Gifts: "gifts",
  Comedy: "show",
  Theater: "show",
  Museum: "show",
};

const BRICK = [
  { wall: "#a9553f", trim: "#7f3c2b" },
  { wall: "#b5654a", trim: "#843f2c" },
  { wall: "#8f4a3a", trim: "#62301f" },
  { wall: "#c98f82", trim: "#9e675b" },
];
const BROWNSTONE = [
  { wall: "#86553f", trim: "#5e3a2a" },
  { wall: "#7a4a3a", trim: "#53301f" },
  { wall: "#9a6a4f", trim: "#6b4532" },
];
const PAINTED = [
  { wall: "#e6d8bf", trim: "#bda98a" },
  { wall: "#c7d0c4", trim: "#93a294" },
  { wall: "#9fb1bf", trim: "#6f8396" },
  { wall: "#e9e1cf", trim: "#c2b392" },
  { wall: "#d7b8a0", trim: "#a98468" },
];
const MODERN = [
  { wall: "#2a2d2b", trim: "#151716" },
  { wall: "#f1eee8", trim: "#cfc9bd" },
  { wall: "#3f4a44", trim: "#262e2a" },
  { wall: "#d8d2c6", trim: "#aaa292" },
];
const ITEM_COLORS = ["#b85a35", "#2f6b4f", "#d39b2a", "#34557d", "#7a4f8a", "#c98f82", "#1f2a24", "#e8c27a"];

/* ---------- Window displays (drawn in a 100×60 box) ---------- */

function DisplayItems({ kind, seed }: { kind: Display; seed: number }) {
  const color = (i: number) => ITEM_COLORS[(seed + i * 3) % ITEM_COLORS.length];
  const lamp = (x: number) => (
    <g key={`lamp-${x}`}>
      <line x1={x} y1="0" x2={x} y2="9" stroke="#2a2a2a" strokeWidth="0.8" />
      <path d={`M${x - 5} 13 A5 5 0 0 1 ${x + 5} 13 Z`} fill="#2a2a2a" />
      <circle cx={x} cy="15" r="6" fill="#ffd98a" opacity="0.35" />
    </g>
  );

  switch (kind) {
    case "coffee":
      return (
        <>
          <rect x="8" y="6" width="30" height="14" rx="1" fill="#2a2f2b" />
          {[10, 13, 16].map((y) => (
            <line key={y} x1="12" y1={y} x2="32" y2={y} stroke="#e9e0c9" strokeWidth="0.8" opacity="0.7" />
          ))}
          <rect x="0" y="40" width="100" height="20" fill="#9b6a3c" />
          <rect x="0" y="38" width="100" height="3" fill="#7c5230" />
          <rect x="60" y="22" width="26" height="16" rx="2" fill="#c3c3be" />
          <rect x="63" y="25" width="20" height="5" rx="1" fill="#6f6f6a" />
          <rect x="70" y="32" width="2" height="6" fill="#4a4a47" />
          {[14, 24, 34].map((x, i) => (
            <g key={x}>
              <rect x={x} y="31" width="7" height="7" rx="1.5" fill={i === 1 ? color(1) : "#fbf7ee"} />
              <path d={`M${x + 7} 33 h2 a1.5 1.5 0 0 1 0 3 h-2`} fill="none" stroke="#fbf7ee" strokeWidth="1" />
            </g>
          ))}
          {lamp(50)}
        </>
      );
    case "bakery":
      return (
        <>
          <rect x="0" y="40" width="100" height="20" fill="#e6d3ad" />
          <rect x="0" y="38" width="100" height="2.5" fill="#fff" opacity="0.8" />
          {[18, 50, 82].map((x, i) => (
            <g key={x}>
              <rect x={x - 1} y="30" width="2" height="8" fill="#d9d4c8" />
              <rect x={x - 9} y="29" width="18" height="2" rx="1" fill="#d9d4c8" />
              <rect x={x - 8} y={21 - i * 2} width="16" height={8 + i * 2} rx="2" fill={["#f2c1c8", "#7a4a36", "#f6e3b4"][i]} />
              <rect x={x - 8} y={23 - i * 2} width="16" height="2" fill="#fff" opacity="0.7" />
              <circle cx={x} cy={19 - i * 2} r="2" fill="#c0392b" />
            </g>
          ))}
          {lamp(34)}
          {lamp(66)}
        </>
      );
    case "food":
      return (
        <>
          <rect x="40" y="4" width="20" height="14" rx="1" fill={color(0)} opacity="0.8" />
          <rect x="43" y="7" width="14" height="8" fill="#fbf4e6" opacity="0.6" />
          <rect x="0" y="52" width="100" height="8" fill="#d6c3a2" />
          {[22, 78].map((x) => (
            <g key={x}>
              {lamp(x)}
              <rect x={x - 12} y="38" width="24" height="3" rx="1" fill="#6b4a36" />
              <rect x={x - 1} y="41" width="2" height="11" fill="#6b4a36" />
              <rect x={x - 7} y="34" width="5" height="4" rx="1" fill="#fbf7ee" />
              <rect x={x + 3} y="35" width="2" height="3" fill={color(2)} />
              <rect x={x - 20} y="36" width="5" height="16" rx="1" fill={color(1)} opacity="0.9" />
              <rect x={x + 15} y="36" width="5" height="16" rx="1" fill={color(1)} opacity="0.9" />
            </g>
          ))}
        </>
      );
    case "bar":
      return (
        <>
          <rect x="0" y="0" width="100" height="60" fill="#3a2a20" opacity="0.25" />
          {[16, 32].map((y) => (
            <g key={y}>
              <rect x="6" y={y} width="88" height="2" fill="#6b4a36" />
              {Array.from({ length: 11 }, (_, i) => (
                <rect key={i} x={9 + i * 8} y={y - 10 + (i % 3)} width="4" height={10 - (i % 3)} rx="1.5" fill={color(i)} />
              ))}
            </g>
          ))}
          <rect x="0" y="42" width="100" height="18" fill="#5a3a26" />
          <rect x="0" y="40" width="100" height="3" fill="#8a5e3c" />
          {lamp(50)}
        </>
      );
    case "books":
      return (
        <>
          {[18, 38, 58].map((y, row) => (
            <g key={y}>
              <rect x="0" y={y} width="100" height="2" fill="#7c5230" />
              {Array.from({ length: 16 }, (_, i) => {
                const w = 3 + ((seed + i * 7 + row) % 3);
                const x = 2 + i * 6.1;
                const hgt = 11 + ((seed + i * 5 + row * 3) % 6);
                return <rect key={i} x={x} y={y - hgt} width={w} height={hgt} fill={color(i + row)} />;
              })}
            </g>
          ))}
        </>
      );
    case "music":
      return (
        <>
          <rect x="0" y="46" width="100" height="14" fill="#5a4636" />
          {[0, 1].map((row) =>
            Array.from({ length: 5 }, (_, i) => {
              const x = 4 + i * 19;
              const y = 6 + row * 20;
              return (
                <g key={`${row}-${i}`}>
                  <circle cx={x + 13} cy={y + 8} r="7" fill="#1b1b1b" />
                  <circle cx={x + 13} cy={y + 8} r="2" fill={color(i + row + 2)} />
                  <rect x={x} y={y} width="16" height="16" fill={color(i + row * 2)} />
                  <circle cx={x + 8} cy={y + 8} r={3 + ((i + row) % 3)} fill="#fbf4e6" opacity="0.55" />
                </g>
              );
            }),
          )}
        </>
      );
    case "fashion":
      return (
        <>
          <line x1="6" y1="9" x2="94" y2="9" stroke="#3b3b3b" strokeWidth="1.4" />
          {Array.from({ length: 7 }, (_, i) => {
            const x = 12 + i * 12.5;
            const len = 22 + ((seed + i * 5) % 14);
            return (
              <g key={i}>
                <path d={`M${x} 9 v2 l-4 3 h8 Z`} fill="none" stroke="#3b3b3b" strokeWidth="0.8" />
                <path d={`M${x - 5} 14 h10 l2 ${len} h-14 Z`} fill={color(i)} />
              </g>
            );
          })}
          <rect x="0" y="56" width="100" height="4" fill="#cdbfa6" />
        </>
      );
    case "gifts":
      return (
        <>
          {[24, 44].map((y) => (
            <rect key={y} x="4" y={y} width="92" height="2" fill="#7c5230" />
          ))}
          {Array.from({ length: 6 }, (_, i) => {
            const x = 10 + i * 16;
            const y = i % 2 ? 44 : 24;
            return (
              <g key={i}>
                <path d={`M${x - 5} ${y} l1 -7 h8 l1 7 Z`} fill={color(i)} />
                <circle cx={x} cy={y - 11} r="6" fill="#4f7a58" />
                <circle cx={x - 3} cy={y - 8} r="4" fill="#6a9a70" />
              </g>
            );
          })}
          <rect x="0" y="52" width="100" height="8" fill="#d6c3a2" />
        </>
      );
    case "show":
      return (
        <>
          <rect x="0" y="0" width="100" height="60" fill="#1d1d24" opacity="0.85" />
          {[14, 50, 86].map((x, i) => (
            <g key={x}>
              <rect x={x - 13} y="8" width="26" height="38" fill="#d8b25a" />
              <rect x={x - 11} y="10" width="22" height="34" fill={color(i + 1)} />
              <circle cx={x} cy="22" r="6" fill="#fbf4e6" opacity="0.8" />
              <rect x={x - 7} y="33" width="14" height="2" fill="#fbf4e6" />
              <rect x={x - 5} y="37" width="10" height="2" fill="#fbf4e6" opacity="0.7" />
            </g>
          ))}
          {Array.from({ length: 12 }, (_, i) => (
            <circle key={i} cx={4 + i * 8.4} cy="54" r="1.8" fill="#ffe08a" />
          ))}
        </>
      );
  }
}

/** A shop window with its interior; `x,y,w,h` is the glass area in building coordinates. */
function ShopWindow({ x, y, w, h, kind, seed, frame = "#2a3530" }: { x: number; y: number; w: number; h: number; kind: Display; seed: number; frame?: string }) {
  return (
    <g>
      <rect x={x - 4} y={y - 4} width={w + 8} height={h + 8} rx="3" fill={frame} />
      <rect x={x} y={y} width={w} height={h} fill="#f6ecd6" />
      <svg x={x} y={y} width={w} height={h} viewBox="0 0 100 60" preserveAspectRatio="xMidYMax meet">
        <DisplayItems kind={kind} seed={seed} />
      </svg>
      <path d={`M${x + w * 0.08} ${y + h} L${x + w * 0.32} ${y} H${x + w * 0.42} L${x + w * 0.18} ${y + h} Z`} fill="#fff" opacity="0.22" />
    </g>
  );
}

function Logo({ brand, cx, cy, size }: { brand: Brand; cx: number; cy: number; size: number }) {
  return (
    <svg x={cx - size / 2} y={cy - size / 2} width={size} height={size} viewBox="0 0 100 100">
      <LogoContent brand={brand} />
    </svg>
  );
}

function Door({ x, y, h = 76, glass = "#f7efd9", color = "#2a3530", brand }: { x: number; y: number; h?: number; glass?: string; color?: string; brand?: Brand }) {
  return (
    <g>
      <rect x={x} y={y} width="52" height={h} rx="3" fill={color} />
      <rect x={x + 6} y={y + 6} width="40" height={h * 0.45} rx="2" fill={glass} opacity="0.9" />
      {brand && <Logo brand={brand} cx={x + 26} cy={y + 6 + h * 0.225} size={20} />}
      <circle cx={x + 42} cy={y + h * 0.68} r="2.6" fill="#e0b85a" />
    </g>
  );
}

function SignText({ text, x, y, maxWidth, color, font = "serif", size = 22 }: { text: string; x: number; y: number; maxWidth: number; color: string; font?: "serif" | "sans"; size?: number }) {
  const fitted = Math.min(size, Math.max(10, maxWidth / (text.length * (font === "sans" ? 0.68 : 0.56))));
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      dominantBaseline="central"
      fontFamily={font === "serif" ? "Fraunces, Georgia, serif" : "Inter, system-ui, sans-serif"}
      fontStyle={font === "serif" ? "italic" : "normal"}
      fontWeight={font === "serif" ? 600 : 800}
      letterSpacing={font === "sans" ? 1 : 0}
      fontSize={fitted}
      fill={color}
    >
      {font === "sans" ? text.toUpperCase() : text}
    </text>
  );
}

/** A deterministic, illustrated NYC storefront: building type, colors and window display vary per business. */
export function StorefrontArt({ business, className, hideSign = false }: StorefrontArtProps) {
  const h = hash(business.id);
  const brand = brandFor(business);
  const group = business.categoryGroup;
  const building = BUILDINGS[group][h % BUILDINGS[group].length];
  const display: Display = DISPLAY_BY_CATEGORY[business.category] ?? (group === "Food & Drink" ? "food" : "gifts");
  const name = business.name.length > 26 ? `${business.name.slice(0, 24).trimEnd()}…` : business.name;
  const flip = (h >>> 20) % 2 === 0;
  const left = PAINTED[(h >>> 4) % PAINTED.length];
  const right = BRICK[(h >>> 8) % BRICK.length];

  let body: ReactNode;
  if (building === "walkup") body = <Walkup h={h} brand={brand} name={name} hideSign={hideSign} display={display} flip={flip} />;
  else if (building === "brownstone") body = <Brownstone h={h} brand={brand} display={display} flip={flip} />;
  else if (building === "castiron") body = <CastIron h={h} brand={brand} name={name} hideSign={hideSign} display={display} />;
  else if (building === "modern") body = <Modern h={h} brand={brand} name={name} hideSign={hideSign} display={display} />;
  else body = <Deli h={h} brand={brand} name={name} hideSign={hideSign} display={display} flip={flip} />;

  return (
    <svg
      className={`storefront-art${className ? ` ${className}` : ""}`}
      viewBox="0 0 400 260"
      preserveAspectRatio="xMidYMax slice"
      role="img"
      aria-label={`${business.name} storefront`}
    >
      <rect width="400" height="260" fill={SKY[group]} />
      <circle cx={flip ? 352 : 48} cy="30" r="15" fill="#fff" opacity="0.55" />
      <rect x="-10" y={46 + (h % 30)} width="82" height="220" fill={left.wall} opacity="0.6" />
      <rect x="328" y={30 + ((h >>> 3) % 34)} width="82" height="240" fill={right.wall} opacity="0.6" />
      {[0, 1, 2].map((i) => (
        <g key={i} fill="#fff" opacity="0.32">
          <rect x="8" y={74 + (h % 30) + i * 50} width="20" height="28" rx="2" />
          <rect x="40" y={74 + (h % 30) + i * 50} width="20" height="28" rx="2" />
          <rect x="342" y={58 + ((h >>> 3) % 34) + i * 50} width="20" height="28" rx="2" />
          <rect x="374" y={58 + ((h >>> 3) % 34) + i * 50} width="20" height="28" rx="2" />
        </g>
      ))}
      {body}
      <rect x="0" y="254" width="400" height="6" fill="#cfc8b8" />
    </svg>
  );
}

interface PartProps {
  h: number;
  brand: Brand;
  display: Display;
}

/** Light brand backgrounds would wash out as an awning; use the brand's ink instead. */
const awningColor = (brand: Brand) => (/^#[ef]/i.test(brand.bg) || brand.bg === "#d6e8d4" ? brand.fg : brand.bg);

/* Red-brick walk-up: fire escape, text sign band, scalloped awning. */
function Walkup({ h, brand, name, hideSign, display, flip }: PartProps & { name: string; hideSign: boolean; flip: boolean }) {
  const facade = BRICK[(h >>> 12) % BRICK.length];
  const striped = (h >>> 14) % 2 === 0;
  const windowX = flip ? 160 : 86;
  const doorX = flip ? 92 : 256;
  const scallops = Array.from({ length: 12 }, (_, i) => 80 + i * 24);
  const awning = awningColor(brand);
  return (
    <g>
      <rect x="70" y="16" width="260" height="244" fill={facade.wall} />
      <rect x="64" y="12" width="272" height="12" rx="2" fill={facade.trim} />
      {[96, 176, 256].map((x) => (
        <g key={x}>
          <rect x={x - 22} y="36" width="44" height="56" rx="3" fill={facade.trim} />
          <rect x={x - 18} y="40" width="36" height="48" rx="2" fill="#fbf4e6" />
          <line x1={x} y1="40" x2={x} y2="88" stroke={facade.trim} strokeWidth="2" />
          <rect x={x - 25} y="92" width="50" height="5" rx="1" fill={facade.trim} />
        </g>
      ))}
      {(h >>> 16) % 3 !== 0 && (
        <g stroke="#1f2420" strokeWidth="2.2" fill="none" strokeLinecap="round">
          <line x1="140" y1="98" x2="292" y2="98" />
          <line x1="140" y1="82" x2="292" y2="82" />
          {[140, 166, 192, 218, 244, 270, 292].map((x) => (
            <line key={x} x1={x} y1="82" x2={x} y2="98" />
          ))}
          <line x1="196" y1="98" x2="236" y2="106" />
        </g>
      )}
      <rect x="70" y="106" width="260" height="34" fill={brand.bg} />
      {hideSign ? (
        <Logo brand={brand} cx={200} cy={123} size={30} />
      ) : (
        <SignText text={name} x={200} y={124} maxWidth={230} color={brand.fg} />
      )}
      <path d="M66 140 H334 L344 168 H56 Z" fill={awning} />
      {striped &&
        Array.from({ length: 7 }, (_, i) => (
          <path key={i} d={`M${86 + i * 38} 140 H${105 + i * 38} L${107 + i * 39.5} 168 H${88 + i * 39.5} Z`} fill="#fbf4e6" opacity="0.92" />
        ))}
      <path d={`M56 167 ${scallops.map((x) => `A12 12 0 0 0 ${x} 167`).join(" ")} Z`} fill={awning} />
      <rect x="70" y="170" width="260" height="90" fill={facade.trim} />
      <ShopWindow x={windowX} y={188} w={146} h={58} kind={display} seed={h} />
      <Door x={doorX} y={184} />
    </g>
  );
}

/* Brownstone: arched windows, bracketed cornice, a dome awning and a stoop. */
function Brownstone({ h, brand, display, flip }: PartProps & { flip: boolean }) {
  const facade = BROWNSTONE[(h >>> 12) % BROWNSTONE.length];
  const winX = flip ? 156 : 88;
  const doorX = flip ? 92 : 264;
  const awning = (h >>> 15) % 2 === 0 ? "#1f3a2e" : awningColor(brand);
  return (
    <g>
      <rect x="70" y="18" width="260" height="242" fill={facade.wall} />
      <rect x="62" y="10" width="276" height="14" fill={facade.trim} />
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} x={78 + i * 40} y="24" width="9" height="9" fill={facade.trim} />
      ))}
      {[110, 200, 290].map((x) => (
        <g key={x}>
          <path d={`M${x - 22} 96 V58 A22 22 0 0 1 ${x + 22} 58 V96 Z`} fill={facade.trim} />
          <path d={`M${x - 18} 96 V58 A18 18 0 0 1 ${x + 18} 58 V96 Z`} fill="#fbf4e6" />
          <line x1={x} y1="42" x2={x} y2="96" stroke={facade.trim} strokeWidth="2" />
          <rect x={x - 25} y="96" width="50" height="5" fill={facade.trim} />
        </g>
      ))}
      <rect x="70" y="108" width="260" height="6" fill={facade.trim} />
      <Logo brand={brand} cx={winX + 70} cy={132} size={32} />
      <path d={`M${winX - 6} 166 A76 26 0 0 1 ${winX + 146} 166 Z`} fill={awning} />
      {[0.2, 0.4, 0.6, 0.8].map((t) => (
        <line key={t} x1={winX + 70} y1="141" x2={winX - 6 + t * 152} y2="166" stroke="#000" strokeOpacity="0.18" strokeWidth="1.5" />
      ))}
      <rect x={winX - 6} y="164" width="152" height="7" fill={awning} />
      <rect x={winX - 6} y="170" width="152" height="2" fill="#000" opacity="0.2" />
      <ShopWindow x={winX} y={180} w={140} h={62} kind={display} seed={h} frame="#3a2a20" />
      <path d={`M${doorX} 244 V178 A26 26 0 0 1 ${doorX + 52} 178 V244 Z`} fill="#3a2a20" />
      <path d={`M${doorX + 6} 200 V180 A20 20 0 0 1 ${doorX + 46} 180 V200 Z`} fill="#f7efd9" opacity="0.9" />
      <rect x={doorX + 6} y="206" width="40" height="34" rx="2" fill="#4a3528" />
      <circle cx={doorX + 42} cy="224" r="2.6" fill="#e0b85a" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={doorX - 4 - i * 4} y={244 + i * 3.4} width={60 + i * 8} height="3.6" fill="#b9a487" />
      ))}
    </g>
  );
}

/* Cast-iron loft (SoHo style): tall windows, columns, gold-leaf transom sign. */
function CastIron({ h, brand, name, hideSign, display }: PartProps & { name: string; hideSign: boolean }) {
  const facade = PAINTED[(h >>> 12) % PAINTED.length];
  return (
    <g>
      <rect x="70" y="14" width="260" height="246" fill={facade.wall} />
      <rect x="62" y="8" width="276" height="16" fill={facade.trim} />
      {Array.from({ length: 22 }, (_, i) => (
        <rect key={i} x={66 + i * 12.4} y="24" width="6" height="5" fill={facade.trim} />
      ))}
      {[100, 166, 234, 300].map((x) => (
        <g key={x}>
          <rect x={x - 19} y="38" width="38" height="70" rx="2" fill={facade.trim} />
          <rect x={x - 15} y="42" width="30" height="62" fill="#fbf4e6" />
          <line x1={x - 15} y1="73" x2={x + 15} y2="73" stroke={facade.trim} strokeWidth="2" />
        </g>
      ))}
      {[133, 200, 267].map((x) => (
        <g key={x}>
          <rect x={x - 4} y="34" width="8" height="80" fill={facade.trim} />
          <rect x={x - 7} y="32" width="14" height="5" fill={facade.trim} />
        </g>
      ))}
      <rect x="70" y="114" width="260" height="30" fill="#1d2420" />
      {hideSign ? (
        <Logo brand={brand} cx={200} cy={129} size={26} />
      ) : (
        <SignText text={name} x={200} y={129} maxWidth={230} color="#d8b25a" size={20} />
      )}
      <rect x="70" y="144" width="260" height="116" fill="#1d2420" />
      <ShopWindow x={84} y={156} w={88} h={92} kind={display} seed={h} frame="#1d2420" />
      <ShopWindow x={228} y={156} w={88} h={92} kind={display} seed={h + 3} frame="#1d2420" />
      <Door x={174} y={160} h={94} glass="#e9dfc7" color="#1d2420" brand={brand} />
    </g>
  );
}

/* Modern glass storefront: ribbon window, mounted logo, floor-to-ceiling glass and planters. */
function Modern({ h, brand, name, hideSign, display }: PartProps & { name: string; hideSign: boolean }) {
  const facade = MODERN[(h >>> 12) % MODERN.length];
  const dark = facade.wall === "#2a2d2b" || facade.wall === "#3f4a44";
  return (
    <g>
      <rect x="70" y="20" width="260" height="240" fill={facade.wall} />
      <rect x="86" y="38" width="228" height="50" fill="#2c3a40" />
      <path d="M120 38 L150 88 H170 L140 38 Z" fill="#fff" opacity="0.12" />
      <path d="M230 38 L260 88 H272 L242 38 Z" fill="#fff" opacity="0.1" />
      {[162, 238].map((x) => (
        <rect key={x} x={x} y="38" width="3" height="50" fill={facade.trim} />
      ))}
      <Logo brand={brand} cx={200} cy={hideSign ? 113 : 107} size={hideSign ? 30 : 24} />
      {!hideSign && <SignText text={name} x={200} y={128} maxWidth={200} color={dark ? "#f1eee8" : "#222"} font="sans" size={11} />}
      <rect x="80" y="138" width="240" height="116" fill="#151716" />
      <ShopWindow x={86} y={144} w={110} h={104} kind={display} seed={h} frame="#151716" />
      <rect x="204" y="144" width="54" height="110" fill="#e9e3d6" opacity="0.85" />
      <rect x="250" y="190" width="3" height="20" rx="1" fill="#151716" />
      <ShopWindow x={266} y={144} w={48} h={104} kind={display} seed={h + 5} frame="#151716" />
      {[74, 316].map((x) => (
        <g key={x}>
          <rect x={x - 8} y="226" width="20" height="28" fill="#2a2d2b" />
          <circle cx={x + 2} cy="218" r="13" fill="#4f7a58" />
          <circle cx={x - 4} cy="224" r="8" fill="#5f8c66" />
        </g>
      ))}
    </g>
  );
}

/* Corner deli: big painted sign board, flat striped awning, roll-up gate and produce crates. */
function Deli({ h, brand, name, hideSign, display, flip }: PartProps & { name: string; hideSign: boolean; flip: boolean }) {
  const facade = PAINTED[(h >>> 12) % PAINTED.length];
  const windowX = flip ? 160 : 86;
  const doorX = flip ? 92 : 256;
  return (
    <g>
      <rect x="70" y="40" width="260" height="220" fill={facade.wall} />
      <rect x="66" y="36" width="268" height="8" fill={facade.trim} />
      {[110, 200, 290].map((x) => (
        <g key={x}>
          <rect x={x - 20} y="54" width="40" height="34" rx="2" fill={facade.trim} />
          <rect x={x - 16} y="58" width="32" height="26" fill="#fbf4e6" />
        </g>
      ))}
      <rect x="72" y="98" width="256" height="44" rx="3" fill={brand.bg} />
      <rect x="78" y="104" width="244" height="32" rx="2" fill="none" stroke={brand.fg} strokeWidth="1.5" opacity="0.5" />
      {hideSign ? (
        <Logo brand={brand} cx={200} cy={120} size={32} />
      ) : (
        <SignText text={name} x={200} y={121} maxWidth={224} color={brand.fg} font="sans" size={18} />
      )}
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={70 + i * 26} y="142" width="26" height="20" fill={i % 2 ? "#fbf4e6" : "#2f6b4f"} />
      ))}
      <rect x="70" y="162" width="260" height="98" fill={facade.trim} />
      <ShopWindow x={windowX} y={176} w={146} h={70} kind={display} seed={h} />
      <rect x={windowX - 4} y="172" width="154" height="18" fill="#8d918e" />
      {Array.from({ length: 5 }, (_, i) => (
        <line key={i} x1={windowX - 4} y1={175 + i * 3.4} x2={windowX + 150} y2={175 + i * 3.4} stroke="#6e7270" strokeWidth="1" />
      ))}
      <Door x={doorX} y={178} brand={brand} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={windowX + 6 + i * 48} y="236" width="40" height="18" fill="#a77b4f" />
          {[0, 1, 2, 3].map((j) => (
            <circle key={j} cx={windowX + 13 + i * 48 + j * 9} cy="235" r="5" fill={["#d9442b", "#f2b33d", "#6aa84f"][(i + h) % 3]} />
          ))}
        </g>
      ))}
    </g>
  );
}
