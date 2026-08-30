import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.huzaifa.workouttimer',
  appName: 'Workout Timer',
  webDir: 'public',
  server: {
    // The Android wrapper loads the live, already-deployed Next.js app
    // directly from Vercel instead of bundling any web assets locally —
    // this is deliberate: the app has server-rendered dynamic routes
    // (workout detail/session pages, the PWA icon routes) that only work
    // behind a real Next.js server, so there's nothing static to package
    // into the APK. Update this if the production domain ever changes.
    url: 'https://workout-timer-neon.vercel.app',
  },
};

export default config;
