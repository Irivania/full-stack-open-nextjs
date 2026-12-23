"use client"

import { useActionState } from "react"
import { registerUser, type RegisterFormState } from "../actions/users"

const initialState: RegisterFormState = {
  error: "",
  values: { username: "", name: "" },
}

export default function RegisterForm() {
  const [state, formAction, isPending] = useActionState(registerUser, initialState)

  return (
    <form action={formAction} className="space-y-4">
      {state.error && (
        <p
          data-testid={
            state.errorField === "username"
              ? "username-error"
              : state.errorField === "passwordConfirm"
                ? "passwordConfirm-error"
                : "registration-error"
          }
          className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700"
        >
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
            defaultValue={state.values?.username ?? ""}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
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
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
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
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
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
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
      </div>

      <button
        type="submit"
        data-testid="register-button"
        disabled={isPending}
        className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-60"
      >
        {isPending ? "Registering..." : "Register"}
      </button>
    </form>
  )
}