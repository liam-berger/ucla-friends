export const palette = {
  background: "#F7F3EA",
  foreground: "#201B16",
  card: "#FFFFFF",
  primary: "#27211A",
  accent: "#E86F3A",
  muted: "#7F7568",
  border: "rgba(65, 53, 41, 0.12)",
  input: "#F0E8DB",
  cream: "#FFF9ED",
  sand: "#ECE2D1",
  sage: "#D8E7CF",
  apricot: "#F6C7A5",
  sky: "#C7DDEB",
  inkSoft: "#4B4238",
  danger: "#B42318"
} as const;

export const darkPalette = {
  background: "#0E1116",
  foreground: "#F8F4EA",
  card: "#171B22",
  primary: "#F8F4EA",
  accent: "#FF8A55",
  muted: "#A8A195",
  border: "rgba(248, 244, 234, 0.13)",
  input: "#202630",
  cream: "#151922",
  sand: "#2A303A",
  sage: "#22352B",
  apricot: "#4A2D21",
  sky: "#203747",
  inkSoft: "#D8D0C6",
  danger: "#FF8E84"
} as const;

export type AppPalette = Record<keyof typeof palette, string>;

export const radii = {
  sm: 12,
  md: 18,
  lg: 28,
  xl: 36,
  pill: 999
} as const;

export const shadows = {
  raised: {
    shadowColor: "#34271B",
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 12 },
    elevation: 4
  },
  soft: {
    shadowColor: "#34271B",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2
  }
} as const;
