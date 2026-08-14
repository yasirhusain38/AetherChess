"use client";

import { useEffect } from "react";
import { useSettings } from "@/lib/hooks/useSettings";

export function ThemeSync() {
  const { settings } = useSettings();
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", settings.colorScheme || "dark");
  }, [settings.colorScheme]);
  return null;
}
