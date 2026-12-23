import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { mkdtempSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"
import { fileURLToPath } from "node:url"
import { parse } from "dotenv"

test("writes normalized test environment values without exposing them", () => {
  const directory = mkdtempSync(join(tmpdir(), "blog-app-test-env-"))
  const script = new URL("./write-test-env.mjs", import.meta.url)
  const databaseUrl =
    "postgresql://user:password@ep.example.neon.tech/neondb?sslmode=require"

  try {
    const output = execFileSync(process.execPath, [fileURLToPath(script)], {
      cwd: directory,
      encoding: "utf8",
      env: {
        ...process.env,
        DATABASE_URL: `DATABASE_URL=${databaseUrl}`,
        DATABASE_URL_UNPOOLED: `=DATABASE_URL_UNPOOLED=${databaseUrl}`,
        NEXTAUTH_SECRET: "NEXTAUTH_SECRET=test-secret",
        NEXTAUTH_URL: "NEXTAUTH_URL=http://localhost:3000",
      },
    })
    const written = parse(readFileSync(join(directory, ".env.test"), "utf8"))

    assert.equal(written.DATABASE_URL, databaseUrl)
    assert.equal(written.DATABASE_URL_UNPOOLED, databaseUrl)
    assert.equal(written.NEXTAUTH_SECRET, "test-secret")
    assert.equal(written.NEXTAUTH_URL, "http://localhost:3000")
    assert.equal(output, "Test environment written to .env.test.\n")
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})
