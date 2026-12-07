import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

const { Pool } = pg;

const MAX_RETRIES = 10;
const RETRY_DELAY_MS = 2000;

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runMigrations() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is required to run migrations");
  }

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    const pool = new Pool({ connectionString });
    try {
      const db = drizzle(pool);
      await migrate(db, { migrationsFolder: "./drizzle" });
      console.log("[migrate] Drizzle migrations applied successfully.");
      await pool.end();
      return;
    } catch (err) {
      await pool.end().catch(() => {});
      console.warn(
        `[migrate] Attempt ${attempt}/${MAX_RETRIES} failed: ${err.message}`
      );
      if (attempt === MAX_RETRIES) {
        throw err;
      }
      await sleep(RETRY_DELAY_MS);
    }
  }
}

runMigrations().catch((err) => {
  console.error("[migrate] Fatal migration error:", err);
  process.exit(1);
});
