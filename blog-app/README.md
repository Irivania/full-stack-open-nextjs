This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## End-to-end tests

Playwright tests live in `tests/` and run from this directory. Use a dedicated
PostgreSQL test database: the suite resets its contents before each test.

Create `.env.test` with `DATABASE_URL`, `NEXTAUTH_SECRET`, and
`NEXTAUTH_URL=http://localhost:3000`. `DATABASE_URL_UNPOOLED` is optional and
is preferred for migration operations when available. Install the browser and
run:

```bash
npx playwright install chromium
node ./scripts/check-migrations-neon.mjs
node ./scripts/migrate-neon.mjs
npm run test:e2e
```

GitHub Actions uses repository secrets, applies each migration and its Drizzle
history record in one Neon HTTP transaction, verifies the migration state
read-only, and then runs the suite.

### Recovering a failed test-database migration

The migration runner logs the journal index, tag, and SQL filename before each
migration. If CI fails, inspect the failed job log and run
`node ./scripts/check-migrations-neon.mjs` from this directory. The checker only
reads public table names and `drizzle.__drizzle_migrations`; it never prints
connection details or changes the database.

Completed migrations are recorded in the same transaction as their SQL, so
rerunning `node ./scripts/migrate-neon.mjs` safely skips them and applies the
remaining journal entries. Do not manually insert migration-history rows. If
the checker reports a hash mismatch, history gap, or unexpected migration, stop
and inspect the dedicated Neon test branch. For an ambiguous or externally
partially modified test branch, reset/recreate that test branch from a clean
baseline, update its `DATABASE_URL` and optional `DATABASE_URL_UNPOOLED`
repository secrets, then rerun the workflow. Never reset a production branch.
