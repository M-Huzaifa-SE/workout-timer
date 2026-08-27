import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface ProgressRingProps {
  progress: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
  children?: ReactNode;
}

export function ProgressRing({ progress, size = 260, strokeWidth = 10, className, children }: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(1, Math.max(0, progress));
  const dashOffset = circumference * (1 - clamped);
  // Caps at `size` on normal screens, but scales down on narrow phones (e.g.
  // 320-375px) so the ring keeps comfortable breathing room instead of
  // nearly touching the screen edges.
  const displaySize = `min(68vw, ${size}px)`;

  return (
    <div
      className={cn("relative inline-flex items-center justify-center", className)}
      style={{ width: displaySize, height: displaySize }}
    >
      <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} strokeWidth={strokeWidth} className="fill-none stroke-surface-hover" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          className="fill-none stroke-primary transition-[stroke-dashoffset] duration-200 ease-linear"
          style={{ strokeDasharray: circumference, strokeDashoffset: dashOffset }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}
