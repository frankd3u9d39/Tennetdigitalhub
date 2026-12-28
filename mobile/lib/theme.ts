// Light canvas, near-black primary actions, and four pastel colour blocks.
// Text on a colour block is always `ink`; the blocks are too light for white text.
export const theme = {
  canvas: "#f3f3f5",
  surface: "#ffffff",
  surfaceRaised: "#f5f4f9",
  border: "#e3e1ea",
  ink: "#0e0f1a",
  inkMuted: "#4d4f60",
  inkFaint: "#696b7c",

  // Primary buttons, selected pills and the tab bar.
  dark: "#0e0f1a",
  onDark: "#ffffff",
  onDarkMuted: "#a9abbd",

  // Links, focus rings, checkboxes and prices.
  accent: "#5a3fd1",
  accentInk: "#ffffff",
  accentSoft: "#ece7ff",

  success: "#0f7a4c",
  successSoft: "#dcf5e8",
  danger: "#c0302f",
  dangerSoft: "#fde6e5",
  warn: "#8a5300",
  warnSoft: "#ffedcc",

  radius: 18,
  radiusLg: 24,
};

export const blocks = {
  lilac: "#b1a0ff",
  orange: "#ffbe5c",
  sky: "#a8cbff",
  pink: "#fd9ffb",
  mint: "#9fe3c4",
} as const;

export type Tone = keyof typeof blocks;

/** Space a scrolling tab screen leaves so its last item clears the floating tab bar. */
export const TAB_BAR_CLEARANCE = 112;
