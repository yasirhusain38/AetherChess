export interface BoardTheme {
  id: string;
  name: string;
  light: string;
  dark: string;
  hlFrom: string;
  hlTo: string;
}

export const BOARD_THEMES: BoardTheme[] = [
  {
    id: "tournament",
    name: "Tournament Green",
    light: "#eeeed2",
    dark: "#769656",
    hlFrom: "rgba(246, 246, 105, 0.55)",
    hlTo: "rgba(246, 246, 105, 0.35)",
  },
  {
    id: "aether",
    name: "Championship Gold",
    light: "#f0e6c8",
    dark: "#5a7a42",
    hlFrom: "rgba(232, 197, 71, 0.5)",
    hlTo: "rgba(129, 182, 76, 0.35)",
  },
  {
    id: "walnut",
    name: "Classic Walnut",
    light: "#f0d9b5",
    dark: "#b58863",
    hlFrom: "rgba(255, 255, 100, 0.45)",
    hlTo: "rgba(255, 220, 80, 0.35)",
  },
  {
    id: "midnight",
    name: "Study Black",
    light: "#c8d0c0",
    dark: "#3d4a35",
    hlFrom: "rgba(201, 162, 39, 0.4)",
    hlTo: "rgba(129, 182, 76, 0.3)",
  },
  {
    id: "marble",
    name: "Ivory Arena",
    light: "#f5f0e1",
    dark: "#8a9a6a",
    hlFrom: "rgba(232, 197, 71, 0.45)",
    hlTo: "rgba(180, 140, 40, 0.3)",
  },
  {
    id: "coral",
    name: "Blitz Coral",
    light: "#f4d5c8",
    dark: "#d36c5c",
    hlFrom: "rgba(255, 220, 180, 0.5)",
    hlTo: "rgba(255, 160, 120, 0.35)",
  },
  {
    id: "lichess-brown",
    name: "Lichess Brown",
    light: "#f0d9b5",
    dark: "#b58863",
    hlFrom: "rgba(20, 85, 30, 0.5)",
    hlTo: "rgba(20, 85, 30, 0.35)",
  },
  {
    id: "lichess-blue",
    name: "Ocean Blue",
    light: "#dee3e6",
    dark: "#8ca2ad",
    hlFrom: "rgba(100, 160, 220, 0.45)",
    hlTo: "rgba(80, 140, 200, 0.3)",
  },
  {
    id: "purple",
    name: "Royal Purple",
    light: "#e8e0f0",
    dark: "#6b5b95",
    hlFrom: "rgba(200, 160, 255, 0.4)",
    hlTo: "rgba(160, 120, 220, 0.3)",
  },
  {
    id: "slate",
    name: "Modern Slate",
    light: "#e2e8f0",
    dark: "#475569",
    hlFrom: "rgba(148, 163, 184, 0.5)",
    hlTo: "rgba(100, 116, 139, 0.35)",
  },
  {
    id: "newspaper",
    name: "Newspaper",
    light: "#ffffff",
    dark: "#8b8b8b",
    hlFrom: "rgba(0, 0, 0, 0.15)",
    hlTo: "rgba(0, 0, 0, 0.1)",
  },
  {
    id: "colorblind",
    name: "High contrast (color-safe)",
    light: "#f7f3d7",
    dark: "#3d5a80",
    hlFrom: "rgba(255, 200, 0, 0.55)",
    hlTo: "rgba(255, 140, 0, 0.4)",
  },
];

export function getBoardTheme(id: string) {
  // migrate old emerald/ice ids
  if (id === "emerald") return BOARD_THEMES[0];
  if (id === "ice") return BOARD_THEMES[3];
  return BOARD_THEMES.find((t) => t.id === id) ?? BOARD_THEMES[0];
}
