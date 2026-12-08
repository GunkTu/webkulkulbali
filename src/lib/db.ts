import mysql from "mysql2/promise";

declare global {
  var __kulkulPool: mysql.Pool | undefined;
}

function createPool() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL belum diatur di .env");
  }
  return mysql.createPool({
    uri: url,
    waitForConnections: true,
    connectionLimit: 10,
    dateStrings: false,
  });
}

// Reuse a single pool across hot reloads in dev.
export const pool = globalThis.__kulkulPool ?? createPool();
if (process.env.NODE_ENV !== "production") {
  globalThis.__kulkulPool = pool;
}

export async function query<T = unknown>(
  sql: string,
  params: unknown[] = [],
): Promise<T[]> {
  const [rows] = await pool.query(sql, params);
  return rows as T[];
}

export async function queryOne<T = unknown>(
  sql: string,
  params: unknown[] = [],
): Promise<T | null> {
  const rows = await query<T>(sql, params);
  return rows[0] ?? null;
}
