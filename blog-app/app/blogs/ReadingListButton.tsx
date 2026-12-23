"use client"

import { useTransition } from "react"
import { toggleReadingListAction } from "./reading-actions"

type ReadingListButtonProps = {
  blogId: number
  initialSaved: boolean
  compact?: boolean
}

export function ReadingListButton({
  blogId,
  initialSaved,
  compact = false,
}: ReadingListButtonProps) {
  const [isPending, startTransition] = useTransition()

  function handleToggle() {
    startTransition(async () => {
      await toggleReadingListAction(blogId, initialSaved)
    })
  }

  return (
    <button
      type="button"
      data-testid={!compact ? "add-to-reading-list-button" : undefined}
      onClick={handleToggle}
      disabled={isPending}
      aria-pressed={initialSaved}
      className={
        compact
          ? `rounded-md border px-2.5 py-1 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
              initialSaved
                ? "border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200"
                : "border-slate-900 bg-slate-900 text-white hover:bg-slate-800"
            }`
          : `rounded-lg border px-3.5 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
              initialSaved
                ? "border-slate-300 bg-white text-slate-800 hover:bg-slate-100"
                : "border-slate-900 bg-slate-900 text-white hover:bg-slate-800"
            }`
      }
    >
      {isPending
        ? initialSaved
          ? "A remover..."
          : "A guardar..."
        : initialSaved
          ? "Remover da lista"
          : "Guardar na lista"}
    </button>
  )
}