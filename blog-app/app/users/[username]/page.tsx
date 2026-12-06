import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getUserByUsername } from "../../services/users"

const UserDetails = async ({
  params,
}: {
  params: Promise<{ username: string }>
}) => {
  const { username } = await params
  const user = await getUserByUsername(username)

  if (!user) {
    notFound()
  }

  return (
    <div className="space-y-6">
      <Link
        href="/users"
        className="inline-block text-sm font-medium text-slate-500 transition hover:text-indigo-600"
      >
        ← Back to users
      </Link>

      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            {user.name}
          </h2>
          <p className="text-sm text-slate-500">@{user.username}</p>
        </div>

        <div className="border-t border-slate-100 pt-4">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-600">
            Added blogs ({user.blogs.length})
          </h3>

          {user.blogs.length === 0 ? (
            <p className="text-sm text-slate-500">
              This user has not added any blogs yet.
            </p>
          ) : (
            <ul className="space-y-2">
              {user.blogs.map((blog) => (
                <li
                  key={blog.id}
                  className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-4 py-2.5 text-sm"
                >
                  <Link
                    href={`/blogs/${blog.id}`}
                    className="font-medium text-slate-800 hover:text-indigo-600"
                  >
                    {blog.title}
                  </Link>
                  <span className="text-xs font-medium text-slate-500">
                    {blog.likes} {blog.likes === 1 ? "like" : "likes"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  )
}

const UserPage = ({
  params,
}: {
  params: Promise<{ username: string }>
}) => {
  return (
    <Suspense fallback={<p className="text-sm text-slate-500">Loading user...</p>}>
      <UserDetails params={params} />
    </Suspense>
  )
}

export default UserPage