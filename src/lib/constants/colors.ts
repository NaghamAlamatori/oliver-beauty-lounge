export const DEFAULT_STAFF_PASTEL_COLOR = "#94B7DA";

export const STAFF_CALENDAR_COLOR_PRESETS = [
  { name: "وردي باستيل", hex: "#E5A3B3" },
  { name: "نعناعي باستيل", hex: "#A8C686" },
  { name: "خوخي باستيل", hex: "#EBB493" },
  { name: "سماوي باستيل", hex: "#94B7DA" },
  { name: "لافندر باستيل", hex: "#C8ADD9" },
  { name: "ليموني كريمي", hex: "#DFC88E" },
  { name: "فيروزي ناعم", hex: "#95C4BD" },
  { name: "مرجاني باستيل", hex: "#E2A699" },
] as const;

function parseHex(hex: string): [number, number, number] {
  const clean = /^#[0-9A-Fa-f]{6}$/.test(hex)
    ? hex.slice(1)
    : DEFAULT_STAFF_PASTEL_COLOR.slice(1);
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function mixHex(hexA: string, hexB: string, weightA: number): string {
  const [r1, g1, b1] = parseHex(hexA);
  const [r2, g2, b2] = parseHex(hexB);
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const r = clamp(r1 * weightA + r2 * (1 - weightA));
  const g = clamp(g1 * weightA + g2 * (1 - weightA));
  const b = clamp(b1 * weightA + b2 * (1 - weightA));
  return `#${r.toString(16).padStart(2, "0")}${g
    .toString(16)
    .padStart(2, "0")}${b.toString(16).padStart(2, "0")}`.toUpperCase();
}

export function getPastelCardStyles(staffHex?: string | null) {
  const swatch =
    staffHex && /^#[0-9A-Fa-f]{6}$/.test(staffHex)
      ? staffHex
      : DEFAULT_STAFF_PASTEL_COLOR;
  return {
    swatch,
    cardBg: mixHex(swatch, "#FFFFFF", 0.28),
    cardBorder: mixHex(swatch, "#FFFFFF", 0.55),
    accentBar: swatch,
    accentInk: mixHex(swatch, "#241811", 0.32),
  };
}
