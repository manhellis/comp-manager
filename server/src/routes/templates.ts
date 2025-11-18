import { Elysia, t } from "elysia";
import { eq } from "drizzle-orm";
import {
  eventTemplates,
  eventTemplateCategories,
  eventTemplateStations,
} from "../db/schema";

export const templatesRoutes = new Elysia({ prefix: "/templates" })
  .get("/", async ({ db }) => db.select().from(eventTemplates))
  .post(
    "/",
    async ({ body, db }) =>
      db.insert(eventTemplates).values(body).returning().then((rows) => rows[0]),
    {
      body: t.Object({
        name: t.String(),
        description: t.Optional(t.String()),
        baseConfig: t.Optional(t.Record(t.String(), t.Unknown())),
        createdBy: t.String({ format: "uuid" }),
      }),
    }
  )
  .patch(
    "/:templateId",
    async ({ params, body, db }) =>
      db
        .update(eventTemplates)
        .set(body)
        .where(eq(eventTemplates.id, params.templateId))
        .returning()
        .then((rows) => rows[0] ?? null),
    {
      params: t.Object({ templateId: t.String({ format: "uuid" }) }),
      body: t.Object({
        name: t.Optional(t.String()),
        description: t.Optional(t.String()),
        baseConfig: t.Optional(t.Record(t.String(), t.Unknown())),
      }),
    }
  )
  .group("/:templateId/categories", (app) =>
    app
      .get(
        "/",
        async ({ params, db }) =>
          db
            .select()
            .from(eventTemplateCategories)
            .where(eq(eventTemplateCategories.templateId, params.templateId)),
        { params: t.Object({ templateId: t.String({ format: "uuid" }) }) }
      )
      .post(
        "/",
        async ({ params, body, db }) =>
          db
            .insert(eventTemplateCategories)
            .values({ ...body, templateId: params.templateId })
            .returning()
            .then((rows) => rows[0]),
        {
          params: t.Object({ templateId: t.String({ format: "uuid" }) }),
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
            .update(eventTemplateCategories)
            .set(body)
            .where(eq(eventTemplateCategories.id, params.categoryId))
            .returning()
            .then((rows) => rows[0] ?? null),
        {
          params: t.Object({
            templateId: t.String({ format: "uuid" }),
            categoryId: t.String({ format: "uuid" }),
          }),
          body: t.Object({
            name: t.Optional(t.String()),
            shortCode: t.Optional(t.String()),
            order: t.Optional(t.Integer()),
          }),
        }
      )
  )
  .group("/:templateId/stations", (app) =>
    app
      .get(
        "/",
        async ({ params, db }) =>
          db
            .select()
            .from(eventTemplateStations)
            .where(eq(eventTemplateStations.templateId, params.templateId)),
        { params: t.Object({ templateId: t.String({ format: "uuid" }) }) }
      )
      .post(
        "/",
        async ({ params, body, db }) =>
          db
            .insert(eventTemplateStations)
            .values({ ...body, templateId: params.templateId })
            .returning()
            .then((rows) => rows[0]),
        {
          params: t.Object({ templateId: t.String({ format: "uuid" }) }),
          body: t.Object({
            name: t.String(),
            type: t.String(),
            order: t.Integer(),
          }),
        }
      )
      .patch(
        "/:templateStationId",
        async ({ params, body, db }) =>
          db
            .update(eventTemplateStations)
            .set(body)
            .where(eq(eventTemplateStations.id, params.templateStationId))
            .returning()
            .then((rows) => rows[0] ?? null),
        {
          params: t.Object({
            templateId: t.String({ format: "uuid" }),
            templateStationId: t.String({ format: "uuid" }),
          }),
          body: t.Object({
            name: t.Optional(t.String()),
            type: t.Optional(t.String()),
            order: t.Optional(t.Integer()),
          }),
        }
      )
  );
