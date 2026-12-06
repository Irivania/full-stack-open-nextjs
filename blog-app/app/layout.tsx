import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Blog App - Full Stack Open Next.js",
  description: "Blog application built with Next.js",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans">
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
                className="rounded-md px-2.5 py-1.5 transition hover:bg-slate-100 hover:text-slate-900"
              >
                Blogs
              </Link>
              <Link
                href="/users"
                className="rounded-md px-2.5 py-1.5 transition hover:bg-slate-100 hover:text-slate-900"
              >
                Users
              </Link>
              <Link
                href="/blogs/new"
                className="rounded-md bg-indigo-600 px-3 py-1.5 text-white transition hover:bg-indigo-700"
              >
                Create new
              </Link>
            </div>
          </nav>
        </header>

        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}