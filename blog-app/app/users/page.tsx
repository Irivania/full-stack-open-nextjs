import { Suspense } from "react"
import Link from "next/link"
import { getUsers } from "../services/users"

const UsersList = async () => {
  const users = await getUsers()

  if (users.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
        No users found.
      </p>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
          <tr>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Username</th>
            <th className="px-4 py-3 text-right">Blogs created</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {users.map((user) => (
            <tr key={user.id} className="transition hover:bg-slate-50">
              <td className="px-4 py-3 font-medium text-slate-900">
                <Link
                  href={`/users/${user.username}`}
                  className="text-indigo-600 hover:underline"
                >
                  {user.name}
                </Link>
              </td>
              <td className="px-4 py-3 text-slate-500">@{user.username}</td>
              <td className="px-4 py-3 text-right font-semibold text-slate-700">
                {user.blogs.length}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const UsersPage = () => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight text-slate-900">
        Users
      </h2>
      <Suspense fallback={<p className="text-sm text-slate-500">Loading users...</p>}>
        <UsersList />
      </Suspense>
    </div>
  )
}

export default UsersPage