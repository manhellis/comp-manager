import { Elysia, t } from "elysia";
import { and, eq } from "drizzle-orm";
import { eventStaff, stationAssignments } from "../db/schema";

const staffParams = t.Object({
  eventId: t.String({ format: "uuid" }),
});

export const eventStaffRoutes = new Elysia({ prefix: "/events/:eventId/staff" })
  .get(
    "/",
    async ({ params, query, db }) => {
      const where = query.active === undefined
        ? eq(eventStaff.eventId, params.eventId)
        : and(
            eq(eventStaff.eventId, params.eventId),
            eq(eventStaff.active, query.active)
          );
      return db.select().from(eventStaff).where(where);
    },
    {
      params: staffParams,
      query: t.Object({ active: t.Optional(t.Boolean()) }),
    }
  )
  .post(
    "/",
    async ({ params, body, db }) =>
      db
        .insert(eventStaff)
        .values({ ...body, eventId: params.eventId })
        .returning()
        .then((rows) => rows[0]),
    {
      params: staffParams,
      body: t.Object({
        name: t.String(),
        role: t.Union([
          t.Literal("station_judge"),
          t.Literal("volunteer"),
          t.Literal("head_judge"),
        ]),
        userId: t.Optional(t.String({ format: "uuid" })),
        pinCode: t.Optional(t.String()),
        active: t.Optional(t.Boolean()),
      }),
    }
  )
  .patch(
    "/:staffId",
    async ({ params, body, db }) =>
      db
        .update(eventStaff)
        .set(body)
        .where(eq(eventStaff.id, params.staffId))
        .returning()
        .then((rows) => rows[0] ?? null),
    {
      params: t.Intersect([
        staffParams,
        t.Object({ staffId: t.String({ format: "uuid" }) }),
      ]),
      body: t.Object({
        name: t.Optional(t.String()),
        role: t.Optional(
          t.Union([
            t.Literal("station_judge"),
            t.Literal("volunteer"),
            t.Literal("head_judge"),
          ])
        ),
        userId: t.Optional(t.String({ format: "uuid" })),
        pinCode: t.Optional(t.String()),
        active: t.Optional(t.Boolean()),
      }),
    }
  )
  .group("/:staffId/assignments", (app) =>
    app
      .get(
        "/",
        async ({ params, db }) =>
          db
            .select()
            .from(stationAssignments)
            .where(eq(stationAssignments.eventStaffId, params.staffId)),
        {
          params: t.Intersect([
            staffParams,
            t.Object({ staffId: t.String({ format: "uuid" }) }),
          ]),
        }
      )
      .post(
        "/",
        async ({ params, body, db }) =>
          db
            .insert(stationAssignments)
            .values({
              eventId: params.eventId,
              stationId: body.stationId,
              eventStaffId: params.staffId,
            })
            .returning()
            .then((rows) => rows[0]),
        {
          params: t.Intersect([
            staffParams,
            t.Object({ staffId: t.String({ format: "uuid" }) }),
          ]),
          body: t.Object({ stationId: t.String({ format: "uuid" }) }),
        }
      )
      .patch(
        "/:assignmentId",
        async ({ params, body, db }) =>
          db
            .update(stationAssignments)
            .set(body)
            .where(eq(stationAssignments.id, params.assignmentId))
            .returning()
            .then((rows) => rows[0] ?? null),
        {
          params: t.Intersect([
            staffParams,
            t.Object({
              staffId: t.String({ format: "uuid" }),
              assignmentId: t.String({ format: "uuid" }),
            }),
          ]),
          body: t.Object({ unassignedAt: t.Optional(t.String({ format: "date-time" })) }),
        }
      )
  );
