import { WorkoutEditView } from "@/components/workouts/workout-edit-view";

interface EditWorkoutPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditWorkoutPage({ params }: EditWorkoutPageProps) {
  const { id } = await params;
  return <WorkoutEditView id={id} />;
}
