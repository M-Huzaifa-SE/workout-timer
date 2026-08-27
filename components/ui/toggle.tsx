"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils/cn";

interface ToggleProps {
  defaultChecked?: boolean;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label: string;
  description?: string;
}

export function Toggle({ defaultChecked = false, checked, onCheckedChange, label, description }: ToggleProps) {
  const [internalChecked, setInternalChecked] = useState(defaultChecked);
  const isControlled = checked !== undefined;
  const resolvedChecked = isControlled ? checked : internalChecked;
  const id = useId();

  function handleChange(next: boolean) {
    if (!isControlled) setInternalChecked(next);
    onCheckedChange?.(next);
  }

  return (
    <label htmlFor={id} className="flex cursor-pointer items-center justify-between gap-4 py-3">
      <span className="flex flex-col">
        <span className="text-sm font-medium text-foreground">{label}</span>
        {description ? <span className="text-xs text-muted-foreground">{description}</span> : null}
      </span>
      <span className="relative inline-flex h-7 w-12 shrink-0 items-center">
        <input
          id={id}
          type="checkbox"
          checked={resolvedChecked}
          onChange={(event) => handleChange(event.target.checked)}
          className="peer sr-only"
        />
        <span className="h-7 w-12 rounded-full border border-border bg-surface-hover transition-colors peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background" />
        <span
          className={cn(
            "absolute left-1 h-5 w-5 rounded-full bg-foreground transition-transform duration-150",
            resolvedChecked ? "translate-x-5" : "translate-x-0"
          )}
        />
      </span>
    </label>
  );
}
