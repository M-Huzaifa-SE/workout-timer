import type { ReactNode } from "react";
import { BackButton } from "@/components/navigation/back-button";

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
  backHref?: string;
}

export function PageHeader({ title, description, action, backHref }: PageHeaderProps) {
  return (
    <header className="px-5 pt-[var(--page-top-spacing)] sm:px-6">
      {backHref ? <BackButton href={backHref} className="mb-3" /> : null}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
          {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {action}
      </div>
    </header>
  );
}
