import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { IconPlus } from "@/components/ui/icons";
import { PageHeader } from "@/components/shared/page-header";
import { WorkoutCollection } from "@/components/workouts/workout-collection";

export default function WorkoutsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="My Workouts"
        description="Choose a workout and start training."
        action={
          <Link href="/workouts/new" className={buttonVariants({ size: "md", className: "shrink-0" })}>
            <IconPlus className="h-4 w-4" />
            Create Workout
          </Link>
        }
      />
      <div className="px-5 sm:px-6">
        <WorkoutCollection />
      </div>
    </div>
  );
}
