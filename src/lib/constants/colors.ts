export interface StaffColorPreset {
  name: string;
  hex: string;
  cardBg: string;
  cardBorder: string;
}

export const STAFF_CALENDAR_COLOR_PRESETS: readonly StaffColorPreset[] = [
  { name: "خوخي باستيل", hex: "#E5AA7E", cardBg: "#FCEBE0", cardBorder: "#EFC6A8" },
  { name: "أخضر مريمي", hex: "#A3C57E", cardBg: "#E6EEDC", cardBorder: "#C5D9AE" },
  { name: "أزرق سماوي", hex: "#88B4DC", cardBg: "#E2EEF8", cardBorder: "#BCD3EA" },
  { name: "لافندر ناعم", hex: "#B792C6", cardBg: "#EFE2F4", cardBorder: "#D7BFE0" },
  { name: "وردي ترابي", hex: "#DA9BA9", cardBg: "#F8E4E9", cardBorder: "#E8C1CA" },
  { name: "فستقي ناعم", hex: "#76BAAC", cardBg: "#E0F0EC", cardBorder: "#B9DCD4" },
  { name: "عسلي باستيل", hex: "#D7B56D", cardBg: "#F9EEDB", cardBorder: "#E7D1A4" },
  { name: "مرجاني باستيل", hex: "#DE9582", cardBg: "#FBE5DF", cardBorder: "#E9C0B5" },
] as const;

function mixHexWithWhite(hex: string, colorRatio: number): string {
  const clean = hex.replace("#", "");
  if (!/^[0-9A-Fa-f]{6}$/.test(clean)) {
    return "#FCEBE0";
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const mix = (channel: number) =>
    Math.round(channel * colorRatio + 255 * (1 - colorRatio));
  const toHex = (value: number) => value.toString(16).padStart(2, "0").toUpperCase();
  return `#${toHex(mix(r))}${toHex(mix(g))}${toHex(mix(b))}`;
}

export function getStaffEventColors(hex?: string | null): {
  accent: string;
  cardBg: string;
  cardBorder: string;
} {
  const normalized = (hex ?? "#E5AA7E").trim().toUpperCase();
  const preset = STAFF_CALENDAR_COLOR_PRESETS.find(
    (item) => item.hex.toUpperCase() === normalized
  );
  if (preset) {
    return {
      accent: preset.hex,
      cardBg: preset.cardBg,
      cardBorder: preset.cardBorder,
    };
  }
  return {
    accent: normalized,
    cardBg: mixHexWithWhite(normalized, 0.24),
    cardBorder: mixHexWithWhite(normalized, 0.5),
  };
}
