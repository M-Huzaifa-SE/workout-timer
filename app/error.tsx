"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { IconAlertTriangle } from "@/components/ui/icons";
import { useTheme } from "@/lib/utils/use-theme";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    // Log for diagnostics only — nothing here is shown to the user.
    console.error(error);
  }, [error]);

  useEffect(() => {
    // A server-render error on the very first request can reach the client
    // before the normal pre-hydration theme script gets to run, leaving
    // <html> without its data-theme attribute. Apply it directly here so
    // this screen is never stuck on the default dark styling regardless of
    // the user's actual preference.
    document.documentElement.setAttribute("data-theme", resolvedTheme);
  }, [resolvedTheme]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-danger/10 text-danger">
        <IconAlertTriangle className="h-7 w-7" />
      </div>
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-danger">Something Went Wrong</p>
        <h1 className="text-2xl font-semibold text-foreground">Unexpected error</h1>
        <p className="max-w-xs text-sm text-muted-foreground">
          The app hit a problem loading this screen. You can try again or head back home.
        </p>
      </div>

      <div className="flex w-full max-w-xs flex-col gap-3">
        <Button type="button" size="lg" onClick={reset}>
          Try Again
        </Button>
        <Link href="/" className={buttonVariants({ variant: "secondary", size: "lg" })}>
          Go to Home
        </Link>
      </div>
    </div>
  );
}
