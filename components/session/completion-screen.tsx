import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { IconCheck } from "@/components/ui/icons";
import { formatClock } from "@/lib/timer/timer-utils";

interface CompletionScreenProps {
  title: string;
  durationSeconds: number;
  exercisesCompleted: number;
  setsCompleted: number;
  onRestart: () => void;
  doneHref: string;
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-card border border-border bg-surface p-3">
      <p className="text-lg font-semibold tabular-nums text-foreground">{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
}

export function CompletionScreen({
  title,
  durationSeconds,
  exercisesCompleted,
  setsCompleted,
  onRestart,
  doneHref,
}: CompletionScreenProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
        <IconCheck className="h-7 w-7" />
      </div>
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Workout Complete</p>
        <h1 className="text-2xl font-semibold text-foreground">Great work!</h1>
        <p className="text-sm text-muted-foreground">{title}</p>
      </div>

      <div className="grid w-full max-w-xs grid-cols-3 gap-3">
        <StatTile label="Duration" value={formatClock(durationSeconds)} />
        <StatTile label="Exercises" value={String(exercisesCompleted)} />
        <StatTile label="Sets" value={String(setsCompleted)} />
      </div>

      <div className="flex w-full max-w-xs flex-col gap-3">
        <Button type="button" size="lg" onClick={onRestart}>
          Restart Workout
        </Button>
        <Link href={doneHref} className={buttonVariants({ variant: "secondary", size: "lg" })}>
          Done
        </Link>
      </div>
    </div>
  );
}
