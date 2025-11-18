import { Elysia } from "elysia";
import { sql } from "drizzle-orm";
import { openapi } from "@elysiajs/openapi";
import { cors } from "@elysiajs/cors";
import { drizzlePlugin } from "./plugins/drizzle";
import { apiRoutes } from "./routes";

const corsOrigin = process.env.CORS_ORIGIN ?? "*";

const app = new Elysia()
  .use(cors({ origin: corsOrigin }))
  .use(drizzlePlugin)
  .use(openapi())
  .use(apiRoutes)
  .get("/", () => "Hello Elysia")
  .get("/health", async ({ db }) => {
    await db.execute(sql`select 1`);
    return { status: "ok" };
  })
  .listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
export type App = typeof app 