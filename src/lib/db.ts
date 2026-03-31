import postgres from "postgres";
import { getServerEnv } from "@/lib/env";

type SqlClient = ReturnType<typeof postgres>;

declare global {
  var __qrTransformerSql: SqlClient | undefined;
}

export function getDb() {
  if (!globalThis.__qrTransformerSql) {
    const env = getServerEnv();

    globalThis.__qrTransformerSql = postgres(env.databaseUrl, {
      idle_timeout: 20,
      max: 5,
      prepare: false,
      ssl: "require",
    });
  }

  return globalThis.__qrTransformerSql;
}
