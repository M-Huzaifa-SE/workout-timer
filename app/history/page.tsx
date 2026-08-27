import { PageHeader } from "@/components/shared/page-header";
import { OverallStats } from "@/components/history/overall-stats";
import { WeeklyActivity } from "@/components/history/weekly-activity";
import { HistoryList } from "@/components/history/history-list";

export default function HistoryPage() {
  return (
    <div className="flex flex-1 flex-col gap-6">
      <PageHeader title="History" />
      <OverallStats />
      <WeeklyActivity />
      <HistoryList />
    </div>
  );
}
