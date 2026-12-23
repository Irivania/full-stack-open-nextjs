import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { auth } from "@/auth"
import { isBlogInReadingList } from "@/lib/reading-list"
import { ReadingListButton } from "@/app/blogs/ReadingListButton"
import { getBlogById } from "../../services/blogs"
import { likeBlog } from "../../actions/blogs"

const BlogDetails = async ({
  params,
}: {
  params: Promise<{ id: string }>
}) => {
  const { id } = await params
  const blogId = Number(id)

  if (!Number.isInteger(blogId) || blogId <= 0) {
    notFound()
  }

  const blog = await getBlogById(blogId)

  if (!blog) {
    notFound()
  }

  const session = await auth()
  const sessionUserId = Number(session?.user?.id)
  const isAuthenticated = Boolean(
    session && Number.isInteger(sessionUserId) && sessionUserId > 0,
  )
  const initialSaved = isAuthenticated
    ? await isBlogInReadingList(sessionUserId, blog.id)
    : false

  return (
    <div className="space-y-6">
      <Link
        href="/blogs"
        className="inline-block text-sm font-medium text-slate-500 transition hover:text-indigo-600"
      >
        ← Back to blogs
      </Link>

      <article
        data-testid="blog-detail"
        className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="space-y-1">
          <h2
            data-testid="blog-title"
            className="text-2xl font-bold tracking-tight text-slate-900"
          >
            {blog.title}
          </h2>
          <p data-testid="blog-author" className="text-sm text-slate-500">
            Added by <span className="font-medium text-slate-700">{blog.author}</span>
          </p>
        </div>

        <div className="rounded-lg bg-slate-50 p-3 text-sm">
          <span className="font-medium text-slate-600">URL: </span>
          <a
            href={blog.url}
            target="_blank"
            rel="noreferrer"
            className="break-all text-indigo-600 hover:underline"
          >
            {blog.url}
          </a>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <span className="rounded-full bg-indigo-50 px-3.5 py-1.5 text-sm font-semibold text-indigo-700">
            {blog.likes} {blog.likes === 1 ? "like" : "likes"}
          </span>

          <div className="flex items-center gap-2.5">
            {isAuthenticated && (
              <ReadingListButton blogId={blog.id} initialSaved={initialSaved} />
            )}

            <form action={likeBlog}>
              <input type="hidden" name="id" value={blog.id} />
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 active:scale-95"
              >
                Like
              </button>
            </form>
          </div>
        </div>
      </article>
    </div>
  )
}

const BlogPage = ({
  params,
}: {
  params: Promise<{ id: string }>
}) => {
  return (
    <Suspense fallback={<p className="text-sm text-slate-500">Loading blog...</p>}>
      <BlogDetails params={params} />
    </Suspense>
  )
}

export default BlogPage