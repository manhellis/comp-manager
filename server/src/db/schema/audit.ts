import { pgTable, uuid, timestamp, jsonb, text } from "drizzle-orm/pg-core";
import { events } from "./events";
import { scores } from "./scoring";
import { users } from "./users";

export const scoreChangeLog = pgTable("score_change_log", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  scoreId: uuid("score_id")
    .notNull()
    .references(() => scores.id, { onDelete: "cascade" }),
  changedByUserId: uuid("changed_by_user_id")
    .notNull()
    .references(() => users.id, { onDelete: "restrict" }),
  changedAt: timestamp("changed_at", { withTimezone: true }).defaultNow().notNull(),
  oldValue: jsonb("old_value_json"),
  newValue: jsonb("new_value_json"),
  reason: text("reason"),
});

export const eventActivityLog = pgTable("event_activity_log", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  actorUserId: uuid("actor_user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  activityType: text("activity_type").notNull(),
  description: text("description").notNull(),
  metadata: jsonb("metadata_json"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
