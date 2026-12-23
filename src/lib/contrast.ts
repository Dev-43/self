export const LOCKED_TOKENS = {
  dark: {
    bgCanvas: "#0B1120",
    bgSurface: "#111A2E",
    bgElevated: "#17223B",
    borderHud: "#1E293B",
    textPrimary: "#E6EDF3",
    textMuted: "#94A3B8",
    accentGold: "#EAB308",
    accentGoldFg: "#0B1120",
    accentBlue: "#38BDF8",
    statusError: "#F87171",
  },
  light: {
    bgCanvas: "#F6F4EF",
    bgSurface: "#FFFFFF",
    bgElevated: "#EFECE4",
    borderHud: "#D6D1C4",
    textPrimary: "#0F172A",
    textMuted: "#475569",
    accentGold: "#B45309",
    accentGoldFg: "#FFFFFF",
    accentBlue: "#0284C7",
    statusError: "#DC2626",
  },
} as const;

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace(/^#/, "");
  if (clean.length !== 6) {
    throw new Error(`Expected 6-digit hex color, got "${hex}"`);
  }
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ];
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHex(hex).map((channel) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = relativeLuminance(foregroundHex);
  const l2 = relativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}
