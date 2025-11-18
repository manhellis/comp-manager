import {
  pgEnum,
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { events } from "./events";
import { users } from "./users";
import { eventStaff } from "./eventStaff";

export const notificationPriorityEnum = pgEnum("notification_priority", [
  "normal",
  "high",
]);

export const notifications = pgTable("notifications", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  senderUserId: uuid("sender_user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  targetScope: varchar("target_scope", { length: 255 }).notNull(),
  message: text("message").notNull(),
  priority: notificationPriorityEnum("priority").notNull().default("normal"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const notificationReceipts = pgTable("notification_receipts", {
  id: uuid("id").defaultRandom().primaryKey(),
  notificationId: uuid("notification_id")
    .notNull()
    .references(() => notifications.id, { onDelete: "cascade" }),
  eventStaffId: uuid("event_staff_id")
    .notNull()
    .references(() => eventStaff.id, { onDelete: "cascade" }),
  seenAt: timestamp("seen_at", { withTimezone: true }),
  acknowledgedAt: timestamp("acknowledged_at", { withTimezone: true }),
});
