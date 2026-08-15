"use client";

import { useCallback, useEffect, useState } from "react";
import { getSettings, saveSettings, type UserSettings } from "@/lib/storage";
import { useStorageEpoch } from "@/lib/hooks/useClientStorage";

const DEFAULT: UserSettings = {
  boardTheme: "tournament",
  pieceTheme: "classic",
  sound: true,
  animations: true,
  showLegalMoves: true,
  autoQueen: true,
  highlightLastMove: true,
  coord: true,
  displayName: "You",
  colorScheme: "dark",
  premove: true,
  moveConfirm: false,
  country: "",
  fideId: "",
  chesscom: "",
  lichess: "",
  locale: "en",
};

export function useSettings() {
  const epoch = useStorageEpoch();
  const [settings, setSettings] = useState<UserSettings>(() => {
    if (typeof window === "undefined") return DEFAULT;
    return getSettings();
  });

  useEffect(() => {
    setSettings(getSettings());
  }, [epoch]);

  const update = useCallback((partial: Partial<UserSettings>) => {
    const next = saveSettings(partial);
    setSettings(next);
    return next;
  }, []);

  return { settings, update };
}
