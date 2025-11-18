import {
  pgTable,
  uuid,
  varchar,
  date,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { events, eventCategories } from "./events";

export const athletes = pgTable("athletes", {
  id: uuid("id").defaultRandom().primaryKey(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  dateOfBirth: date("date_of_birth"),
  licenseNumber: varchar("license_number", { length: 50 }),
});

export const eventAthletes = pgTable(
  "event_athletes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    athleteId: uuid("athlete_id").references(() => athletes.id, {
      onDelete: "set null",
    }),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => eventCategories.id, { onDelete: "cascade" }),
    bibNumber: varchar("bib_number", { length: 50 }).notNull(),
    displayName: varchar("display_name", { length: 255 }).notNull(),
    qrToken: varchar("qr_token", { length: 255 }).notNull(),
  },
  (table) => ({
    qrTokenUnique: uniqueIndex("event_athletes_qr_unique").on(
      table.eventId,
      table.qrToken
    ),
    bibNumberUnique: uniqueIndex("event_athletes_bib_unique").on(
      table.eventId,
      table.bibNumber
    ),
  })
);
