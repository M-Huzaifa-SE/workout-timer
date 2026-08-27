// Shared ceilings for interval durations and repeat counts (sets/rounds).
// Generous enough for serious/custom workouts while catching accidental or
// malicious absurd values (e.g. a mistyped extra digit, or a hand-crafted
// URL). Used by both the Quick Timer query-param sanitizer and the
// Create/Edit Workout and Quick Timer forms, so the two stay consistent.
export const MAX_INTERVAL_SECONDS = 3600; // 1 hour per work/rest interval
export const MAX_REPEAT_COUNT = 100; // sets per exercise, or quick-timer rounds
