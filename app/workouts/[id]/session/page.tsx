import { WorkoutSessionLoader } from "@/components/session/workout-session-loader";

interface SessionPageProps {
  params: Promise<{ id: string }>;
}

export default async function SessionPage({ params }: SessionPageProps) {
  const { id } = await params;
  return <WorkoutSessionLoader id={id} />;
}
