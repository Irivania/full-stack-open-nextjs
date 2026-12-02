import Link from "next/link";

export default function Home() {
  return (
    <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-8 shadow-xs">
      <div className="space-y-2">
        <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          Full Stack Open — Next.js
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Welcome to Blog App
        </h1>
        <p className="max-w-xl text-sm leading-6 text-slate-600">
          Browse curated articles ranked by community likes, filter by title or
          author, and share new reading recommendations using Next.js App
          Router and Server Actions.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Link
          href="/blogs"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          Browse blogs
        </Link>
        <Link
          href="/blogs/new"
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
        >
          Create a new blog
        </Link>
      </div>
    </section>
  );
}