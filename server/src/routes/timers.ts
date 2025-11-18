import { Elysia, t } from "elysia";
import { and, eq } from "drizzle-orm";
import { timers, timerEvents } from "../db/schema";

const eventParam = t.Object({ eventId: t.String({ format: "uuid" }) });

export const timersRoutes = new Elysia({ prefix: "/events/:eventId/timers" })
  .get(
    "/",
    async ({ params, query, db }) => {
      const filters = [eq(timers.eventId, params.eventId)];
      if (query.roundId) {
        filters.push(eq(timers.roundId, query.roundId));
      }
      if (query.status) {
        filters.push(eq(timers.status, query.status));
      }
      const where = filters.reduce((acc, clause) => (acc ? and(acc, clause) : clause));
      return db.select().from(timers).where(where);
    },
    {
      params: eventParam,
      query: t.Object({
        roundId: t.Optional(t.String({ format: "uuid" })),
        status: t.Optional(
          t.Union([
            t.Literal("idle"),
            t.Literal("running"),
            t.Literal("paused"),
            t.Literal("finished"),
          ])
        ),
      }),
    }
  )
  .post(
    "/",
    async ({ params, body, db }) =>
      db
        .insert(timers)
        .values({ ...body, eventId: params.eventId })
        .returning()
        .then((rows) => rows[0]),
    {
      params: eventParam,
      body: t.Object({
        roundId: t.Optional(t.String({ format: "uuid" })),
        name: t.String(),
        durationSeconds: t.Integer(),
        status: t.Optional(
          t.Union([
            t.Literal("idle"),
            t.Literal("running"),
            t.Literal("paused"),
            t.Literal("finished"),
          ])
        ),
        currentStartedAt: t.Optional(t.String({ format: "date-time" })),
      }),
    }
  )
  .patch(
    "/:timerId",
    async ({ params, body, db }) =>
      db
        .update(timers)
        .set(body)
        .where(eq(timers.id, params.timerId))
        .returning()
        .then((rows) => rows[0] ?? null),
    {
      params: t.Object({
        eventId: t.String({ format: "uuid" }),
        timerId: t.String({ format: "uuid" }),
      }),
      body: t.Object({
        roundId: t.Optional(t.String({ format: "uuid" })),
        name: t.Optional(t.String()),
        durationSeconds: t.Optional(t.Integer()),
        status: t.Optional(
          t.Union([
            t.Literal("idle"),
            t.Literal("running"),
            t.Literal("paused"),
            t.Literal("finished"),
          ])
        ),
        currentStartedAt: t.Optional(t.String({ format: "date-time" })),
      }),
    }
  )
  .group("/:timerId/events", (app) =>
    app
      .get(
        "/",
        async ({ params, db }) =>
          db
            .select()
            .from(timerEvents)
            .where(eq(timerEvents.timerId, params.timerId))
            .orderBy(timerEvents.timestamp),
        {
          params: t.Object({
            eventId: t.String({ format: "uuid" }),
            timerId: t.String({ format: "uuid" }),
          }),
        }
      )
      .post(
        "/",
        async ({ params, body, db }) =>
          db
            .insert(timerEvents)
            .values({
              timerId: params.timerId,
              eventType: body.eventType,
              timestamp: body.timestamp,
              performedByUserId: body.performedByUserId,
            })
            .returning()
            .then((rows) => rows[0]),
        {
          params: t.Object({
            eventId: t.String({ format: "uuid" }),
            timerId: t.String({ format: "uuid" }),
          }),
          body: t.Object({
            eventType: t.Union([
              t.Literal("start"),
              t.Literal("pause"),
              t.Literal("reset"),
            ]),
            timestamp: t.Optional(t.String({ format: "date-time" })),
            performedByUserId: t.String({ format: "uuid" }),
          }),
        }
      )
  );
