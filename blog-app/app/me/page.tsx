import { Suspense } from "react"
import Link from "next/link"
import { connection } from "next/server"
import { redirect } from "next/navigation"
import { desc, eq } from "drizzle-orm"
import { auth } from "@/auth"
import { db } from "@/db"
import { blogs, users } from "@/db/schema"
import { listUserReadingList } from "@/lib/reading-list"
import { markReadingListItemAsReadAction } from "@/app/blogs/reading-actions"
import ApiTokensManager from "./ApiTokensManager"
import { listUserApiTokens } from "./token-actions"

async function MeContent() {
  await connection()

  const session = await auth()
  const userId = Number(session?.user?.id)

  if (!session || !Number.isInteger(userId) || userId <= 0) {
    redirect("/login")
  }

  const [user] = await db
    .select({
      id: users.id,
      username: users.username,
      name: users.name,
    })
    .from(users)
    .where(eq(users.id, userId))

  if (!user) {
    redirect("/login")
  }

  const [userBlogs, tokens, readingListItems] = await Promise.all([
    db
      .select({
        id: blogs.id,
        title: blogs.title,
        author: blogs.author,
        likes: blogs.likes,
      })
      .from(blogs)
      .where(eq(blogs.userId, user.id))
      .orderBy(desc(blogs.id)),
    listUserApiTokens(user.id),
    listUserReadingList(user.id),
  ])

  const totalLikes = userBlogs.reduce((sum, item) => sum + item.likes, 0)
  const unreadBlogs = readingListItems.filter((blog) => !blog.isRead)
  const readBlogs = readingListItems.filter((blog) => blog.isRead)

  return (
    <div className="space-y-6">
      <div
        data-testid="user-profile"
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2
              data-testid="user-name"
              className="text-xl font-semibold text-slate-900"
            >
              {user.name}
            </h2>
            <p data-testid="user-username" className="text-sm text-slate-500">
              @{user.username}
            </p>
          </div>
          <Link
            href="/blogs/new"
            className="rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            New blog
          </Link>
        </div>

        <div className="mt-4 flex gap-6 text-sm text-slate-700">
          <span>
            <strong>{userBlogs.length}</strong> blogs
          </span>
          <span>
            <strong>{totalLikes}</strong> likes
          </span>
          <span>
            <strong>{readingListItems.length}</strong> saved to read
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h3 className="mb-3 text-base font-semibold text-slate-900">Your blogs</h3>
        {userBlogs.length === 0 ? (
          <p className="text-sm text-slate-500">
            No blogs created yet.{" "}
            <Link href="/blogs/new" className="font-medium text-indigo-600 hover:underline">
              Create your first blog
            </Link>
            .
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {userBlogs.map((blog) => (
              <li
                key={blog.id}
                className="flex items-center justify-between py-2.5 text-sm"
              >
                <div>
                  <Link
                    href={`/blogs/${blog.id}`}
                    className="font-medium text-indigo-600 hover:underline"
                  >
                    {blog.title}
                  </Link>
                  <span className="ml-2 text-slate-400">by {blog.author}</span>
                </div>
                <span className="text-slate-500">{blog.likes} likes</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div
        data-testid="reading-list-section"
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <h3 className="mb-3 text-base font-semibold text-slate-900">Reading list</h3>
        {readingListItems.length === 0 && (
          <p data-testid="empty-reading-list" className="text-sm text-slate-500">
            No blogs saved yet.{" "}
            <Link href="/blogs" className="font-medium text-indigo-600 hover:underline">
              Browse blogs
            </Link>
            .
          </p>
        )}
        <div className="mt-4 space-y-6">
          <section data-testid="unread-section">
            <h4 className="mb-2 text-sm font-semibold text-slate-800">
              Unread
            </h4>
            {unreadBlogs.length === 0 ? (
              <p data-testid="no-unread-blogs" className="text-sm text-slate-500">
                No unread blogs.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {unreadBlogs.map((blog) => (
                  <li
                    key={blog.id}
                    className="flex items-center justify-between gap-4 py-2.5 text-sm"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/blogs/${blog.id}`}
                        className="font-medium text-indigo-600 hover:underline"
                      >
                        {blog.title}
                      </Link>
                      <span className="ml-2 text-slate-400">by {blog.author}</span>
                    </div>
                    <form action={markReadingListItemAsReadAction.bind(null, blog.id)}>
                      <button
                        type="submit"
                        data-testid={`mark-read-${blog.id}`}
                        className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                      >
                        mark as read
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section data-testid="read-section">
            <h4 className="mb-2 text-sm font-semibold text-slate-800">Read</h4>
            {readBlogs.length === 0 ? (
              <p className="text-sm text-slate-500">No read blogs yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {readBlogs.map((blog) => (
                  <li key={blog.id} className="py-2.5 text-sm">
                    <Link
                      href={`/blogs/${blog.id}`}
                      className="font-medium text-indigo-600 hover:underline"
                    >
                      {blog.title}
                    </Link>
                    <span className="ml-2 text-slate-400">by {blog.author}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <ApiTokensManager initialTokens={tokens} />
    </div>
  )
}

export default function MePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">My profile</h1>
        <Link
          href="/blogs"
          className="text-sm font-medium text-slate-500 transition hover:text-indigo-600"
        >
          ← Back to blogs
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-xs">
            Loading profile...
          </div>
        }
      >
        <MeContent />
      </Suspense>
    </div>
  )
}