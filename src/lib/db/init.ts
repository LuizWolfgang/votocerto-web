import { runMigrations } from "./migrate";
import { seedDatabase } from "./seed";

let initialized = false;

export async function initDb() {
  if (initialized) return;
  initialized = true;
  await runMigrations();
  await seedDatabase();
}
