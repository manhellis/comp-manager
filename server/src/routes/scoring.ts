import { Elysia, t } from "elysia";
import { and, eq } from "drizzle-orm";
import {
  scoringRulesets,
  categoryScoringRules,
  stationScoringRules,
  scores,
  aggregateResults,
} from "../db/schema";

const eventScoped = t.Object({ eventId: t.String({ format: "uuid" }) });

export const scoringRoutes = new Elysia({ prefix: "/events/:eventId" })
  .group("/rulesets", (app) =>
    app
      .get(
        "/",
        async ({ params, db }) =>
          db
            .select()
            .from(scoringRulesets)
            .where(eq(scoringRulesets.eventId, params.eventId)),
        { params: eventScoped }
      )
      .post(
        "/",
        async ({ params, body, db }) =>
          db
            .insert(scoringRulesets)
            .values({ ...body, eventId: params.eventId })
            .returning()
            .then((rows) => rows[0]),
        {
          params: eventScoped,
          body: t.Object({
            name: t.String(),
            scope: t.Union([
              t.Literal("event"),
              t.Literal("category"),
              t.Literal("station"),
            ]),
            config: t.Record(t.String(), t.Unknown()),
          }),
        }
      )
      .patch(
        "/:rulesetId",
        async ({ params, body, db }) =>
          db
            .update(scoringRulesets)
            .set(body)
            .where(eq(scoringRulesets.id, params.rulesetId))
            .returning()
            .then((rows) => rows[0] ?? null),
        {
          params: t.Intersect([
            eventScoped,
            t.Object({ rulesetId: t.String({ format: "uuid" }) }),
          ]),
          body: t.Object({
            name: t.Optional(t.String()),
            scope: t.Optional(
              t.Union([
                t.Literal("event"),
                t.Literal("category"),
                t.Literal("station"),
              ])
            ),
            config: t.Optional(t.Record(t.String(), t.Unknown())),
          }),
        }
      )
      .delete(
        "/:rulesetId",
        async ({ params, db }) =>
          db
            .delete(scoringRulesets)
            .where(eq(scoringRulesets.id, params.rulesetId))
            .returning()
            .then((rows) => ({ deleted: rows.length })),
        {
          params: t.Intersect([
            eventScoped,
            t.Object({ rulesetId: t.String({ format: "uuid" }) }),
          ]),
        }
      )
  )
  .group("/rulesets/:rulesetId/category-rules", (app) =>
    app
      .get(
        "/",
        async ({ params, db }) =>
          db
            .select()
            .from(categoryScoringRules)
            .where(eq(categoryScoringRules.rulesetId, params.rulesetId)),
        {
          params: t.Intersect([
            eventScoped,
            t.Object({ rulesetId: t.String({ format: "uuid" }) }),
          ]),
        }
      )
      .post(
        "/",
        async ({ params, body, db }) =>
          db
            .insert(categoryScoringRules)
            .values({
              eventId: params.eventId,
              rulesetId: params.rulesetId,
              categoryId: body.categoryId,
            })
            .returning()
            .then((rows) => rows[0]),
        {
          params: t.Intersect([
            eventScoped,
            t.Object({ rulesetId: t.String({ format: "uuid" }) }),
          ]),
          body: t.Object({ categoryId: t.String({ format: "uuid" }) }),
        }
      )
      .delete(
        "/:categoryRuleId",
        async ({ params, db }) =>
          db
            .delete(categoryScoringRules)
            .where(eq(categoryScoringRules.id, params.categoryRuleId))
            .returning()
            .then((rows) => ({ deleted: rows.length })),
        {
          params: t.Object({
            eventId: t.String({ format: "uuid" }),
            rulesetId: t.String({ format: "uuid" }),
            categoryRuleId: t.String({ format: "uuid" }),
          }),
        }
      )
  )
  .group("/rulesets/:rulesetId/station-rules", (app) =>
    app
      .get(
        "/",
        async ({ params, db }) =>
          db
            .select()
            .from(stationScoringRules)
            .where(eq(stationScoringRules.rulesetId, params.rulesetId)),
        {
          params: t.Intersect([
            eventScoped,
            t.Object({ rulesetId: t.String({ format: "uuid" }) }),
          ]),
        }
      )
      .post(
        "/",
        async ({ params, body, db }) =>
          db
            .insert(stationScoringRules)
            .values({
              eventId: params.eventId,
              stationId: body.stationId,
              rulesetId: params.rulesetId,
              configOverrides: body.configOverrides,
            })
            .returning()
            .then((rows) => rows[0]),
        {
          params: t.Intersect([
            eventScoped,
            t.Object({ rulesetId: t.String({ format: "uuid" }) }),
          ]),
          body: t.Object({
            stationId: t.String({ format: "uuid" }),
            configOverrides: t.Optional(t.Record(t.String(), t.Unknown())),
          }),
        }
      )
      .delete(
        "/:stationRuleId",
        async ({ params, db }) =>
          db
            .delete(stationScoringRules)
            .where(eq(stationScoringRules.id, params.stationRuleId))
            .returning()
            .then((rows) => ({ deleted: rows.length })),
        {
          params: t.Object({
            eventId: t.String({ format: "uuid" }),
            rulesetId: t.String({ format: "uuid" }),
            stationRuleId: t.String({ format: "uuid" }),
          }),
        }
      )
  )
  .group("/scores", (app) =>
    app
      .get(
        "/",
        async ({ params, query, db }) => {
          const filters = [eq(scores.eventId, params.eventId)];
          if (query.roundId) {
            filters.push(eq(scores.roundId, query.roundId));
          }
          if (query.stationId) {
            filters.push(eq(scores.stationId, query.stationId));
          }
          if (query.eventAthleteId) {
            filters.push(eq(scores.eventAthleteId, query.eventAthleteId));
          }
          if (query.status) {
            filters.push(eq(scores.status, query.status));
          }

          const where = filters.reduce((acc, clause) => (acc ? and(acc, clause) : clause));
          return db.select().from(scores).where(where);
        },
        {
          params: eventScoped,
          query: t.Object({
            roundId: t.Optional(t.String({ format: "uuid" })),
            stationId: t.Optional(t.String({ format: "uuid" })),
            eventAthleteId: t.Optional(t.String({ format: "uuid" })),
            status: t.Optional(t.String()),
          }),
        }
      )
      .post(
        "/",
        async ({ params, body, db }) =>
          db
            .insert(scores)
            .values({ ...body, eventId: params.eventId })
            .returning()
            .then((rows) => rows[0]),
        {
          params: eventScoped,
          body: t.Object({
            roundId: t.Optional(t.String({ format: "uuid" })),
            stationId: t.String({ format: "uuid" }),
            eventAthleteId: t.String({ format: "uuid" }),
            eventStaffId: t.String({ format: "uuid" }),
            rulesetId: t.String({ format: "uuid" }),
            topReached: t.Optional(t.Boolean()),
            zoneReached: t.Optional(t.Boolean()),
            attemptsToTop: t.Optional(t.Integer()),
            attemptsToZone: t.Optional(t.Integer()),
            highestHold: t.Optional(t.Integer()),
            timeMs: t.Optional(t.Integer()),
            penalties: t.Optional(t.Integer()),
            rawScore: t.Optional(t.Number()),
            extraData: t.Optional(t.Record(t.String(), t.Unknown())),
            status: t.Optional(t.String()),
            flagged: t.Optional(t.Boolean()),
          }),
        }
      )
      .patch(
        "/:scoreId",
        async ({ params, body, db }) =>
          db
            .update(scores)
            .set(body)
            .where(eq(scores.id, params.scoreId))
            .returning()
            .then((rows) => rows[0] ?? null),
        {
          params: t.Object({
            eventId: t.String({ format: "uuid" }),
            scoreId: t.String({ format: "uuid" }),
          }),
          body: t.Object({
            roundId: t.Optional(t.String({ format: "uuid" })),
            stationId: t.Optional(t.String({ format: "uuid" })),
            eventAthleteId: t.Optional(t.String({ format: "uuid" })),
            eventStaffId: t.Optional(t.String({ format: "uuid" })),
            rulesetId: t.Optional(t.String({ format: "uuid" })),
            topReached: t.Optional(t.Boolean()),
            zoneReached: t.Optional(t.Boolean()),
            attemptsToTop: t.Optional(t.Integer()),
            attemptsToZone: t.Optional(t.Integer()),
            highestHold: t.Optional(t.Integer()),
            timeMs: t.Optional(t.Integer()),
            penalties: t.Optional(t.Integer()),
            rawScore: t.Optional(t.Number()),
            extraData: t.Optional(t.Record(t.String(), t.Unknown())),
            status: t.Optional(t.String()),
            flagged: t.Optional(t.Boolean()),
          }),
        }
      )
  )
  .group("/aggregate-results", (app) =>
    app
      .get(
        "/",
        async ({ params, query, db }) => {
          const filters = [eq(aggregateResults.eventId, params.eventId)];
          if (query.roundId) filters.push(eq(aggregateResults.roundId, query.roundId));
          if (query.categoryId)
            filters.push(eq(aggregateResults.categoryId, query.categoryId));
          const where = filters.reduce((acc, clause) => (acc ? and(acc, clause) : clause));
          return db.select().from(aggregateResults).where(where);
        },
        {
          params: eventScoped,
          query: t.Object({
            roundId: t.Optional(t.String({ format: "uuid" })),
            categoryId: t.Optional(t.String({ format: "uuid" })),
          }),
        }
      )
      .post(
        "/",
        async ({ params, body, db }) =>
          db
            .insert(aggregateResults)
            .values({ ...body, eventId: params.eventId })
            .returning()
            .then((rows) => rows[0]),
        {
          params: eventScoped,
          body: t.Object({
            roundId: t.Optional(t.String({ format: "uuid" })),
            categoryId: t.String({ format: "uuid" }),
            eventAthleteId: t.String({ format: "uuid" }),
            totalScore: t.Number(),
            rank: t.Integer(),
            tieBreakInfo: t.Optional(t.Record(t.String(), t.Unknown())),
            lastRecomputedAt: t.Optional(t.String({ format: "date-time" })),
          }),
        }
      )
      .patch(
        "/:resultId",
        async ({ params, body, db }) =>
          db
            .update(aggregateResults)
            .set(body)
            .where(eq(aggregateResults.id, params.resultId))
            .returning()
            .then((rows) => rows[0] ?? null),
        {
          params: t.Object({
            eventId: t.String({ format: "uuid" }),
            resultId: t.String({ format: "uuid" }),
          }),
          body: t.Object({
            roundId: t.Optional(t.String({ format: "uuid" })),
            categoryId: t.Optional(t.String({ format: "uuid" })),
            eventAthleteId: t.Optional(t.String({ format: "uuid" })),
            totalScore: t.Optional(t.Number()),
            rank: t.Optional(t.Integer()),
            tieBreakInfo: t.Optional(t.Record(t.String(), t.Unknown())),
            lastRecomputedAt: t.Optional(t.String({ format: "date-time" })),
          }),
        }
      )
  );
