import assert from "node:assert/strict"
import test from "node:test"
import { normalizeConnectionString } from "./database-url.mjs"

const uri = "postgresql://user:password@ep.example.neon.tech/neondb?sslmode=require"

test("accepts a bare PostgreSQL URI", () => {
  assert.equal(normalizeConnectionString(uri), uri)
})

test("removes copied environment-variable assignment prefixes", () => {
  assert.equal(normalizeConnectionString(`DATABASE_URL=${uri}`), uri)
  assert.equal(
    normalizeConnectionString(`=DATABASE_URL_UNPOOLED=${uri}`),
    uri,
  )
})

test("accepts a psql command containing a quoted URI", () => {
  assert.equal(normalizeConnectionString(`psql '${uri}'`), uri)
})

test("rejects values that are not PostgreSQL URLs", () => {
  assert.equal(normalizeConnectionString("DATABASE_URL=not-a-url"), "")
})
