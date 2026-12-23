import { Suspense } from "react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { auth } from "@/auth"
import BlogForm from "./BlogForm"

async function ProtectedBlogForm() {
  const session = await auth()
  if (!session) {
    redirect("/login")
  }

  return <BlogForm />
}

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

      <Suspense
        fallback={
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-xs">
            Loading form...
          </div>
        }
      >
        <ProtectedBlogForm />
      </Suspense>
    </div>
  )
}

export default NewBlogPage