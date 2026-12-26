import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { getDatabaseUrl } from "@/lib/env";
import * as schema from "./schema";

export type Database = PostgresJsDatabase<typeof schema>;

export interface PostgresPoolConfig {
  prepare: false;
  max: number;
  idle_timeout: number;
  connect_timeout: number;
}

const globalForDb = globalThis as typeof globalThis & {
  __kanbanDbInstance?: Database;
};

/**
 * Computes conservative Postgres connection pool settings for serverless production
 * isolates (max 1 connection per isolate) vs local Next.js HMR development.
 */
export function getPostgresPoolConfig(
  nodeEnv: string | undefined = process.env.NODE_ENV
): PostgresPoolConfig {
  return {
    prepare: false,
    max: nodeEnv === "production" ? 1 : 5,
    idle_timeout: 20,
    connect_timeout: 10,
  };
}

/**
 * Returns a lazy singleton Drizzle database client cached on globalThis.
 * Defers reading DATABASE_URL until actually invoked at runtime.
 */
export function getDb(): Database {
  if (!globalForDb.__kanbanDbInstance) {
    const client = postgres(getDatabaseUrl(), getPostgresPoolConfig());
    globalForDb.__kanbanDbInstance = drizzle(client, { schema });
  }
  return globalForDb.__kanbanDbInstance;
}
