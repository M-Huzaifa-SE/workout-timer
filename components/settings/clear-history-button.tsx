"use client";

import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { clearHistory } from "@/lib/utils/history-storage";

export function ClearHistoryButton() {
  const [confirmOpen, setConfirmOpen] = useState(false);

  function handleConfirm() {
    clearHistory();
    setConfirmOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirmOpen(true)}
        className="w-full py-3 text-left text-sm font-medium text-danger transition-colors hover:text-danger/80"
      >
        Clear Workout History
      </button>

      <ConfirmDialog
        open={confirmOpen}
        title="Clear workout history?"
        description="This will permanently delete all recorded workout history, including your stats and streak. This action cannot be undone."
        confirmLabel="Clear History"
        cancelLabel="Cancel"
        onConfirm={handleConfirm}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
