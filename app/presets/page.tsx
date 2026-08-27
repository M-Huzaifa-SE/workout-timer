import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";

interface Preset {
  id: string;
  name: string;
  description: string;
  work: number;
  rest: number;
  rounds: number;
}

const presets: Preset[] = [
  {
    id: "tabata-classic",
    name: "Tabata Classic",
    description: "The original high-intensity protocol.",
    work: 20,
    rest: 10,
    rounds: 8,
  },
  {
    id: "hiit-beginner",
    name: "HIIT Beginner",
    description: "An approachable entry point into interval training.",
    work: 30,
    rest: 30,
    rounds: 10,
  },
  {
    id: "quick-cardio",
    name: "Quick Cardio",
    description: "Short bursts to get your heart rate up fast.",
    work: 45,
    rest: 15,
    rounds: 8,
  },
];

export default function PresetsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Presets" description="Curated intervals ready to go." backHref="/" />
      <div className="flex flex-col gap-3 px-5 sm:px-6">
        {presets.map((preset) => {
          const params = new URLSearchParams({
            name: preset.name,
            work: String(preset.work),
            rest: String(preset.rest),
            rounds: String(preset.rounds),
          });

          return (
            <Card key={preset.id} className="flex flex-col gap-3 p-5">
              <div>
                <h2 className="text-base font-semibold text-foreground">{preset.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{preset.description}</p>
              </div>
              <p className="text-sm text-muted-foreground">
                {preset.work} sec work · {preset.rest} sec rest · {preset.rounds} rounds
              </p>
              <Link
                href={`/quick-timer?${params.toString()}`}
                className={buttonVariants({ size: "md", className: "self-start" })}
              >
                Select
              </Link>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
