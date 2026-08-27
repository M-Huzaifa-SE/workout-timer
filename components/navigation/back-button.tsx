import Link from "next/link";
import { IconChevronLeft } from "@/components/ui/icons";
import { cn } from "@/lib/utils/cn";

interface BackButtonProps {
  href: string;
  label?: string;
  className?: string;
}

export function BackButton({ href, label = "Back", className }: BackButtonProps) {
  return (
    <Link
      href={href}
      className={cn(
        "-ml-1 inline-flex items-center gap-1.5 rounded-control px-1 py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      <IconChevronLeft className="h-4 w-4" />
      {label}
    </Link>
  );
}
