import { Elysia, t } from "elysia";
import { and, eq } from "drizzle-orm";
import { scoreChangeLog, eventActivityLog } from "../db/schema";

const eventParam = t.Object({ eventId: t.String({ format: "uuid" }) });

export const auditRoutes = new Elysia({ prefix: "/events/:eventId" })
  .group("/score-change-log", (app) =>
    app
      .get(
        "/",
        async ({ params, query, db }) => {
          const filters = [eq(scoreChangeLog.eventId, params.eventId)];
          if (query.scoreId) filters.push(eq(scoreChangeLog.scoreId, query.scoreId));
          if (query.changedByUserId)
            filters.push(eq(scoreChangeLog.changedByUserId, query.changedByUserId));
          const where = filters.reduce((acc, clause) => (acc ? and(acc, clause) : clause));
          return db.select().from(scoreChangeLog).where(where);
        },
        {
          params: eventParam,
          query: t.Object({
            scoreId: t.Optional(t.String({ format: "uuid" })),
            changedByUserId: t.Optional(t.String({ format: "uuid" })),
          }),
        }
      )
  )
  .group("/activity-log", (app) =>
    app
      .get(
        "/",
        async ({ params, db }) =>
          db.select().from(eventActivityLog).where(eq(eventActivityLog.eventId, params.eventId)),
        { params: eventParam }
      )
      .post(
        "/",
        async ({ params, body, db }) =>
          db
            .insert(eventActivityLog)
            .values({ ...body, eventId: params.eventId })
            .returning()
            .then((rows) => rows[0]),
        {
          params: eventParam,
          body: t.Object({
            actorUserId: t.Optional(t.String({ format: "uuid" })),
            activityType: t.String(),
            description: t.String(),
            metadata: t.Optional(t.Record(t.String(), t.Unknown())),
          }),
        }
      ));
