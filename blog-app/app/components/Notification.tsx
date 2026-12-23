"use client"

import { useNotification } from "./NotificationContext"

export default function Notification() {
  const { message, type } = useNotification()
  if (!message) return null

  return (
    <div
      data-testid="notification"
      className="mx-auto w-full max-w-3xl px-4 pt-4"
    >
      <div
        role="status"
        className={`rounded-lg border px-4 py-3 text-sm font-medium shadow-xs ${
          type === "success"
            ? "border-emerald-200 bg-emerald-600 text-white"
            : "border-red-200 bg-red-600 text-white"
        }`}
      >
        {message}
      </div>
    </div>
  )
}