import { Elysia, t } from "elysia";
import { and, eq, type SQL } from "drizzle-orm";
import { users, roles, userRoles } from "../db/schema";

const userIdParam = t.Object({ id: t.String({ format: "uuid" }) });

export const usersRoutes = new Elysia({ prefix: "/users" })
  .get("/", async ({ db }) => db.select().from(users))
  .post(
    "/",
    async ({ body, db }) =>
      db
        .insert(users)
        .values(body)
        .returning()
        .then((rows) => rows[0]),
    {
      body: t.Object({
        email: t.String({ format: "email" }),
        name: t.String(),
        passwordHash: t.Optional(t.String()),
        isActive: t.Optional(t.Boolean()),
      }),
    }
  )
  .get(
    "/:id",
    async ({ params, db }) =>
      db
        .select()
        .from(users)
        .where(eq(users.id, params.id))
        .then((rows) => rows[0] ?? null),
    { params: userIdParam }
  )
  .patch(
    "/:id",
    async ({ params, body, db }) =>
      db
        .update(users)
        .set(body)
        .where(eq(users.id, params.id))
        .returning()
        .then((rows) => rows[0] ?? null),
    {
      params: userIdParam,
      body: t.Object({
        email: t.Optional(t.String({ format: "email" })),
        name: t.Optional(t.String()),
        passwordHash: t.Optional(t.String()),
        isActive: t.Optional(t.Boolean()),
      }),
    }
  )
  .delete(
    "/:id",
    async ({ params, db }) =>
      db.delete(users).where(eq(users.id, params.id)).returning().then((rows) => ({
        deleted: rows.length,
      })),
    { params: userIdParam }
  )
  .group("/roles", (app) =>
    app
      .get("/", async ({ db }) => db.select().from(roles))
      .post(
        "/",
        async ({ body, db }) =>
          db.insert(roles).values(body).returning().then((rows) => rows[0]),
        {
          body: t.Object({
            name: t.String(),
            description: t.Optional(t.String()),
          }),
        }
      )
      .patch(
        "/:id",
        async ({ params, body, db }) =>
          db
            .update(roles)
            .set(body)
            .where(eq(roles.id, params.id))
            .returning()
            .then((rows) => rows[0] ?? null),
        {
          params: userIdParam,
          body: t.Object({
            name: t.Optional(t.String()),
            description: t.Optional(t.String()),
          }),
        }
      )
      .delete(
        "/:id",
        async ({ params, db }) =>
          db
            .delete(roles)
            .where(eq(roles.id, params.id))
            .returning()
            .then((rows) => ({ deleted: rows.length })),
        { params: userIdParam }
      )
  )
  .group("/role-assignments", (app) =>
    app
      .get("/", async ({ query, db }) => {
        const filters: SQL<unknown>[] = [];
        if (query.userId) {
          filters.push(eq(userRoles.userId, query.userId));
        }
        if (query.roleId) {
          filters.push(eq(userRoles.roleId, query.roleId));
        }

        let clause: SQL<unknown> | undefined;
        for (const filter of filters) {
          clause = clause ? and(clause, filter) : filter;
        }

        const q = db.select().from(userRoles);
        return clause ? q.where(clause) : q;
      }, {
        query: t.Object({
          userId: t.Optional(t.String({ format: "uuid" })),
          roleId: t.Optional(t.String({ format: "uuid" })),
        }),
      })
      .post(
        "/",
        async ({ body, db }) =>
          db.insert(userRoles).values(body).returning().then((rows) => rows[0]),
        {
          body: t.Object({
            userId: t.String({ format: "uuid" }),
            roleId: t.String({ format: "uuid" }),
          }),
        }
      )
      .delete(
        "/",
        async ({ body, db }) =>
          db
            .delete(userRoles)
            .where(
              and(
                eq(userRoles.userId, body.userId),
                eq(userRoles.roleId, body.roleId)
              )
            )
            .returning()
            .then((rows) => ({ deleted: rows.length })),
        {
          body: t.Object({
            userId: t.String({ format: "uuid" }),
            roleId: t.String({ format: "uuid" }),
          }),
        }
      )
  );
