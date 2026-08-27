import { QuickTimerSessionLoader } from "@/components/session/quick-timer-session-loader";
import { sanitizeQuickTimerParams } from "@/lib/utils/quick-timer-params";

interface QuickTimerSessionPageProps {
  searchParams: Promise<{ name?: string; work?: string; rest?: string; rounds?: string }>;
}

export default async function QuickTimerSessionPage({ searchParams }: QuickTimerSessionPageProps) {
  const rawParams = await searchParams;
  const { name, workSeconds, restSeconds, rounds } = sanitizeQuickTimerParams(rawParams);
  const sessionKey = `quick-timer:${name}:${workSeconds}:${restSeconds}:${rounds}`;

  return (
    <QuickTimerSessionLoader
      sessionKey={sessionKey}
      name={name}
      workSeconds={workSeconds}
      restSeconds={restSeconds}
      rounds={rounds}
    />
  );
}
