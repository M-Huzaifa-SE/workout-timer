import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IconPlay } from "@/components/ui/icons";

export function StartWorkoutCard() {
  return (
    <section className="px-5 sm:px-6">
      <Card className="flex flex-col items-center gap-4 px-6 py-9 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <IconPlay className="h-7 w-7" />
        </div>
        <p className="max-w-[16rem] text-sm text-muted-foreground">
          Choose a workout and start your session
        </p>
        <Link href="/workouts" className={buttonVariants({ size: "lg", className: "w-full max-w-xs" })}>
          <IconPlay className="h-4 w-4" />
          Start Workout
        </Link>
      </Card>
    </section>
  );
}
