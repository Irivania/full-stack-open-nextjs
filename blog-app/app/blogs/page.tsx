import { Suspense } from "react"
import Link from "next/link"
import { getBlogs } from "../services/blogs"

type BlogsPageProps = {
  searchParams: Promise<{ search?: string; author?: string }>
}

const BlogsList = async ({ searchParams }: BlogsPageProps) => {
  const { search, author } = await searchParams
  const query = (search ?? "").trim().toLowerCase()
  const selectedAuthor = (author ?? "").trim()

  const allBlogs = await getBlogs()
  const authors = Array.from(new Set(allBlogs.map((blog) => blog.author)))

  const blogs = [...allBlogs]
    .filter((blog) => {
      const matchesQuery =
        !query ||
        blog.title.toLowerCase().includes(query) ||
        blog.author.toLowerCase().includes(query)

      const matchesAuthor =
        !selectedAuthor || blog.author === selectedAuthor

      return matchesQuery && matchesAuthor
    })
    .sort((a, b) => b.likes - a.likes)

  return (
    <div className="space-y-6">
      <form
        method="GET"
        action="/blogs"
        className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
      >
        <div className="min-w-[200px] flex-1">
          <label
            htmlFor="search"
            className="mb-1 block text-xs font-medium text-slate-600"
          >
            Search
          </label>
          <input
            id="search"
            type="search"
            name="search"
            data-testid="filter-input"
            defaultValue={search ?? ""}
            placeholder="Search by title or author..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="min-w-[180px]">
          <label
            htmlFor="author"
            className="mb-1 block text-xs font-medium text-slate-600"
          >
            Author
          </label>
          <select
            id="author"
            name="author"
            defaultValue={selectedAuthor}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All authors</option>
            {authors.map((authorName) => (
              <option key={authorName} value={authorName}>
                {authorName}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            data-testid="search-button"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            Filter
          </button>
          {(query || selectedAuthor) && (
            <Link
              href="/blogs"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              Clear
            </Link>
          )}
        </div>
      </form>

      {blogs.length === 0 ? (
        <p
          data-testid="blogs-empty"
          className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500"
        >
          No blogs found matching the current filters.
        </p>
      ) : (
        <ul data-testid="blogs-list" className="space-y-3">
          {blogs.map((blog) => (
            <li
              key={blog.id}
              className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-indigo-200"
            >
              <div className="space-y-1">
                <Link
                  href={`/blogs/${blog.id}`}
                  className="text-base font-semibold text-slate-900 hover:text-indigo-600"
                >
                  {blog.title}
                </Link>
                <p className="text-sm text-slate-500">
                  by <span className="font-medium text-slate-700">{blog.author}</span>{" "}
                  —{" "}
                  <a
                    href={blog.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-600 hover:underline"
                  >
                    {blog.url}
                  </a>
                </p>
              </div>

              <span className="shrink-0 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                {blog.likes} {blog.likes === 1 ? "like" : "likes"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

const BlogsPage = ({ searchParams }: BlogsPageProps) => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight text-slate-900">
        Blogs
      </h2>
      <Suspense fallback={<p className="text-sm text-slate-500">Loading blogs...</p>}>
        <BlogsList searchParams={searchParams} />
      </Suspense>
    </div>
  )
}

export default BlogsPage