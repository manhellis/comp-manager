import { Elysia, t } from "elysia";
import { and, eq } from "drizzle-orm";
import { scoreFlags } from "../db/schema";

export const flagsRoutes = new Elysia({ prefix: "/events/:eventId/flags" })
  .get(
    "/",
    async ({ params, query, db }) => {
      const filters = [eq(scoreFlags.eventId, params.eventId)];
      if (query.status) {
        filters.push(eq(scoreFlags.status, query.status));
      }
      if (query.eventAthleteId) {
        filters.push(eq(scoreFlags.eventAthleteId, query.eventAthleteId));
      }
      const where = filters.reduce((acc, clause) => (acc ? and(acc, clause) : clause));
      return db.select().from(scoreFlags).where(where);
    },
    {
      params: t.Object({ eventId: t.String({ format: "uuid" }) }),
      query: t.Object({
        status: t.Optional(
          t.Union([
            t.Literal("open"),
            t.Literal("under_review"),
            t.Literal("resolved"),
          ])
        ),
        eventAthleteId: t.Optional(t.String({ format: "uuid" })),
      }),
    }
  )
  .post(
    "/",
    async ({ params, body, db }) =>
      db
        .insert(scoreFlags)
        .values({ ...body, eventId: params.eventId })
        .returning()
        .then((rows) => rows[0]),
    {
      params: t.Object({ eventId: t.String({ format: "uuid" }) }),
      body: t.Object({
        scoreId: t.String({ format: "uuid" }),
        stationId: t.String({ format: "uuid" }),
        eventAthleteId: t.String({ format: "uuid" }),
        flagType: t.String(),
        status: t.Optional(
          t.Union([
            t.Literal("open"),
            t.Literal("under_review"),
            t.Literal("resolved"),
          ])
        ),
        createdByStaffId: t.String({ format: "uuid" }),
        assignedToStaffId: t.Optional(t.String({ format: "uuid" })),
        notes: t.Optional(t.String()),
        resolutionNotes: t.Optional(t.String()),
      }),
    }
  )
  .patch(
    "/:flagId",
    async ({ params, body, db }) =>
      db
        .update(scoreFlags)
        .set(body)
        .where(eq(scoreFlags.id, params.flagId))
        .returning()
        .then((rows) => rows[0] ?? null),
    {
      params: t.Object({
        eventId: t.String({ format: "uuid" }),
        flagId: t.String({ format: "uuid" }),
      }),
      body: t.Object({
        status: t.Optional(
          t.Union([
            t.Literal("open"),
            t.Literal("under_review"),
            t.Literal("resolved"),
          ])
        ),
        assignedToStaffId: t.Optional(t.String({ format: "uuid" })),
        notes: t.Optional(t.String()),
        resolutionNotes: t.Optional(t.String()),
      }),
    }
  );
