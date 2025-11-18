import { Elysia, t } from "elysia";
import { eq } from "drizzle-orm";
import { notifications, notificationReceipts } from "../db/schema";

const eventParam = t.Object({ eventId: t.String({ format: "uuid" }) });

export const notificationsRoutes = new Elysia({ prefix: "/events/:eventId/notifications" })
  .get(
    "/",
    async ({ params, db }) =>
      db.select().from(notifications).where(eq(notifications.eventId, params.eventId)),
    { params: eventParam }
  )
  .post(
    "/",
    async ({ params, body, db }) =>
      db
        .insert(notifications)
        .values({ ...body, eventId: params.eventId })
        .returning()
        .then((rows) => rows[0]),
    {
      params: eventParam,
      body: t.Object({
        senderUserId: t.Optional(t.String({ format: "uuid" })),
        targetScope: t.String(),
        message: t.String(),
        priority: t.Optional(t.Union([t.Literal("normal"), t.Literal("high")])),
      }),
    }
  )
  .group("/:notificationId/receipts", (app) =>
    app
      .get(
        "/",
        async ({ params, db }) =>
          db
            .select()
            .from(notificationReceipts)
            .where(eq(notificationReceipts.notificationId, params.notificationId)),
        {
          params: t.Object({
            eventId: t.String({ format: "uuid" }),
            notificationId: t.String({ format: "uuid" }),
          }),
        }
      )
      .post(
        "/",
        async ({ params, body, db }) =>
          db
            .insert(notificationReceipts)
            .values({
              notificationId: params.notificationId,
              eventStaffId: body.eventStaffId,
              seenAt: body.seenAt,
              acknowledgedAt: body.acknowledgedAt,
            })
            .returning()
            .then((rows) => rows[0]),
        {
          params: t.Object({
            eventId: t.String({ format: "uuid" }),
            notificationId: t.String({ format: "uuid" }),
          }),
          body: t.Object({
            eventStaffId: t.String({ format: "uuid" }),
            seenAt: t.Optional(t.String({ format: "date-time" })),
            acknowledgedAt: t.Optional(t.String({ format: "date-time" })),
          }),
        }
      )
      .patch(
        "/:receiptId",
        async ({ params, body, db }) =>
          db
            .update(notificationReceipts)
            .set(body)
            .where(eq(notificationReceipts.id, params.receiptId))
            .returning()
            .then((rows) => rows[0] ?? null),
        {
          params: t.Object({
            eventId: t.String({ format: "uuid" }),
            notificationId: t.String({ format: "uuid" }),
            receiptId: t.String({ format: "uuid" }),
          }),
          body: t.Object({
            seenAt: t.Optional(t.String({ format: "date-time" })),
            acknowledgedAt: t.Optional(t.String({ format: "date-time" })),
          }),
        }
      )
  );
