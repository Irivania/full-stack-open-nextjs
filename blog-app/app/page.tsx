import { readFileSync } from "node:fs";
import path from "node:path";
import Link from "next/link";

function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={index}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

function renderMarkdown(markdown: string) {
  const lines = markdown.split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keyPrefix: string) => {
    if (listItems.length > 0) {
      blocks.push(
        <ul
          key={`${keyPrefix}-ul`}
          className="list-disc space-y-1.5 pl-5 text-sm leading-6 text-slate-600"
        >
          {listItems.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ul>,
      );
      listItems = [];
    }
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList(`empty-${idx}`);
      return;
    }
    if (trimmed.startsWith("- ")) {
      listItems.push(trimmed.slice(2));
      return;
    }

    flushList(`before-${idx}`);

    if (trimmed.startsWith("## ")) {
      blocks.push(
        <h2
          key={idx}
          className="pt-2 text-base font-semibold text-slate-900"
        >
          {trimmed.slice(3)}
        </h2>,
      );
    } else {
      blocks.push(
        <p key={idx} className="max-w-2xl text-sm leading-6 text-slate-600">
          {renderInline(trimmed)}
        </p>,
      );
    }
  });

  flushList("end");
  return blocks;
}

export default function Home() {
  const filePath = path.join(process.cwd(), "content", "home.md");
  const markdown = readFileSync(filePath, "utf8");

  return (
    <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-8 shadow-xs">
      <div className="space-y-2">
        <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          Full Stack Open — Next.js
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Welcome to Blog App
        </h1>
        <div className="space-y-3 pt-1">{renderMarkdown(markdown)}</div>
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