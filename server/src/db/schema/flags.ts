import {
  pgEnum,
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { events, stations } from "./events";
import { scores } from "./scoring";
import { eventAthletes } from "./athletes";
import { eventStaff } from "./eventStaff";

export const scoreFlagStatusEnum = pgEnum("score_flag_status", [
  "open",
  "under_review",
  "resolved",
]);

export const scoreFlags = pgTable("score_flags", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  scoreId: uuid("score_id")
    .notNull()
    .references(() => scores.id, { onDelete: "cascade" }),
  stationId: uuid("station_id")
    .notNull()
    .references(() => stations.id, { onDelete: "cascade" }),
  eventAthleteId: uuid("event_athlete_id")
    .notNull()
    .references(() => eventAthletes.id, { onDelete: "cascade" }),
  flagType: varchar("flag_type", { length: 100 }).notNull(),
  status: scoreFlagStatusEnum("status").notNull().default("open"),
  createdByStaffId: uuid("created_by_staff_id")
    .notNull()
    .references(() => eventStaff.id, { onDelete: "restrict" }),
  assignedToStaffId: uuid("assigned_to_staff_id").references(() => eventStaff.id, {
    onDelete: "set null",
  }),
  notes: text("notes"),
  resolutionNotes: text("resolution_notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});
