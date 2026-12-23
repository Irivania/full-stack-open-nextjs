"use client"

import { useActionState, useState, useTransition } from "react"
import {
  createApiTokenAction,
  revokeApiTokenAction,
  type TokenActionState,
} from "./token-actions"

type TokenSummary = {
  id: number
  name: string
  createdAt: Date | string
  lastUsedAt: Date | string | null
  revokedAt: Date | string | null
}

const initialState: TokenActionState = {}

export default function ApiTokensManager({
  initialTokens,
}: {
  initialTokens: TokenSummary[]
}) {
  const [state, formAction, isPending] = useActionState(
    createApiTokenAction,
    initialState,
  )
  const [copied, setCopied] = useState(false)
  const [isRevoking, startRevokeTransition] = useTransition()

  async function handleCopy(token: string) {
    await navigator.clipboard.writeText(token)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div
      data-testid="api-token-section"
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      <h3 className="text-base font-semibold text-slate-900">API Tokens</h3>
      <p className="mt-1 text-sm text-slate-500">
        Generate personal tokens for API access. The raw token is shown only once.
      </p>

      <form action={formAction} className="mt-4 flex flex-wrap gap-3">
        <input
          type="text"
          name="name"
          required
          minLength={2}
          maxLength={60}
          defaultValue="My API token"
          placeholder="e.g. CLI script"
          className="min-w-56 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-hidden"
        />
        <button
          type="submit"
          data-testid="generate-token-button"
          disabled={isPending}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50"
        >
          {isPending ? "Generating..." : "Generate token"}
        </button>
      </form>

      {state.error ? (
        <p className="mt-3 text-sm font-medium text-red-600">{state.error}</p>
      ) : null}

      {state.rawToken ? (
        <div
          data-testid="token-display"
          className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm"
        >
          <p className="font-semibold text-amber-900">
            Copy this token now — it will not be shown again:
          </p>
          <div className="mt-2 flex items-center justify-between gap-2">
            <code
              data-testid="api-token"
              className="break-all rounded bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900"
            >
              {state.rawToken}
            </code>
            <button
              type="button"
              onClick={() => handleCopy(state.rawToken!)}
              className="shrink-0 rounded-md border border-amber-400 bg-white px-3 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100"
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      ) : null}

      <ul className="mt-5 divide-y divide-slate-100">
        {initialTokens.length === 0 ? (
          <li
            data-testid="no-token-message"
            className="py-3 text-sm text-slate-500"
          >
            No tokens created yet.
          </li>
        ) : (
          initialTokens.map((token) => {
            const isRevoked = Boolean(token.revokedAt)
            return (
              <li
                key={token.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <p className="font-medium text-slate-900">{token.name}</p>
                  <p className="text-xs text-slate-500">
                    Created {new Date(token.createdAt).toLocaleDateString()}
                    {token.lastUsedAt
                      ? ` · Last used ${new Date(token.lastUsedAt).toLocaleDateString()}`
                      : ""}
                  </p>
                </div>

                {isRevoked ? (
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                    Revoked
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={isRevoking}
                    onClick={() =>
                      startRevokeTransition(() => {
                        void revokeApiTokenAction(token.id)
                      })
                    }
                    className="rounded-md border border-red-200 px-3 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    Revoke
                  </button>
                )}
              </li>
            )
          })
        )}
      </ul>
    </div>
  )
}