import Link from "next/link"
import { createBlog } from "../../actions/blogs"

const NewBlogPage = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Create a new blog
        </h2>
        <Link
          href="/blogs"
          className="text-sm font-medium text-slate-500 transition hover:text-indigo-600"
        >
          ← Back to blogs
        </Link>
      </div>

      <form
        action={createBlog}
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div>
          <label
            htmlFor="title"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Title
          </label>
          <input
            id="title"
            type="text"
            name="title"
            required
            placeholder="e.g. Understanding Server Actions"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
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
            type="text"
            name="author"
            required
            placeholder="e.g. Matti Luukkainen"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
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
            type="url"
            name="url"
            required
            placeholder="https://example.com/article"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 active:scale-95"
          >
            Create
          </button>
        </div>
      </form>
    </div>
  )
}

export default NewBlogPage