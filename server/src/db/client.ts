import { config as loadEnv } from "dotenv";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { dirname, isAbsolute, resolve } from "path";
import { fileURLToPath } from "url";
import * as schema from "./schema";

const __filename = fileURLToPath(import.meta.url);
const projectRoot = resolve(dirname(__filename), "../../");

const resolveEnvPath = (value: string) =>
  isAbsolute(value) ? value : resolve(projectRoot, value);

const primaryEnvFile =
  process.env.DOTENV_PATH ??
  (process.env.NODE_ENV === "production" ? ".env" : ".env.dev");

const primaryEnvPath = resolveEnvPath(primaryEnvFile);
loadEnv({ path: primaryEnvPath, override: false });

const defaultEnvPath = resolveEnvPath(".env");
if (primaryEnvPath !== defaultEnvPath) {
  loadEnv({ path: defaultEnvPath, override: false });
}

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined");
}

export const pool = new Pool({ connectionString });

export const db = drizzle(pool, { schema });

export type DB = typeof db;
