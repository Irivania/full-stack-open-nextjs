import { existsSync, readFileSync } from "node:fs"
import { neon } from "@neondatabase/serverless"
import { readMigrationFiles } from "drizzle-orm/migrator"
import { parse } from "dotenv"

const migrationsFolder = "./drizzle"
const migrationsSchema = "drizzle"
const migrationsTable = "__drizzle_migrations"

function normalizeConnectionString(rawValue) {
  if (typeof rawValue !== "string") {
    return ""
  }

  return rawValue
    .trim()
    .replace(/^psql\s+/i, "")
    .replace(/^['"]|['"]$/g, "")
    .trim()
}

function resolveDatabaseUrl() {
  const envCandidates = [
    process.env.DATABASE_URL_UNPOOLED,
    process.env.DATABASE_URL,
  ]

  if (existsSync(".env.test")) {
    const testEnv = parse(readFileSync(".env.test", "utf8"))
    envCandidates.push(testEnv.DATABASE_URL_UNPOOLED, testEnv.DATABASE_URL)
  }

  for (const candidate of envCandidates) {
    const normalized = normalizeConnectionString(candidate)
    if (!normalized) {
      continue
    }

    try {
      const parsed = new URL(normalized)
      if (parsed.protocol === "postgres:" || parsed.protocol === "postgresql:") {
        return normalized
      }
    } catch {
      // Tenta o próximo candidato válido.
    }
  }

  throw new Error(
    "A valid DATABASE_URL_UNPOOLED or DATABASE_URL must be set in the environment or in blog-app/.env.test.",
  )
}

const databaseUrl = resolveDatabaseUrl()

const journal = JSON.parse(
  readFileSync(`${migrationsFolder}/meta/_journal.json`, "utf8"),
)
const migrations = readMigrationFiles({ migrationsFolder })
if (journal.entries.length !== migrations.length) {
  throw new Error("Drizzle migration journal and SQL files do not match.")
}

const entries = journal.entries.map((entry, index) => ({
  ...entry,
  ...migrations[index],
  file: `${entry.tag}.sql`,
}))
const sql = neon(databaseUrl)

await sql.transaction((tx) => [
  tx.query(`CREATE SCHEMA IF NOT EXISTS "${migrationsSchema}"`),
  tx.query(
    `CREATE TABLE IF NOT EXISTS "${migrationsSchema}"."${migrationsTable}" (
      id SERIAL PRIMARY KEY,
      hash text NOT NULL,
      created_at bigint
    )`,
  ),
])

const recordedRows = await sql.query(
  `SELECT hash, created_at::text AS created_at
   FROM "${migrationsSchema}"."${migrationsTable}"
   ORDER BY created_at, id`,
)
const expectedByTimestamp = new Map(
  entries.map((entry, index) => [String(entry.folderMillis), { entry, index }]),
)
const recordedIndexes = new Set()

for (const row of recordedRows) {
  const migration = expectedByTimestamp.get(row.created_at)
  if (!migration) {
    throw new Error(
      `Migration history contains an unknown timestamp (${row.created_at}); inspect the test database before applying migrations.`,
    )
  }
  if (row.hash !== migration.entry.hash) {
    throw new Error(
      `Migration history hash differs for idx=${migration.entry.idx} tag=${migration.entry.tag} file=${migration.entry.file}; inspect or reset the test database.`,
    )
  }
  if (recordedIndexes.has(migration.index)) {
    throw new Error(
      `Migration history contains a duplicate record for ${migration.entry.file}.`,
    )
  }
  recordedIndexes.add(migration.index)
}

let encounteredPending = false
for (const [index, migration] of entries.entries()) {
  if (recordedIndexes.has(index)) {
    if (encounteredPending) {
      throw new Error(
        `Migration history has a gap before idx=${migration.idx} tag=${migration.tag} file=${migration.file}; inspect or reset the test database.`,
      )
    }
    continue
  }

  encounteredPending = true
  console.error(
    `[migrate-neon] Applying idx=${migration.idx} tag=${migration.tag} file=${migration.file}`,
  )

  try {
    await sql.transaction((tx) => [
      ...migration.sql
        .filter((statement) => statement.trim())
        .map((statement) => tx.query(statement)),
      tx.query(
        `INSERT INTO "${migrationsSchema}"."${migrationsTable}" (hash, created_at)
         VALUES ($1, $2)`,
        [migration.hash, migration.folderMillis],
      ),
    ])
  } catch (error) {
    console.error(
      `[migrate-neon] Failed idx=${migration.idx} tag=${migration.tag} file=${migration.file}; the migration transaction was rolled back.`,
    )
    throw error
  }

  console.error(
    `[migrate-neon] Applied idx=${migration.idx} tag=${migration.tag} file=${migration.file}`,
  )
}

console.log("Drizzle migration history matches the local journal.")