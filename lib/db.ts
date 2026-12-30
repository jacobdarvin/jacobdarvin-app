import "server-only";
import postgres, { type Sql } from "postgres";

// Kept on `globalThis` so hot reloads in development reuse the connections.
const store = globalThis as typeof globalThis & { __sql?: Sql };

/** The database client; connects on the first query, not on import. */
export function db() {
  if (store.__sql) {
    return store.__sql;
  }

  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }
  // Encrypted over Railway's public proxy; its private network may not offer TLS.
  return (store.__sql = postgres(url, { max: 5, ssl: "prefer" }));
}
