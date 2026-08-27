import Link from "next/link";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { WorkoutCollection } from "@/components/workouts/workout-collection";

export function WorkoutList() {
  return (
    <section className="px-5 sm:px-6">
      <SectionHeading
        title="Your Workouts"
        action={
          <Link href="/workouts" className="text-xs font-medium text-primary transition-colors hover:text-primary/80">
            See all
          </Link>
        }
      />
      <WorkoutCollection limit={3} />
    </section>
  );
}
