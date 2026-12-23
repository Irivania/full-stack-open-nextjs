import { defineConfig } from "@playwright/test"
import { existsSync } from "node:fs"
import dotenv from "dotenv"

const envFile =
  process.env.CI || existsSync(".env.test") ? ".env.test" : ".env.local"

dotenv.config({ path: envFile, quiet: true })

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
    reuseExistingServer: !process.env.CI,
  },
})
