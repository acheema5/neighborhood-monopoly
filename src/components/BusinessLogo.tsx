import { brandFor } from "../data/brand";
import type { Brand, BrandBusiness } from "../data/brand";

function sealPath() {
  const points: string[] = [];
  const bumps = 18;
  for (let i = 0; i < bumps * 2; i++) {
    const angle = (Math.PI * i) / bumps;
    const r = i % 2 === 0 ? 49 : 44;
    points.push(`${(50 + r * Math.cos(angle)).toFixed(2)} ${(50 + r * Math.sin(angle)).toFixed(2)}`);
  }
  return `M${points.join(" L")} Z`;
}

const SEAL = sealPath();

const FONTS = {
  "serif-italic": { family: "Fraunces, Georgia, serif", style: "italic", weight: 600, spacing: 0 },
  serif: { family: "Fraunces, Georgia, serif", style: "normal", weight: 600, spacing: 0 },
  "sans-bold": { family: "Inter, system-ui, sans-serif", style: "normal", weight: 800, spacing: -1 },
  "sans-wide": { family: "Inter, system-ui, sans-serif", style: "normal", weight: 700, spacing: 4 },
} as const;

/** The logo artwork in a 100×100 box — usable inside other SVGs (shop signs) or on its own. */
export function LogoContent({ brand }: { brand: Brand }) {
  const font = FONTS[brand.type];
  const size = brand.type === "sans-wide" ? (brand.mark.length > 1 ? 30 : 40) : brand.mark.length > 1 ? 42 : 56;
  const textY = brand.shape === "arch" ? 60 : 52;

  return (
    <>
      {brand.shape === "circle" && <circle cx="50" cy="50" r="49" fill={brand.bg} />}
      {brand.shape === "squircle" && <rect x="1" y="1" width="98" height="98" rx="28" fill={brand.bg} />}
      {brand.shape === "arch" && <path d="M4 99 V48 A46 46 0 0 1 96 48 V99 Z" fill={brand.bg} />}
      {brand.shape === "seal" && <path d={SEAL} fill={brand.bg} />}
      {(brand.shape === "circle" || brand.shape === "seal") && (
        <circle cx="50" cy="50" r="38" fill="none" stroke={brand.fg} strokeWidth="1.6" opacity="0.45" />
      )}
      {brand.shape === "arch" && (
        <path d="M14 92 V50 A36 36 0 0 1 86 50 V92" fill="none" stroke={brand.fg} strokeWidth="1.6" opacity="0.4" />
      )}
      <text
        x="50"
        y={textY}
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily={font.family}
        fontStyle={font.style}
        fontWeight={font.weight}
        fontSize={size}
        letterSpacing={font.spacing}
        fill={brand.fg}
      >
        {brand.mark}
      </text>
    </>
  );
}

export function BusinessLogo({ business, className }: { business: BrandBusiness; className?: string }) {
  return (
    <svg className={`business-logo${className ? ` ${className}` : ""}`} viewBox="0 0 100 100" role="img" aria-label={`${business.name} logo`}>
      <LogoContent brand={brandFor(business)} />
    </svg>
  );
}
