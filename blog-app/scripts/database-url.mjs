import { existsSync, readFileSync } from "node:fs"
import { parse } from "dotenv"

export function normalizeConnectionString(rawValue) {
  if (typeof rawValue !== "string") {
    return ""
  }

  let value = rawValue.trim().replace(/^psql\s+/i, "")
  value = value.replace(/^['"]|['"]$/g, "").trim()
  value = value
    .replace(/^(?:export\s+)?=?DATABASE_URL(?:_UNPOOLED)?\s*=\s*/i, "")
    .trim()
  value = value.replace(/^['"]|['"]$/g, "").trim()

  try {
    const parsed = new URL(value)
    if (
      parsed.protocol === "postgres:" ||
      parsed.protocol === "postgresql:"
    ) {
      return value
    }
  } catch {
    return ""
  }

  return ""
}

export function resolveDatabaseUrl(environment = process.env) {
  const candidates = [
    environment.DATABASE_URL_UNPOOLED,
    environment.DATABASE_URL,
  ]

  if (existsSync(".env.test")) {
    const testEnv = parse(readFileSync(".env.test", "utf8"))
    candidates.push(testEnv.DATABASE_URL_UNPOOLED, testEnv.DATABASE_URL)
  }

  for (const candidate of candidates) {
    const normalized = normalizeConnectionString(candidate)
    if (normalized) {
      return normalized
    }
  }

  throw new Error(
    "A valid PostgreSQL URL must be set in DATABASE_URL_UNPOOLED or DATABASE_URL (bare URI or KEY=URI) in the environment or blog-app/.env.test.",
  )
}
