"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDuration } from "@/lib/utils/workout-format";
import { MAX_INTERVAL_SECONDS, MAX_REPEAT_COUNT } from "@/lib/timer/timer-limits";

const fieldClasses =
  "w-full rounded-control border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

interface QuickTimerFormProps {
  initialName?: string;
  initialWork?: string;
  initialRest?: string;
  initialRounds?: string;
}

export function QuickTimerForm({ initialName, initialWork, initialRest, initialRounds }: QuickTimerFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialName ?? "Quick Timer");
  const [work, setWork] = useState(initialWork ?? "30");
  const [rest, setRest] = useState(initialRest ?? "15");
  const [rounds, setRounds] = useState(initialRounds ?? "8");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const totalSeconds = useMemo(() => {
    const workNum = Number(work) || 0;
    const restNum = Number(rest) || 0;
    const roundsNum = Number(rounds) || 0;
    return (workNum + restNum) * roundsNum;
  }, [work, rest, rounds]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const workNum = Number(work);
    const restNum = Number(rest);
    const roundsNum = Number(rounds);

    const nextErrors: Record<string, string> = {};
    if (!Number.isFinite(workNum) || workNum <= 0) {
      nextErrors.work = "Work duration must be greater than 0.";
    } else if (workNum > MAX_INTERVAL_SECONDS) {
      nextErrors.work = `Work duration must be ${MAX_INTERVAL_SECONDS} seconds or less.`;
    }

    if (!Number.isFinite(restNum) || restNum < 0) {
      nextErrors.rest = "Rest duration cannot be negative.";
    } else if (restNum > MAX_INTERVAL_SECONDS) {
      nextErrors.rest = `Rest duration must be ${MAX_INTERVAL_SECONDS} seconds or less.`;
    }

    if (!Number.isFinite(roundsNum) || roundsNum < 1) {
      nextErrors.rounds = "Rounds must be at least 1.";
    } else if (roundsNum > MAX_REPEAT_COUNT) {
      nextErrors.rounds = `Rounds must be ${MAX_REPEAT_COUNT} or less.`;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const params = new URLSearchParams({
      name: name.trim() || "Quick Timer",
      work: String(workNum),
      rest: String(restNum),
      rounds: String(roundsNum),
    });

    router.push(`/quick-timer/session?${params.toString()}`);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 px-5 sm:px-6" noValidate>
      <Card className="flex flex-col gap-4 p-5">
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium text-foreground">Workout Name (optional)</span>
          <input value={name} onChange={(event) => setName(event.target.value)} className={fieldClasses} />
        </label>

        <div className="grid grid-cols-3 gap-3">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-foreground">Work (sec)</span>
            <input
              type="number"
              min={1}
              max={MAX_INTERVAL_SECONDS}
              value={work}
              onChange={(event) => setWork(event.target.value)}
              className={fieldClasses}
            />
            {errors.work ? <span className="text-xs text-danger">{errors.work}</span> : null}
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-foreground">Rest (sec)</span>
            <input
              type="number"
              min={0}
              max={MAX_INTERVAL_SECONDS}
              value={rest}
              onChange={(event) => setRest(event.target.value)}
              className={fieldClasses}
            />
            {errors.rest ? <span className="text-xs text-danger">{errors.rest}</span> : null}
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-foreground">Rounds</span>
            <input
              type="number"
              min={1}
              max={MAX_REPEAT_COUNT}
              value={rounds}
              onChange={(event) => setRounds(event.target.value)}
              className={fieldClasses}
            />
            {errors.rounds ? <span className="text-xs text-danger">{errors.rounds}</span> : null}
          </label>
        </div>
      </Card>

      <Card className="flex items-center justify-between p-5">
        <div>
          <p className="text-sm font-medium text-foreground">Estimated duration</p>
          <p className="text-xs text-muted-foreground">{rounds || 0} rounds total</p>
        </div>
        <p className="text-2xl font-semibold tabular-nums text-primary">{formatDuration(totalSeconds)}</p>
      </Card>

      <Button type="submit" size="lg">
        Start Quick Timer
      </Button>
    </form>
  );
}
