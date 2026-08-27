import { WorkoutDetailView } from "@/components/workouts/workout-detail-view";

interface WorkoutDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function WorkoutDetailPage({ params }: WorkoutDetailPageProps) {
  const { id } = await params;
  return <WorkoutDetailView id={id} />;
}
