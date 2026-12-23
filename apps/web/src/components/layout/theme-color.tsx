"use client";
import { useEffect } from "react";
import { THEME_COLORS } from "@/lib/config/site";
import { useTheme } from "./theme-toggle";

/** Keeps the browser's own bar in the theme picked on the site, which can differ from the device setting. */
export function ThemeColor() {
  const theme = useTheme();
  useEffect(() => {
    document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => (m.content = THEME_COLORS[theme]));
  }, [theme]);
  return null;
}
