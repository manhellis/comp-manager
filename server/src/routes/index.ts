import { Elysia } from "elysia";
import { usersRoutes } from "./users";
import { eventsRoutes } from "./events";
import { eventStaffRoutes } from "./eventStaff";
import { athletesRoutes } from "./athletes";
import { scoringRoutes } from "./scoring";
import { flagsRoutes } from "./flags";
import { notificationsRoutes } from "./notifications";
import { timersRoutes } from "./timers";
import { auditRoutes } from "./audit";
import { templatesRoutes } from "./templates";

export const apiRoutes = new Elysia({ prefix: "/api" })
  .use(usersRoutes)
  .use(eventsRoutes)
  .use(eventStaffRoutes)
  .use(athletesRoutes)
  .use(scoringRoutes)
  .use(flagsRoutes)
  .use(notificationsRoutes)
  .use(timersRoutes)
  .use(auditRoutes)
  .use(templatesRoutes);
