"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export type ThemeMode = "light" | "dark" | "system";

const STORAGE_KEY = "setupkit-theme";

function applyTheme(mode: ThemeMode) {
  const root = document.documentElement;
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = mode === "dark" || (mode === "system" && prefersDark);
  if (isDark) {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
}

const ORDER: ThemeMode[] = ["light", "dark", "system"];

const LABELS: Record<ThemeMode, string> = {
  light: "Theme: Light (click for Dark)",
  dark: "Theme: Dark (click for System)",
  system: "Theme: System (click for Light)",
};

export function ThemeToggle() {
  const [mode, setMode] = useState<ThemeMode>("system");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark" || saved === "system") {
        setMode(saved);
        applyTheme(saved);
      } else {
        applyTheme("system");
      }
    } catch {
      applyTheme("system");
    }

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      try {
        const current = window.localStorage.getItem(STORAGE_KEY);
        if (!current || current === "system") applyTheme("system");
      } catch {
        applyTheme("system");
      }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  function cycleTheme() {
    const idx = ORDER.indexOf(mode);
    const next = ORDER[(idx + 1) % ORDER.length] ?? "system";
    setMode(next);
    applyTheme(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={cycleTheme}
      aria-label={LABELS[mode]}
      title={LABELS[mode]}
    >
      {mode === "light" && <Sun className="h-4 w-4" aria-hidden="true" />}
      {mode === "dark" && <Moon className="h-4 w-4" aria-hidden="true" />}
      {mode === "system" && <Monitor className="h-4 w-4" aria-hidden="true" />}
    </Button>
  );
}
