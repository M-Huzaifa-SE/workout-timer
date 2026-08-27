import { PageHeader } from "@/components/shared/page-header";
import { WorkoutForm } from "@/components/workouts/workout-form";

export default function NewWorkoutPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Create Workout" backHref="/workouts" />
      <WorkoutForm mode="create" />
    </div>
  );
}
