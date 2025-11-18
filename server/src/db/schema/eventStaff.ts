import {
  pgEnum,
  pgTable,
  uuid,
  varchar,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";
import { events, stations } from "./events";
import { users } from "./users";

export const eventStaffRoleEnum = pgEnum("event_staff_role", [
  "station_judge",
  "volunteer",
  "head_judge",
]);

export const eventStaff = pgTable("event_staff", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 150 }).notNull(),
  role: eventStaffRoleEnum("role").notNull().default("station_judge"),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  pinCode: varchar("pin_code", { length: 20 }),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const stationAssignments = pgTable("station_assignments", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  stationId: uuid("station_id")
    .notNull()
    .references(() => stations.id, { onDelete: "cascade" }),
  eventStaffId: uuid("event_staff_id")
    .notNull()
    .references(() => eventStaff.id, { onDelete: "cascade" }),
  assignedAt: timestamp("assigned_at", { withTimezone: true }).defaultNow().notNull(),
  unassignedAt: timestamp("unassigned_at", { withTimezone: true }),
});
