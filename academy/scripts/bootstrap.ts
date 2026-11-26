/** Legt beim ersten Start den Admin an (BOOTSTRAP_ADMIN_*). Aufruf: npm run db:bootstrap */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { ensureAdmin } from "../src/server/bootstrap";

const db = new PrismaClient();
ensureAdmin(db, { username: process.env.BOOTSTRAP_ADMIN_USERNAME, email: process.env.BOOTSTRAP_ADMIN_EMAIL, password: process.env.BOOTSTRAP_ADMIN_PASSWORD })
  .then((r) => console.log(r === "created" ? "✔ Admin angelegt. Entferne BOOTSTRAP_ADMIN_PASSWORD jetzt aus der .env." : r === "exists" ? "ℹ Admin existiert bereits – nichts geändert." : "ℹ Kein BOOTSTRAP_ADMIN_* gesetzt – es wurde kein Admin angelegt."))
  .catch((err) => { console.error("✖", err instanceof Error ? err.message : err); process.exitCode = 1; })
  .finally(() => db.$disconnect());
