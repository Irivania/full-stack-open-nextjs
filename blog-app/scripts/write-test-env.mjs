import { writeFileSync } from "node:fs"
import { normalizeConnectionString } from "./database-url.mjs"

function unwrapEnvironmentValue(rawValue, key) {
  if (typeof rawValue !== "string") {
    return ""
  }

  let value = rawValue.trim().replace(/^['"]|['"]$/g, "").trim()
  value = value
    .replace(new RegExp(`^(?:export\\s+)?${key}\\s*=\\s*`, "i"), "")
    .trim()
  return value.replace(/^['"]|['"]$/g, "").trim()
}

function quoteDotenvValue(value) {
  return `"${value
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\r/g, "\\r")
    .replace(/\n/g, "\\n")}"`
}

const databaseUrl = normalizeConnectionString(process.env.DATABASE_URL)
const rawUnpooledUrl = process.env.DATABASE_URL_UNPOOLED
const databaseUrlUnpooled = normalizeConnectionString(rawUnpooledUrl)
const nextAuthSecret = unwrapEnvironmentValue(
  process.env.NEXTAUTH_SECRET,
  "NEXTAUTH_SECRET",
)
const nextAuthUrl = unwrapEnvironmentValue(
  process.env.NEXTAUTH_URL,
  "NEXTAUTH_URL",
)

if (!databaseUrl) {
  throw new Error(
    "DATABASE_URL must contain a PostgreSQL URI, optionally prefixed with DATABASE_URL=.",
  )
}
if (rawUnpooledUrl?.trim() && !databaseUrlUnpooled) {
  throw new Error(
    "DATABASE_URL_UNPOOLED must contain a PostgreSQL URI, optionally prefixed with DATABASE_URL_UNPOOLED=.",
  )
}
if (!nextAuthSecret) {
  throw new Error("NEXTAUTH_SECRET must be set.")
}
if (nextAuthUrl !== "http://localhost:3000") {
  throw new Error("NEXTAUTH_URL must be http://localhost:3000 for E2E tests.")
}

const lines = [
  `DATABASE_URL=${quoteDotenvValue(databaseUrl)}`,
  ...(databaseUrlUnpooled
    ? [`DATABASE_URL_UNPOOLED=${quoteDotenvValue(databaseUrlUnpooled)}`]
    : []),
  `NEXTAUTH_SECRET=${quoteDotenvValue(nextAuthSecret)}`,
  `NEXTAUTH_URL=${quoteDotenvValue(nextAuthUrl)}`,
]

writeFileSync(".env.test", `${lines.join("\n")}\n`, { mode: 0o600 })
console.log("Test environment written to .env.test.")
