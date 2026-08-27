"use client";

import { cn } from "@/lib/utils/cn";
import { useTheme, type ThemePreference } from "@/lib/utils/use-theme";

const themeOptions: { value: ThemePreference; label: string }[] = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
  { value: "system", label: "System" },
];

export function ThemeSelector() {
  const { preference, setTheme } = useTheme();

  return (
    <div className="flex gap-2 pt-3">
      {themeOptions.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => setTheme(option.value)}
          aria-pressed={preference === option.value}
          className={cn(
            "flex-1 rounded-control border px-3 py-2 text-sm font-medium transition-colors",
            preference === option.value
              ? "border-primary bg-primary/10 text-primary"
              : "border-border bg-background text-muted-foreground hover:text-foreground"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
