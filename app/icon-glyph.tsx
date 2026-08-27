// Shared glyph for every generated app icon (favicon, apple touch icon, PWA
// icons). Same stopwatch geometry as IconTimer in components/ui/icons.tsx,
// so the app icon reads as the same visual language as the in-app iconography.
export function stopwatchGlyph(strokeColor: string, sizePx: number) {
  return (
    <svg
      width={sizePx}
      height={sizePx}
      viewBox="0 0 24 24"
      fill="none"
      stroke={strokeColor}
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="13" r="8" />
      <line x1="12" y1="13" x2="12" y2="9" />
      <line x1="12" y1="13" x2="15" y2="14.5" />
      <line x1="9.5" y1="2.5" x2="14.5" y2="2.5" />
      <line x1="12" y1="2.5" x2="12" y2="5" />
    </svg>
  );
}

export const APP_ICON_BACKGROUND = "#6366f1";
export const APP_ICON_FOREGROUND = "#ffffff";
