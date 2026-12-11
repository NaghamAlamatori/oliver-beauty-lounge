export const DEFAULT_STAFF_PASTEL_COLOR = "#8FB6DE";

export const STAFF_CALENDAR_COLOR_PRESETS = [
  { name: "وردي باستيل", hex: "#E89BAE" },
  { name: "نعناعي باستيل", hex: "#A9C88B" },
  { name: "خوخي باستيل", hex: "#F0B78C" },
  { name: "سماوي باستيل", hex: "#8FB6DE" },
  { name: "لافندر باستيل", hex: "#C7AEE0" },
  { name: "ليموني كريمي", hex: "#E5CE8E" },
  { name: "فيروزي ناعم", hex: "#95C4BD" },
  { name: "مرجاني باستيل", hex: "#E4A599" },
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

function relativeLuminance(hex: string): number {
  const channels = parseHex(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

export function getPastelCardStyles(staffHex?: string | null) {
  const swatch =
    staffHex && /^#[0-9A-Fa-f]{6}$/.test(staffHex)
      ? staffHex
      : DEFAULT_STAFF_PASTEL_COLOR;
  const isAlreadyLight = relativeLuminance(swatch) > 0.65;

  return {
    swatch,
    cardBg: mixHex(swatch, "#FFFFFF", isAlreadyLight ? 0.62 : 0.25),
    cardBorder: isAlreadyLight
      ? mixHex(swatch, "#8A7661", 0.78)
      : mixHex(swatch, "#FFFFFF", 0.50),
    accentBar: isAlreadyLight ? mixHex(swatch, "#76502D", 0.72) : swatch,
    accentInk: mixHex(swatch, "#241811", isAlreadyLight ? 0.25 : 0.30),
  };
}
