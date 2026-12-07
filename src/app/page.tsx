import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { tasks } from "@/db/schema";
import { TaskBoard, type SerializedTask } from "@/components/TaskBoard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const version = process.env.APP_VERSION ?? "local-dev";
  let initialTasks: SerializedTask[] = [];
  let dbConnected = true;

  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(tasks)
      .orderBy(desc(tasks.createdAt));

    initialTasks = rows.map((row) => ({
      id: row.id,
      title: row.title,
      completed: row.completed,
      createdAt: row.createdAt.toISOString(),
    }));
  } catch (err) {
    console.error("Failed to fetch tasks:", err);
    dbConnected = false;
  }

  return (
    <main className="container">
      <header className="header">
        <h1>ECAM CI/CD Demo — TaskBoard</h1>
        <p className="subtitle">
          Next.js App Router + PostgreSQL 16 + Drizzle ORM + Docker + GitHub Actions
        </p>
        <div className="badges">
          <span className="badge badge-accent">
            Version : <code>{version}</code>
          </span>
          <span
            className={`badge ${dbConnected ? "badge-success" : "badge-danger"}`}
          >
            PostgreSQL : {dbConnected ? "Connecté" : "Indisponible"}
          </span>
        </div>
      </header>

      <TaskBoard initialTasks={initialTasks} />

      <footer className="footer">
        Endpoint de santé : <code>GET /api/health</code> — Stockage persistant via
        volume Docker <code>pgdata</code>
      </footer>
    </main>
  );
}
