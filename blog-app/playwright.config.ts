import { defineConfig } from "@playwright/test"
import { existsSync, readFileSync } from "node:fs"
import dotenv from "dotenv"

const envFile = ".env.test"
if (!existsSync(envFile)) {
  throw new Error(
    "Playwright requires blog-app/.env.test; refusing to use development environment variables.",
  )
}

const testEnv = dotenv.parse(readFileSync(envFile))
for (const key of ["DATABASE_URL", "NEXTAUTH_SECRET", "NEXTAUTH_URL"]) {
  if (!testEnv[key]?.trim()) {
    throw new Error(`${key} must be set in blog-app/.env.test.`)
  }
}

dotenv.config({ path: envFile, quiet: true, override: true })
process.env.AUTH_SECRET = testEnv.NEXTAUTH_SECRET
process.env.AUTH_URL = testEnv.NEXTAUTH_URL

export default defineConfig({
  testDir: "./tests",
  workers: 1,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? "html" : "list",
  use: {
    baseURL: "http://localhost:3000",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: false,
    env: {
      ...process.env,
      AUTH_SECRET: testEnv.NEXTAUTH_SECRET,
      AUTH_URL: testEnv.NEXTAUTH_URL,
    },
  },
})
