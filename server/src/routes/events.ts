import { Elysia, t } from "elysia";
import { and, eq } from "drizzle-orm";
import {
  events,
  eventRoles,
  eventCategories,
  eventRounds,
  stations,
} from "../db/schema";

const eventIdParam = t.Object({ eventId: t.String({ format: "uuid" }) });

export const eventsRoutes = new Elysia({ prefix: "/events" })
  .get(
    "/",
    async ({ query, db }) => {
      const q = db.select().from(events);
      if (query.status) {
        return q.where(eq(events.status, query.status));
      }
      return q;
    },
    {
      query: t.Object({
        status: t.Optional(
          t.Union([
            t.Literal("draft"),
            t.Literal("live"),
            t.Literal("finished"),
            t.Literal("archived"),
          ])
        ),
      }),
    }
  )
  .post(
    "/",
    async ({ body, db }) =>
      db.insert(events).values(body).returning().then((rows) => rows[0]),
    {
      body: t.Object({
        name: t.String(),
        slug: t.String(),
        location: t.String(),
        startDate: t.String({ format: "date" }),
        endDate: t.String({ format: "date" }),
        status: t.Optional(
          t.Union([
            t.Literal("draft"),
            t.Literal("live"),
            t.Literal("finished"),
            t.Literal("archived"),
          ])
        ),
        createdBy: t.Optional(t.String({ format: "uuid" })),
      }),
    }
  )
  .get(
    "/:eventId",
    async ({ params, db }) =>
      db
        .select()
        .from(events)
        .where(eq(events.id, params.eventId))
        .then((rows) => rows[0] ?? null),
    { params: eventIdParam }
  )
  .patch(
    "/:eventId",
    async ({ params, body, db }) =>
      db
        .update(events)
        .set(body)
        .where(eq(events.id, params.eventId))
        .returning()
        .then((rows) => rows[0] ?? null),
    {
      params: eventIdParam,
      body: t.Object({
        name: t.Optional(t.String()),
        slug: t.Optional(t.String()),
        location: t.Optional(t.String()),
        startDate: t.Optional(t.String({ format: "date" })),
        endDate: t.Optional(t.String({ format: "date" })),
        status: t.Optional(
          t.Union([
            t.Literal("draft"),
            t.Literal("live"),
            t.Literal("finished"),
            t.Literal("archived"),
          ])
        ),
      }),
    }
  )
  .delete(
    "/:eventId",
    async ({ params, db }) =>
      db
        .delete(events)
        .where(eq(events.id, params.eventId))
        .returning()
        .then((rows) => ({ deleted: rows.length })),
    { params: eventIdParam }
  )
  .group("/:eventId/roles", (app) =>
    app
      .get(
        "/",
        async ({ params, db }) =>
          db.select().from(eventRoles).where(eq(eventRoles.eventId, params.eventId)),
        { params: eventIdParam }
      )
      .post(
        "/",
        async ({ params, body, db }) =>
          db
            .insert(eventRoles)
            .values({ ...body, eventId: params.eventId })
            .returning()
            .then((rows) => rows[0]),
        {
          params: eventIdParam,
          body: t.Object({
            userId: t.String({ format: "uuid" }),
            role: t.String(),
          }),
        }
      )
      .delete(
        "/:roleId",
        async ({ params, db }) =>
          db
            .delete(eventRoles)
            .where(eq(eventRoles.id, params.roleId))
            .returning()
            .then((rows) => ({ deleted: rows.length })),
        {
          params: t.Intersect([
            eventIdParam,
            t.Object({ roleId: t.String({ format: "uuid" }) }),
          ]),
        }
      )
  )
  .group("/:eventId/categories", (app) =>
    app
      .get(
        "/",
        async ({ params, db }) =>
          db
            .select()
            .from(eventCategories)
            .where(eq(eventCategories.eventId, params.eventId)),
        { params: eventIdParam }
      )
      .post(
        "/",
        async ({ params, body, db }) =>
          db
            .insert(eventCategories)
            .values({ ...body, eventId: params.eventId })
            .returning()
            .then((rows) => rows[0]),
        {
          params: eventIdParam,
          body: t.Object({
            name: t.String(),
            shortCode: t.String(),
            order: t.Integer(),
          }),
        }
      )
      .patch(
        "/:categoryId",
        async ({ params, body, db }) =>
          db
            .update(eventCategories)
            .set(body)
            .where(eq(eventCategories.id, params.categoryId))
            .returning()
            .then((rows) => rows[0] ?? null),
        {
          params: t.Intersect([
            eventIdParam,
            t.Object({ categoryId: t.String({ format: "uuid" }) }),
          ]),
          body: t.Object({
            name: t.Optional(t.String()),
            shortCode: t.Optional(t.String()),
            order: t.Optional(t.Integer()),
          }),
        }
      )
      .delete(
        "/:categoryId",
        async ({ params, db }) =>
          db
            .delete(eventCategories)
            .where(eq(eventCategories.id, params.categoryId))
            .returning()
            .then((rows) => ({ deleted: rows.length })),
        {
          params: t.Intersect([
            eventIdParam,
            t.Object({ categoryId: t.String({ format: "uuid" }) }),
          ]),
        }
      )
  )
  .group("/:eventId/rounds", (app) =>
    app
      .get(
        "/",
        async ({ params, db }) =>
          db.select().from(eventRounds).where(eq(eventRounds.eventId, params.eventId)),
        { params: eventIdParam }
      )
      .post(
        "/",
        async ({ params, body, db }) =>
          db
            .insert(eventRounds)
            .values({
              ...body,
              eventId: params.eventId,
              ...(body.startTime
                ? { startTime: new Date(body.startTime) }
                : {}),
              ...(body.endTime ? { endTime: new Date(body.endTime) } : {}),
            })
            .returning()
            .then((rows) => rows[0]),
        {
          params: eventIdParam,
          body: t.Object({
            name: t.String(),
            order: t.Integer(),
            startTime: t.Optional(t.String({ format: "date-time" })),
            endTime: t.Optional(t.String({ format: "date-time" })),
          }),
        }
      )
      .patch(
        "/:roundId",
        async ({ params, body, db }) =>
          db
            .update(eventRounds)
            .set({
              ...body,
              ...(typeof body.startTime !== "undefined"
                ? { startTime: body.startTime ? new Date(body.startTime) : null }
                : {}),
              ...(typeof body.endTime !== "undefined"
                ? { endTime: body.endTime ? new Date(body.endTime) : null }
                : {}),
            })
            .where(eq(eventRounds.id, params.roundId))
            .returning()
            .then((rows) => rows[0] ?? null),
        {
          params: t.Intersect([
            eventIdParam,
            t.Object({ roundId: t.String({ format: "uuid" }) }),
          ]),
          body: t.Object({
            name: t.Optional(t.String()),
            order: t.Optional(t.Integer()),
            startTime: t.Optional(t.String({ format: "date-time" })),
            endTime: t.Optional(t.String({ format: "date-time" })),
          }),
        }
      )
  )
  .group("/:eventId/stations", (app) =>
    app
      .get(
        "/",
        async ({ params, query, db }) => {
          const where = query.roundId
            ? and(
                eq(stations.eventId, params.eventId),
                eq(stations.roundId, query.roundId)
              )
            : eq(stations.eventId, params.eventId);
          return db.select().from(stations).where(where);
        },
        {
          params: eventIdParam,
          query: t.Object({
            roundId: t.Optional(t.String({ format: "uuid" })),
          }),
        }
      )
      .post(
        "/",
        async ({ params, body, db }) =>
          db
            .insert(stations)
            .values({ ...body, eventId: params.eventId })
            .returning()
            .then((rows) => rows[0]),
        {
          params: eventIdParam,
          body: t.Object({
            roundId: t.Optional(t.String({ format: "uuid" })),
            name: t.String(),
            type: t.Union([
              t.Literal("boulder"),
              t.Literal("lead"),
              t.Literal("speed"),
            ]),
            order: t.Integer(),
          }),
        }
      )
      .patch(
        "/:stationId",
        async ({ params, body, db }) =>
          db
            .update(stations)
            .set(body)
            .where(eq(stations.id, params.stationId))
            .returning()
            .then((rows) => rows[0] ?? null),
        {
          params: t.Intersect([
            eventIdParam,
            t.Object({ stationId: t.String({ format: "uuid" }) }),
          ]),
          body: t.Object({
            roundId: t.Optional(t.String({ format: "uuid" })),
            name: t.Optional(t.String()),
            type: t.Optional(
              t.Union([
                t.Literal("boulder"),
                t.Literal("lead"),
                t.Literal("speed"),
              ])
            ),
            order: t.Optional(t.Integer()),
          }),
        }
      )
      .delete(
        "/:stationId",
        async ({ params, db }) =>
          db
            .delete(stations)
            .where(eq(stations.id, params.stationId))
            .returning()
            .then((rows) => ({ deleted: rows.length })),
        {
          params: t.Intersect([
            eventIdParam,
            t.Object({ stationId: t.String({ format: "uuid" }) }),
          ]),
        }
      )
  );
