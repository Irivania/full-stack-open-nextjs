"use client"

import Link from "next/link"
import { useSession, signOut } from "next-auth/react"

export default function NavBar() {
  const { data: session } = useSession()

  return (
    <header className="border-b border-slate-200 bg-white shadow-xs">
      <nav className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
        <Link
          href="/blogs"
          className="text-lg font-bold tracking-tight text-indigo-600"
        >
          Blog App
        </Link>
        <div className="flex items-center gap-4 text-sm font-medium text-slate-600">
          <Link
            href="/"
            className="rounded-md px-2.5 py-1.5 transition hover:bg-slate-100 hover:text-slate-900"
          >
            Home
          </Link>
          <Link
            href="/blogs"
            aria-label="blogs"
            className="rounded-md px-2.5 py-1.5 transition hover:bg-slate-100 hover:text-slate-900"
          >
            Blogs
          </Link>
          <Link
            href="/users"
            aria-label="users"
            className="rounded-md px-2.5 py-1.5 transition hover:bg-slate-100 hover:text-slate-900"
          >
            Users
          </Link>
          {session ? (
            <>
              <Link
                href="/me"
                aria-label="me"
                className="rounded-md px-2.5 py-1.5 transition hover:bg-slate-100 hover:text-slate-900"
              >
                Me
              </Link>
              <Link
                href="/blogs/new"
                className="rounded-md bg-indigo-600 px-3 py-1.5 text-white transition hover:bg-indigo-700"
              >
                Create new
              </Link>
              <em className="text-slate-500">
                {session.user?.name} logged in
              </em>
              <button
                type="button"
                onClick={() => signOut()}
                className="rounded-md border border-slate-300 px-2.5 py-1.5 transition hover:bg-slate-100 hover:text-slate-900"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                aria-label="login"
                className="rounded-md px-2.5 py-1.5 transition hover:bg-slate-100 hover:text-slate-900"
              >
                Login
              </Link>
              <Link
                href="/register"
                aria-label="register"
                className="rounded-md bg-indigo-600 px-3 py-1.5 text-white transition hover:bg-indigo-700"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}