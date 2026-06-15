import type { Database } from "bun:sqlite";
import type { Config } from "./config.ts";

/** Hono environment: context variables shared across middleware and routes. */
export interface AppEnv {
  Variables: {
    db: Database;
    config: Config;
    /** Id of the authenticated user (the system user in this stage). */
    userId: string;
  };
}
