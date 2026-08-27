import { DailyProgress } from "@/components/dashboard/daily-progress";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { StartWorkoutCard } from "@/components/dashboard/start-workout-card";
import { WorkoutList } from "@/components/dashboard/workout-list";

export default function Home() {
  return (
    <div className="flex flex-col gap-6">
      <DashboardHeader />
      <StartWorkoutCard />
      <QuickActions />
      <WorkoutList />
      <DailyProgress />
    </div>
  );
}
