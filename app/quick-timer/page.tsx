import { PageHeader } from "@/components/shared/page-header";
import { QuickTimerForm } from "@/components/quick-timer/quick-timer-form";

interface QuickTimerPageProps {
  searchParams: Promise<{ name?: string; work?: string; rest?: string; rounds?: string }>;
}

export default async function QuickTimerPage({ searchParams }: QuickTimerPageProps) {
  const params = await searchParams;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Quick Timer" description="Set your intervals and start training." backHref="/" />
      <QuickTimerForm
        initialName={params.name}
        initialWork={params.work}
        initialRest={params.rest}
        initialRounds={params.rounds}
      />
    </div>
  );
}
