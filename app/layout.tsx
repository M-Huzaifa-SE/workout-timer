import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { BottomNavigation } from "@/components/navigation/bottom-navigation";
import { ServiceWorkerRegister } from "@/components/pwa/service-worker-register";
import { themeInitScript } from "@/lib/utils/theme-script";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Workout Timer",
  description:
    "A fast, focused interval timer for HIIT, Tabata, EMOM, and AMRAP workouts.",
  applicationName: "Workout Timer",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Lets content extend under the notch/home-indicator area on supporting
  // devices, which is what makes the app's existing env(safe-area-inset-*)
  // padding (bottom nav, session controls) actually take effect.
  viewportFit: "cover",
  // Matches the app's existing dark background (see app/globals.css); the
  // light theme keeps the same neutral background there too, so a single
  // static value here is fine — this only colors the OS chrome, not app UI.
  themeColor: "#0a0a0b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full font-sans antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <BottomNavigation />
        <ServiceWorkerRegister />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
