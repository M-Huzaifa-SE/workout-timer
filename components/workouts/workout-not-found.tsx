import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { IconDumbbell } from "@/components/ui/icons";

export function WorkoutNotFound() {
  return (
    <EmptyState
      icon={<IconDumbbell className="h-7 w-7" />}
      title="Workout not found"
      description="This workout may have been removed or the link is incorrect."
      action={
        <Link href="/workouts" className={buttonVariants({ size: "md" })}>
          Back to Workouts
        </Link>
      }
    />
  );
}
