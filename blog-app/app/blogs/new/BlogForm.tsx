"use client"

import { useActionState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { createBlog, type BlogFormState } from "../../actions/blogs"
import { useNotification } from "../../components/NotificationContext"

const initialState: BlogFormState = {
  errors: {},
  values: { title: "", author: "", url: "" },
  success: false,
}

export default function BlogForm() {
  const router = useRouter()
  const { showNotification } = useNotification()
  const handledSuccessRef = useRef(false)
  const [state, formAction, isPending] = useActionState(createBlog, initialState)

  useEffect(() => {
    if (state.success && !handledSuccessRef.current) {
      handledSuccessRef.current = true
      showNotification("blog created", "success")
      router.push("/blogs")
      router.refresh()
    }
  }, [state.success, router, showNotification])

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      {state.errors?.form && (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
          {state.errors.form}
        </p>
      )}

      <div>
        <label
          htmlFor="title"
          className="mb-1 block text-sm font-medium text-slate-700"
        >
          Title
        </label>
        <input
          id="title"
          name="title"
          type="text"
          defaultValue={state.values?.title ?? ""}
          placeholder="e.g. Understanding Server Actions"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
        {state.errors?.title && (
          <p className="mt-1 text-sm text-red-600">{state.errors.title}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="author"
          className="mb-1 block text-sm font-medium text-slate-700"
        >
          Author
        </label>
        <input
          id="author"
          name="author"
          type="text"
          defaultValue={state.values?.author ?? ""}
          placeholder="e.g. Matti Luukkainen"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
        {state.errors?.author && (
          <p className="mt-1 text-sm text-red-600">{state.errors.author}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="url"
          className="mb-1 block text-sm font-medium text-slate-700"
        >
          URL
        </label>
        <input
          id="url"
          name="url"
          type="text"
          defaultValue={state.values?.url ?? ""}
          placeholder="https://example.com/article"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
        {state.errors?.url && (
          <p className="mt-1 text-sm text-red-600">{state.errors.url}</p>
        )}
      </div>

      <div className="pt-2">
        <button
          type="submit"
          data-testid="create-blog-button"
          disabled={isPending}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 active:scale-95 disabled:opacity-60"
        >
          {isPending ? "Creating..." : "Create"}
        </button>
      </div>
    </form>
  )
}