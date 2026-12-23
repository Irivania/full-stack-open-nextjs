import { neon } from "@neondatabase/serverless"
import { drizzle } from "drizzle-orm/neon-http"
import * as schema from "./schema"

function getDatabaseUrl(): string {
  const rawUrl = process.env.DATABASE_URL
  if (!rawUrl) {
    throw new Error("DATABASE_URL is not set")
  }

  const cleanedUrl = rawUrl.trim().replace(/^["']|["']$/g, "")
  if (!cleanedUrl.startsWith("postgresql://") && !cleanedUrl.startsWith("postgres://")) {
    throw new Error("DATABASE_URL must start with postgresql:// or postgres://")
  }

  return cleanedUrl
}

const sql = neon(getDatabaseUrl())

export const db = drizzle(sql, { schema })