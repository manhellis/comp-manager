import {
  pgEnum,
  pgTable,
  uuid,
  varchar,
  integer,
  timestamp,
} from "drizzle-orm/pg-core";
import { events, eventRounds } from "./events";
import { users } from "./users";

export const timerStatusEnum = pgEnum("timer_status", [
  "idle",
  "running",
  "paused",
  "finished",
]);

export const timerEventTypeEnum = pgEnum("timer_event_type", [
  "start",
  "pause",
  "reset",
]);

export const timers = pgTable("timers", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  roundId: uuid("round_id").references(() => eventRounds.id, {
    onDelete: "set null",
  }),
  name: varchar("name", { length: 150 }).notNull(),
  durationSeconds: integer("duration_seconds").notNull(),
  status: timerStatusEnum("status").notNull().default("idle"),
  currentStartedAt: timestamp("current_started_at", { withTimezone: true }),
});

export const timerEvents = pgTable("timer_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  timerId: uuid("timer_id")
    .notNull()
    .references(() => timers.id, { onDelete: "cascade" }),
  eventType: timerEventTypeEnum("event_type").notNull(),
  timestamp: timestamp("timestamp", { withTimezone: true }).defaultNow().notNull(),
  performedByUserId: uuid("performed_by_user_id")
    .notNull()
    .references(() => users.id, { onDelete: "restrict" }),
});
