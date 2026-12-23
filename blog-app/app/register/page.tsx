"use client"

import { useActionState } from "react"
import { registerUser, type RegisterFormState } from "../actions/users"

const initialState: RegisterFormState = {
  error: "",
  values: { username: "", name: "" },
}

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(registerUser, initialState)

  return (
    <div className="mx-auto max-w-md space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <h2 className="text-2xl font-bold tracking-tight text-slate-900">
        Register
      </h2>

      <form action={formAction} className="space-y-4">
        {state.error && (
          <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
            {state.error}
          </p>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700">
            Username
            <input
              type="text"
              name="username"
              required
              minLength={4}
              defaultValue={state.values?.username ?? ""}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">
            Name
            <input
              type="text"
              name="name"
              required
              defaultValue={state.values?.name ?? ""}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">
            Password
            <input
              type="password"
              name="password"
              required
              minLength={4}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">
            Confirm Password
            <input
              type="password"
              name="confirmPassword"
              required
              minLength={4}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {isPending ? "Registering..." : "Register"}
        </button>
      </form>
    </div>
  )
}