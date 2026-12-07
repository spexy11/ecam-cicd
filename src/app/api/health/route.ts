import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { getDb } from "@/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const version = process.env.APP_VERSION ?? "local-dev";

  try {
    const db = getDb();
    await db.execute(sql`SELECT 1`);
    return NextResponse.json(
      {
        status: "ok",
        database: "connected",
        version,
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Healthcheck failed:", err);
    return NextResponse.json(
      {
        status: "error",
        database: "disconnected",
        version,
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
