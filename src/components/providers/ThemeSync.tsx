"use client";

import { useEffect } from "react";
import { useSettings } from "@/lib/hooks/useSettings";

export function ThemeSync() {
  const { settings } = useSettings();
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", settings.colorScheme || "dark");
    document.documentElement.lang = settings.locale || "en";
    document.documentElement.dir = settings.locale === "ar" ? "rtl" : "ltr";
  }, [settings.colorScheme, settings.locale]);
  return null;
}
