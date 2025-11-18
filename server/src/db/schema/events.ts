import {
  pgEnum,
  pgTable,
  uuid,
  varchar,
  date,
  timestamp,
  integer,
  text,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { users } from "./users";

export const eventStatusEnum = pgEnum("event_status", [
  "draft",
  "live",
  "finished",
  "archived",
]);

export const stationTypeEnum = pgEnum("station_type", [
  "boulder",
  "lead",
  "speed",
]);

export const events = pgTable(
  "events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    slug: varchar("slug", { length: 100 }).notNull(),
    location: varchar("location", { length: 255 }).notNull(),
    startDate: date("start_date").notNull(),
    endDate: date("end_date").notNull(),
    status: eventStatusEnum("status").notNull().default("draft"),
    createdBy: uuid("created_by")
      .references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    slugUnique: uniqueIndex("events_slug_unique").on(table.slug),
  })
);

export const eventRoles = pgTable(
  "event_roles",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: varchar("role", { length: 100 }).notNull(),
  },
  (table) => ({
    eventRoleUnique: uniqueIndex("event_roles_unique").on(
      table.eventId,
      table.userId,
      table.role
    ),
  })
);

export const eventCategories = pgTable(
  "event_categories",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 150 }).notNull(),
    shortCode: varchar("short_code", { length: 10 }).notNull(),
    order: integer("order").notNull(),
  },
  (table) => ({
    categoryShortCodeUnique: uniqueIndex("event_categories_short_code_unique").on(
      table.eventId,
      table.shortCode
    ),
  })
);

export const eventRounds = pgTable("event_rounds", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 150 }).notNull(),
  order: integer("order").notNull(),
  startTime: timestamp("start_time", { withTimezone: true }),
  endTime: timestamp("end_time", { withTimezone: true }),
});

export const stations = pgTable("stations", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  roundId: uuid("round_id")
    .references(() => eventRounds.id, { onDelete: "set null" }),
  name: varchar("name", { length: 150 }).notNull(),
  type: stationTypeEnum("type").notNull(),
  order: integer("order").notNull(),
});
