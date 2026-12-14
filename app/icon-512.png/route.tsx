import { ImageResponse } from "next/og";
import { APP_ICON_BACKGROUND, APP_ICON_FOREGROUND, stopwatchGlyph } from "../icon-glyph";

// Explicit, stable URL (rather than Next's auto-hashed icon route) so the
// PWA manifest can reference it directly and predictably. The glyph is kept
// well within a safe central zone so this same image is also safe to use
// as a "maskable" icon on Android without the shape cropping the stopwatch.
// The icon never changes between requests, so build it once at build time
// and serve it from the CDN instead of running a function on every request.
export const dynamic = "force-static";

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: APP_ICON_BACKGROUND,
        }}
      >
        {stopwatchGlyph(APP_ICON_FOREGROUND, 297)}
      </div>
    ),
    { width: 512, height: 512 }
  );
}
