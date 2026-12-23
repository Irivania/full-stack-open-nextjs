import { defineConfig } from "drizzle-kit"
import { existsSync } from "node:fs"
import * as dotenv from "dotenv"

const envFile =
  process.env.CI === "true" ||
  process.env.NODE_ENV === "test" ||
  existsSync(".env.test")
    ? ".env.test"
    : ".env.local"

dotenv.config({ path: envFile, quiet: true })

export default defineConfig({
  schema: "./db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
})
