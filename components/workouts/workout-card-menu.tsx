"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { IconMoreHorizontal } from "@/components/ui/icons";
import { deleteWorkout } from "@/lib/utils/workout-storage";

interface WorkoutCardMenuProps {
  workoutId: string;
  workoutName: string;
}

export function WorkoutCardMenu({ workoutId, workoutName }: WorkoutCardMenuProps) {
  const [open, setOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function handleDeleteConfirm() {
    deleteWorkout(workoutId);
    setConfirmOpen(false);
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label="More options"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <IconMoreHorizontal className="h-4 w-4" />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label={`Options for ${workoutName}`}
          className="absolute right-0 top-full z-20 mt-1 w-44 overflow-hidden rounded-card border border-border bg-surface py-1 shadow-lg"
        >
          <Link
            href={`/workouts/${workoutId}/edit`}
            role="menuitem"
            onClick={() => setOpen(false)}
            className="block px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:bg-surface-hover"
          >
            Edit Workout
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              setConfirmOpen(true);
            }}
            className="block w-full px-4 py-2.5 text-left text-sm font-medium text-danger transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:bg-surface-hover"
          >
            Delete Workout
          </button>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmOpen}
        title="Delete Workout?"
        description={`Are you sure you want to delete "${workoutName}"? This action cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
