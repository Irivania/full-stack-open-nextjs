import { defineConfig } from "drizzle-kit"
import { existsSync, readFileSync } from "node:fs"
import * as dotenv from "dotenv"

const isTestEnvironment =
  process.env.CI === "true" ||
  process.env.NODE_ENV === "test" ||
  existsSync(".env.test")
const envFile = isTestEnvironment ? ".env.test" : ".env.local"

if (isTestEnvironment) {
  if (!existsSync(envFile)) {
    throw new Error("Test database commands require blog-app/.env.test.")
  }

  const testEnv = dotenv.parse(readFileSync(envFile))
  if (!testEnv.DATABASE_URL?.trim()) {
    throw new Error("DATABASE_URL must be set in blog-app/.env.test.")
  }
}

dotenv.config({ path: envFile, quiet: true, override: isTestEnvironment })

const databaseUrl =
  process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL
if (!databaseUrl) {
  throw new Error(`DATABASE_URL must be set in ${envFile}.`)
}

export default defineConfig({
  schema: "./db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: databaseUrl,
  },
})
