import type { ReactNode, SVGProps } from "react";
import { cn } from "@/lib/utils/cn";

type IconProps = SVGProps<SVGSVGElement>;

function StrokeIcon({
  className,
  children,
  ...props
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-5 w-5", className)}
      {...props}
    >
      {children}
    </svg>
  );
}

function FillIcon({
  className,
  children,
  ...props
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={cn("h-5 w-5", className)}
      {...props}
    >
      {children}
    </svg>
  );
}

export function IconSettings(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <circle cx="12" cy="12" r="3.25" />
      <line x1="12" y1="2.5" x2="12" y2="5.25" />
      <line x1="12" y1="18.75" x2="12" y2="21.5" />
      <line x1="2.5" y1="12" x2="5.25" y2="12" />
      <line x1="18.75" y1="12" x2="21.5" y2="12" />
      <line x1="5.34" y1="5.34" x2="7.28" y2="7.28" />
      <line x1="16.72" y1="16.72" x2="18.66" y2="18.66" />
      <line x1="5.34" y1="18.66" x2="7.28" y2="16.72" />
      <line x1="16.72" y1="7.28" x2="18.66" y2="5.34" />
    </StrokeIcon>
  );
}

export function IconPlay(props: IconProps) {
  return (
    <FillIcon {...props}>
      <path d="M8 5.5v13l11-6.5-11-6.5z" />
    </FillIcon>
  );
}

export function IconPlus(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </StrokeIcon>
  );
}

export function IconTimer(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <circle cx="12" cy="13" r="8" />
      <line x1="12" y1="13" x2="12" y2="9" />
      <line x1="12" y1="13" x2="15" y2="14.5" />
      <line x1="9.5" y1="2.5" x2="14.5" y2="2.5" />
      <line x1="12" y1="2.5" x2="12" y2="5" />
    </StrokeIcon>
  );
}

export function IconGrid(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </StrokeIcon>
  );
}

export function IconMoreHorizontal(props: IconProps) {
  return (
    <FillIcon {...props}>
      <circle cx="5" cy="12" r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="19" cy="12" r="1.6" />
    </FillIcon>
  );
}

export function IconHome(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M4 11.5 12 4l8 7.5" />
      <path d="M6 10v9.5a1 1 0 0 0 1 1h3.5v-5.5h3v5.5H17a1 1 0 0 0 1-1V10" />
    </StrokeIcon>
  );
}

export function IconDumbbell(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <line x1="6.5" y1="12" x2="17.5" y2="12" />
      <rect x="2.5" y="9" width="3" height="6" rx="1" />
      <rect x="18.5" y="9" width="3" height="6" rx="1" />
      <rect x="5.5" y="7.5" width="2.2" height="9" rx="1" />
      <rect x="16.3" y="7.5" width="2.2" height="9" rx="1" />
    </StrokeIcon>
  );
}

export function IconHistory(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M12 7v5l3.2 1.8" />
      <path d="M4.5 9.5A8 8 0 1 1 4 13" />
      <polyline points="4 5.5 4.5 9.5 8.5 9" />
    </StrokeIcon>
  );
}

export function IconChevronLeft(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <polyline points="15 5 8 12 15 19" />
    </StrokeIcon>
  );
}

export function IconChevronUp(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <polyline points="5 15 12 8 19 15" />
    </StrokeIcon>
  );
}

export function IconChevronDown(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <polyline points="5 9 12 16 19 9" />
    </StrokeIcon>
  );
}

export function IconTrash(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <line x1="4" y1="7" x2="20" y2="7" />
      <path d="M6 7v13a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7" />
      <path d="M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </StrokeIcon>
  );
}

export function IconPause(props: IconProps) {
  return (
    <FillIcon {...props}>
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </FillIcon>
  );
}

export function IconSkipForward(props: IconProps) {
  return (
    <FillIcon {...props}>
      <path d="M6 5.5v13l9-6.5-9-6.5z" />
      <rect x="16" y="5.5" width="2.5" height="13" rx="0.5" />
    </FillIcon>
  );
}

export function IconSkipBack(props: IconProps) {
  return (
    <FillIcon {...props}>
      <path d="M18 5.5v13l-9-6.5 9-6.5z" />
      <rect x="5.5" y="5.5" width="2.5" height="13" rx="0.5" />
    </FillIcon>
  );
}

export function IconX(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <line x1="6" y1="6" x2="18" y2="18" />
      <line x1="18" y1="6" x2="6" y2="18" />
    </StrokeIcon>
  );
}

export function IconCheck(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <polyline points="5 13 9.5 17.5 19 6.5" />
    </StrokeIcon>
  );
}

export function IconAlertTriangle(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M12 4.5 21 19.5H3L12 4.5Z" strokeLinejoin="round" />
      <line x1="12" y1="10" x2="12" y2="14" />
      <circle cx="12" cy="16.8" r="0.9" fill="currentColor" stroke="none" />
    </StrokeIcon>
  );
}

export function IconDownload(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <line x1="12" y1="3.5" x2="12" y2="14.5" />
      <polyline points="7.5 10.5 12 15 16.5 10.5" />
      <path d="M4.5 16.5v2a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5v-2" />
    </StrokeIcon>
  );
}
