"use client";

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/providers/theme-provider";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const nextTheme = theme === "light" ? "dark" : "light";
  const Icon = theme === "light" ? Moon : Sun;

  return (
    <Button
      aria-label={`Switch to ${nextTheme} theme`}
      onClick={toggleTheme}
      size="icon"
      variant="outline"
    >
      <Icon aria-hidden="true" />
    </Button>
  );
}
