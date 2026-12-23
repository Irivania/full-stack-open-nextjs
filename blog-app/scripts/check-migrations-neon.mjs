import { readFileSync } from "node:fs"
import { neon } from "@neondatabase/serverless"
import { readMigrationFiles } from "drizzle-orm/migrator"
import { parse } from "dotenv"

const migrationsFolder = "./drizzle"
const migrationsSchema = "drizzle"
const migrationsTable = "__drizzle_migrations"
const env = parse(readFileSync(".env.test"))
const databaseUrl = env.DATABASE_URL_UNPOOLED || env.DATABASE_URL

if (!databaseUrl) {
  throw new Error(
    "DATABASE_URL or DATABASE_URL_UNPOOLED must be set in blog-app/.env.test.",
  )
}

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

const [publicTables, migrationTable] = await sql.transaction(
  (tx) => [
    tx.query(
      `SELECT table_name
       FROM information_schema.tables
       WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
       ORDER BY table_name`,
    ),
    tx.query(
      "SELECT to_regclass($1) IS NOT NULL AS present",
      [`${migrationsSchema}.${migrationsTable}`],
    ),
  ],
  { readOnly: true },
)

console.log("Public tables:")
if (publicTables.length === 0) {
  console.log("  (none)")
} else {
  for (const row of publicTables) console.log(`  ${row.table_name}`)
}

const hasMigrationTable = migrationTable[0]?.present === true
let recordedRows = []
if (hasMigrationTable) {
  const [rows] = await sql.transaction(
    (tx) => [
      tx.query(
        `SELECT hash, created_at::text AS created_at
         FROM "${migrationsSchema}"."${migrationsTable}"
         ORDER BY created_at, id`,
      ),
    ],
    { readOnly: true },
  )
  recordedRows = rows
}

const expectedByTimestamp = new Map(
  entries.map((entry, index) => [String(entry.folderMillis), { entry, index }]),
)
const recordedIndexes = new Set()
let hasProblems = !hasMigrationTable

console.log(`\n${migrationsSchema}.${migrationsTable}:`)
if (!hasMigrationTable) {
  console.log("  (missing)")
}

for (const row of recordedRows) {
  const migration = expectedByTimestamp.get(row.created_at)
  if (!migration) {
    console.log(`  [unexpected] created_at=${row.created_at}`)
    hasProblems = true
    continue
  }
  if (row.hash !== migration.entry.hash) {
    console.log(
      `  [hash mismatch] idx=${migration.entry.idx} tag=${migration.entry.tag} file=${migration.entry.file}`,
    )
    hasProblems = true
    continue
  }
  if (recordedIndexes.has(migration.index)) {
    console.log(
      `  [duplicate] idx=${migration.entry.idx} tag=${migration.entry.tag} file=${migration.entry.file}`,
    )
    hasProblems = true
    continue
  }
  recordedIndexes.add(migration.index)
}

let encounteredPending = false
for (const [index, migration] of entries.entries()) {
  if (recordedIndexes.has(index)) {
    if (encounteredPending) {
      console.log(
        `  [history gap] idx=${migration.idx} tag=${migration.tag} file=${migration.file}`,
      )
      hasProblems = true
      continue
    }
    console.log(
      `  [applied] idx=${migration.idx} tag=${migration.tag} file=${migration.file}`,
    )
    continue
  }
  encounteredPending = true
  console.log(
    `  [pending] idx=${migration.idx} tag=${migration.tag} file=${migration.file}`,
  )
  hasProblems = true
}

if (hasProblems) {
  console.error(
    "\nMigration state needs review; no database changes were made.",
  )
  process.exitCode = 1
} else {
  console.log("\nMigration history matches the local journal; no changes made.")
}
