import {
  pgTable,
  uuid,
  varchar,
  text,
  jsonb,
  timestamp,
  integer,
} from "drizzle-orm/pg-core";
import { users } from "./users";

export const eventTemplates = pgTable("event_templates", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  baseConfig: jsonb("base_config_json"),
  createdBy: uuid("created_by")
    .notNull()
    .references(() => users.id, { onDelete: "restrict" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const eventTemplateCategories = pgTable("event_template_categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  templateId: uuid("template_id")
    .notNull()
    .references(() => eventTemplates.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 150 }).notNull(),
  shortCode: varchar("short_code", { length: 10 }).notNull(),
  order: integer("order").notNull(),
});

export const eventTemplateStations = pgTable("event_template_stations", {
  id: uuid("id").defaultRandom().primaryKey(),
  templateId: uuid("template_id")
    .notNull()
    .references(() => eventTemplates.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 150 }).notNull(),
  type: varchar("type", { length: 50 }).notNull(),
  order: integer("order").notNull(),
});
