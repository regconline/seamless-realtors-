import "server-only";
import postgres from "postgres";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

export const hasDb = Boolean(process.env.DATABASE_URL);

const g = globalThis as unknown as { _db?: PostgresJsDatabase<typeof schema> };

function make() {
  const client = postgres(process.env.DATABASE_URL as string, { prepare: false, max: 5, ssl: "require" });
  return drizzle(client, { schema });
}

export function db(): PostgresJsDatabase<typeof schema> {
  if (!hasDb) throw new Error("DATABASE_URL is not configured");
  if (!g._db) g._db = make();
  return g._db;
}
export { schema };
