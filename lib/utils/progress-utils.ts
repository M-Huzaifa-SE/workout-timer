import type { HistoryRecord } from "@/lib/utils/history-storage";

// Local-calendar-date helpers. All progress/streak/history math is done in
// terms of the viewer's local day, never UTC, so "today" lines up with the
// clock on their device.

export function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isSameLocalDay(a: Date, b: Date): boolean {
  return toLocalDateKey(a) === toLocalDateKey(b);
}

export function startOfLocalDay(date: Date): Date {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  return start;
}

export function addDays(date: Date, delta: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + delta);
  return next;
}

export interface TodayProgress {
  workoutsCompleted: number;
  totalDurationSeconds: number;
  totalExercisesCompleted: number;
  totalSetsCompleted: number;
}

export function getTodayProgress(records: HistoryRecord[], now: Date = new Date()): TodayProgress {
  const todays = records.filter((record) => isSameLocalDay(new Date(record.completedAt), now));

  return todays.reduce<TodayProgress>(
    (summary, record) => ({
      workoutsCompleted: summary.workoutsCompleted + 1,
      totalDurationSeconds: summary.totalDurationSeconds + record.durationSeconds,
      totalExercisesCompleted: summary.totalExercisesCompleted + record.exercisesCompleted,
      totalSetsCompleted: summary.totalSetsCompleted + record.setsCompleted,
    }),
    { workoutsCompleted: 0, totalDurationSeconds: 0, totalExercisesCompleted: 0, totalSetsCompleted: 0 }
  );
}

// A day "counts" toward the streak if at least one workout was completed on
// it. The streak is only considered active if today or yesterday has a
// completed workout — miss more than one calendar day and it resets to 0.
export function calculateWorkoutStreak(records: HistoryRecord[], now: Date = new Date()): number {
  if (records.length === 0) return 0;

  const workoutDays = new Set(records.map((record) => toLocalDateKey(new Date(record.completedAt))));

  const today = startOfLocalDay(now);
  const yesterday = addDays(today, -1);

  let cursor: Date;
  if (workoutDays.has(toLocalDateKey(today))) {
    cursor = today;
  } else if (workoutDays.has(toLocalDateKey(yesterday))) {
    cursor = yesterday;
  } else {
    return 0;
  }

  let streak = 0;
  while (workoutDays.has(toLocalDateKey(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export interface OverallStats {
  totalWorkouts: number;
  totalDurationSeconds: number;
  totalSetsCompleted: number;
  currentStreak: number;
}

export function getOverallStats(records: HistoryRecord[], now: Date = new Date()): OverallStats {
  const totals = records.reduce(
    (summary, record) => ({
      totalWorkouts: summary.totalWorkouts + 1,
      totalDurationSeconds: summary.totalDurationSeconds + record.durationSeconds,
      totalSetsCompleted: summary.totalSetsCompleted + record.setsCompleted,
    }),
    { totalWorkouts: 0, totalDurationSeconds: 0, totalSetsCompleted: 0 }
  );

  return { ...totals, currentStreak: calculateWorkoutStreak(records, now) };
}

export interface WeeklyActivityDay {
  dateKey: string;
  label: string;
  workoutsCompleted: number;
  isToday: boolean;
}

// Most recent 7 calendar days, oldest first, ending on today.
export function getWeeklyActivity(records: HistoryRecord[], now: Date = new Date()): WeeklyActivityDay[] {
  const countsByDay = new Map<string, number>();
  records.forEach((record) => {
    const key = toLocalDateKey(new Date(record.completedAt));
    countsByDay.set(key, (countsByDay.get(key) ?? 0) + 1);
  });

  const today = startOfLocalDay(now);
  const todayKey = toLocalDateKey(today);

  const days: WeeklyActivityDay[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const date = addDays(today, -offset);
    const dateKey = toLocalDateKey(date);
    days.push({
      dateKey,
      label: date.toLocaleDateString(undefined, { weekday: "short" }),
      workoutsCompleted: countsByDay.get(dateKey) ?? 0,
      isToday: dateKey === todayKey,
    });
  }
  return days;
}

// Formats totals that can span multiple hours, e.g. "2h 35m". For a single
// workout's duration, prefer formatDuration in workout-format.ts instead.
export function formatTotalDuration(totalSeconds: number): string {
  const totalMinutes = Math.round(totalSeconds / 60);
  if (totalMinutes < 1) return `${Math.max(0, Math.round(totalSeconds))} sec`;
  if (totalMinutes < 60) return `${totalMinutes}m`;

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}m`;
}

// "Today at 10:30 AM" / "Yesterday at 6:20 PM" / "Aug 24 at 9:15 AM"
export function formatHistoryTimestamp(iso: string, now: Date = new Date()): string {
  const date = new Date(iso);
  const time = date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

  if (isSameLocalDay(date, now)) return `Today at ${time}`;
  if (isSameLocalDay(date, addDays(now, -1))) return `Yesterday at ${time}`;

  const day = date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  return `${day} at ${time}`;
}
