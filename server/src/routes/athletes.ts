import { Elysia, t } from "elysia";
import { eq } from "drizzle-orm";
import { athletes, eventAthletes } from "../db/schema";

export const athletesRoutes = new Elysia()
  .group("/athletes", (app) =>
    app
      .get("/", async ({ db }) => db.select().from(athletes))
      .post(
        "/",
        async ({ body, db }) =>
          db.insert(athletes).values(body).returning().then((rows) => rows[0]),
        {
          body: t.Object({
            fullName: t.String(),
            dateOfBirth: t.Optional(t.String({ format: "date" })),
            licenseNumber: t.Optional(t.String()),
          }),
        }
      )
      .patch(
        "/:id",
        async ({ params, body, db }) =>
          db
            .update(athletes)
            .set(body)
            .where(eq(athletes.id, params.id))
            .returning()
            .then((rows) => rows[0] ?? null),
        {
          params: t.Object({ id: t.String({ format: "uuid" }) }),
          body: t.Object({
            fullName: t.Optional(t.String()),
            dateOfBirth: t.Optional(t.String({ format: "date" })),
            licenseNumber: t.Optional(t.String()),
          }),
        }
      )
  )
  .group("/events/:eventId/athletes", (app) =>
    app
      .get(
        "/",
        async ({ params, db }) =>
          db
            .select()
            .from(eventAthletes)
            .where(eq(eventAthletes.eventId, params.eventId)),
        { params: t.Object({ eventId: t.String({ format: "uuid" }) }) }
      )
      .post(
        "/",
        async ({ params, body, db }) =>
          db
            .insert(eventAthletes)
            .values({ ...body, eventId: params.eventId })
            .returning()
            .then((rows) => rows[0]),
        {
          params: t.Object({ eventId: t.String({ format: "uuid" }) }),
          body: t.Object({
            athleteId: t.Optional(t.String({ format: "uuid" })),
            categoryId: t.String({ format: "uuid" }),
            bibNumber: t.String(),
            displayName: t.String(),
            qrToken: t.String(),
          }),
        }
      )
      .patch(
        "/:eventAthleteId",
        async ({ params, body, db }) =>
          db
            .update(eventAthletes)
            .set(body)
            .where(eq(eventAthletes.id, params.eventAthleteId))
            .returning()
            .then((rows) => rows[0] ?? null),
        {
          params: t.Object({
            eventId: t.String({ format: "uuid" }),
            eventAthleteId: t.String({ format: "uuid" }),
          }),
          body: t.Object({
            athleteId: t.Optional(t.String({ format: "uuid" })),
            categoryId: t.Optional(t.String({ format: "uuid" })),
            bibNumber: t.Optional(t.String()),
            displayName: t.Optional(t.String()),
            qrToken: t.Optional(t.String()),
          }),
        }
      )
      .delete(
        "/:eventAthleteId",
        async ({ params, db }) =>
          db
            .delete(eventAthletes)
            .where(eq(eventAthletes.id, params.eventAthleteId))
            .returning()
            .then((rows) => ({ deleted: rows.length })),
        {
          params: t.Object({
            eventId: t.String({ format: "uuid" }),
            eventAthleteId: t.String({ format: "uuid" }),
          }),
        }
      )
  );
