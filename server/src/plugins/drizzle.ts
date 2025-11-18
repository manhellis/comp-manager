import { Elysia } from "elysia";
import type { DB } from "../db/client";
import { db, pool } from "../db/client";

export const drizzlePlugin = new Elysia({ name: "drizzle" })
  .decorate("db", db)
  .onStop(async () => {
    await pool.end();
  });

declare module "elysia" {
  interface Context {
    db: DB;
  }
}
