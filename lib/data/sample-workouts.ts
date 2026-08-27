import type { Workout } from "@/lib/types/workout";

export const sampleWorkouts: Workout[] = [
  {
    id: "quick-push-up",
    name: "Quick Push-Up",
    mode: "custom",
    description: "A fast upper-body burner you can fit in anywhere.",
    createdAt: "2026-08-20T09:00:00.000Z",
    exercises: [
      {
        id: "push-up",
        name: "Push-Up",
        sets: 4,
        intervals: [
          { id: "push-up-work", kind: "work", durationSeconds: 30 },
          { id: "push-up-rest", kind: "rest", durationSeconds: 20 },
        ],
      },
    ],
  },
  {
    id: "hiit-burn",
    name: "HIIT Burn",
    mode: "hiit",
    description: "High-intensity full body intervals to spike your heart rate.",
    createdAt: "2026-08-18T09:00:00.000Z",
    exercises: [
      {
        id: "hiit-burn-circuit",
        name: "Full Body Circuit",
        sets: 8,
        intervals: [
          { id: "hiit-burn-work", kind: "work", durationSeconds: 40 },
          { id: "hiit-burn-rest", kind: "rest", durationSeconds: 20 },
        ],
      },
    ],
  },
  {
    id: "core-blast",
    name: "Core Blast",
    mode: "custom",
    description: "Short, sharp core intervals to finish off any session.",
    createdAt: "2026-08-15T09:00:00.000Z",
    exercises: [
      {
        id: "core-blast-circuit",
        name: "Core Circuit",
        sets: 5,
        intervals: [
          { id: "core-blast-work", kind: "work", durationSeconds: 45 },
          { id: "core-blast-rest", kind: "rest", durationSeconds: 15 },
        ],
      },
    ],
  },
];
