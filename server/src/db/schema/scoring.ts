import {
  pgEnum,
  pgTable,
  uuid,
  varchar,
  jsonb,
  integer,
  boolean,
  numeric,
  timestamp,
} from "drizzle-orm/pg-core";
import { events, eventRounds, stations, eventCategories } from "./events";
import { eventAthletes } from "./athletes";
import { eventStaff } from "./eventStaff";

export const scoringScopeEnum = pgEnum("scoring_scope", [
  "event",
  "category",
  "station",
]);

export const scoringRulesets = pgTable("scoring_rulesets", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 150 }).notNull(),
  scope: scoringScopeEnum("scope").notNull(),
  config: jsonb("config_json").notNull(),
});

export const categoryScoringRules = pgTable("category_scoring_rules", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  categoryId: uuid("category_id")
    .notNull()
    .references(() => eventCategories.id, { onDelete: "cascade" }),
  rulesetId: uuid("ruleset_id")
    .notNull()
    .references(() => scoringRulesets.id, { onDelete: "cascade" }),
});

export const stationScoringRules = pgTable("station_scoring_rules", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  stationId: uuid("station_id")
    .notNull()
    .references(() => stations.id, { onDelete: "cascade" }),
  rulesetId: uuid("ruleset_id")
    .notNull()
    .references(() => scoringRulesets.id, { onDelete: "cascade" }),
  configOverrides: jsonb("config_json"),
});

export const scores = pgTable("scores", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  roundId: uuid("round_id")
    .references(() => eventRounds.id, { onDelete: "set null" }),
  stationId: uuid("station_id")
    .notNull()
    .references(() => stations.id, { onDelete: "cascade" }),
  eventAthleteId: uuid("event_athlete_id")
    .notNull()
    .references(() => eventAthletes.id, { onDelete: "cascade" }),
  eventStaffId: uuid("event_staff_id")
    .notNull()
    .references(() => eventStaff.id, { onDelete: "restrict" }),
  rulesetId: uuid("ruleset_id")
    .notNull()
    .references(() => scoringRulesets.id, { onDelete: "restrict" }),
  topReached: boolean("top_reached"),
  zoneReached: boolean("zone_reached"),
  attemptsToTop: integer("attempts_to_top"),
  attemptsToZone: integer("attempts_to_zone"),
  highestHold: integer("highest_hold"),
  timeMs: integer("time_ms"),
  penalties: integer("penalties"),
  rawScore: numeric("raw_score"),
  extraData: jsonb("extra_data"),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  flagged: boolean("flagged").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const aggregateResults = pgTable("aggregate_results", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  roundId: uuid("round_id").references(() => eventRounds.id, {
    onDelete: "set null",
  }),
  categoryId: uuid("category_id")
    .notNull()
    .references(() => eventCategories.id, { onDelete: "cascade" }),
  eventAthleteId: uuid("event_athlete_id")
    .notNull()
    .references(() => eventAthletes.id, { onDelete: "cascade" }),
  totalScore: numeric("total_score").notNull(),
  rank: integer("rank").notNull(),
  tieBreakInfo: jsonb("tie_break_info"),
  lastRecomputedAt: timestamp("last_recomputed_at", { withTimezone: true }),
});
