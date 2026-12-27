import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@/db/schema";
import {
  DEMO_WORKSPACE_SLUG,
  buildDatabaseSeedPayload,
  parseSeedCliArgs,
  resolveSeedEnvConfig,
} from "@/lib/demo/seed-data";
import { getDatabaseUrl } from "@/lib/env";

function loadEnvFileIfPresent(filename: string): void {
  const filePath = path.resolve(process.cwd(), filename);
  if (!existsSync(filePath)) {
    return;
  }

  const content = readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) {
      continue;
    }

    const eqIdx = line.indexOf("=");
    if (eqIdx <= 0) {
      continue;
    }

    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function printUsage(): void {
  console.log(
    [
      "Usage: npm run db:seed [-- --reset] [-- --owner=<user-uuid>] [-- --help]",
      "",
      "Options:",
      "  --help, -h         Show this help message and exit",
      "  --reset            Delete existing 'phnom-penh-digital' demo workspace before re-seeding",
      "  --owner=<uuid>     Explicit Supabase auth.users UUID to own the demo workspace",
      "",
      "Environment variables (loaded from .env.local / .env):",
      "  DATABASE_URL           Required Postgres connection string",
      "  SEED_OWNER_USER_ID     Optional Supabase auth.users UUID",
      "  SEED_OWNER_EMAIL       Optional Supabase auth.users email lookup",
    ].join("\n")
  );
}

async function resolveOwnerUserId(
  db: ReturnType<typeof drizzle<typeof schema>>,
  cliOwnerId?: string
): Promise<string> {
  const envConfig = resolveSeedEnvConfig(process.env);
  const explicitUserId = cliOwnerId ?? envConfig.ownerUserId;
  if (explicitUserId) {
    return explicitUserId;
  }

  if (envConfig.ownerEmail) {
    const rows = await db.execute(sql`
      SELECT id
      FROM auth.users
      WHERE lower(email) = lower(${envConfig.ownerEmail})
      LIMIT 1
    `);
    const found = Array.from(rows)[0];
    if (found && typeof found.id === "string") {
      return found.id;
    }
    throw new Error(
      `No user found in auth.users matching SEED_OWNER_EMAIL=${envConfig.ownerEmail}.`
    );
  }

  const rows = await db.execute(sql`
    SELECT id
    FROM auth.users
    ORDER BY created_at ASC
    LIMIT 1
  `);
  const first = Array.from(rows)[0];
  if (first && typeof first.id === "string") {
    return first.id;
  }

  throw new Error(
    "No users found in auth.users. Register a user in the app first or pass SEED_OWNER_USER_ID=<uuid> / --owner=<uuid>."
  );
}

async function main(): Promise<void> {
  const args = parseSeedCliArgs(process.argv.slice(2));
  if (args.help) {
    printUsage();
    return;
  }

  loadEnvFileIfPresent(".env.local");
  loadEnvFileIfPresent(".env");

  const databaseUrl = getDatabaseUrl();
  const client = postgres(databaseUrl, { prepare: false, max: 1 });
  const db = drizzle(client, { schema });

  try {
    const ownerUserId = await resolveOwnerUserId(db, args.ownerUserId);
    const payload = buildDatabaseSeedPayload(ownerUserId);

    await db.transaction(async (tx) => {
      const [existing] = await tx
        .select({ id: schema.workspaces.id })
        .from(schema.workspaces)
        .where(eq(schema.workspaces.slug, DEMO_WORKSPACE_SLUG))
        .limit(1);

      if (existing && !args.reset) {
        console.log(
          `Demo workspace '${DEMO_WORKSPACE_SLUG}' already exists. Run with --reset to re-seed.`
        );
        return;
      }

      if (existing && args.reset) {
        await tx.delete(schema.workspaces).where(eq(schema.workspaces.id, existing.id));
      }

      await tx.insert(schema.workspaces).values(payload.workspace);
      await tx.insert(schema.workspaceMembers).values(payload.member);
      await tx.insert(schema.boards).values(payload.boards);
      await tx.insert(schema.columns).values(payload.columns);
      await tx.insert(schema.tasks).values(payload.tasks);
      await tx.insert(schema.comments).values(payload.comments);

      console.log(
        `Seeded '${DEMO_WORKSPACE_SLUG}' (${payload.boards.length} boards, ${payload.columns.length} columns, ${payload.tasks.length} tasks, ${payload.comments.length} comments) for owner ${ownerUserId}.`
      );
    });
  } finally {
    await client.end();
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Seed failed: ${message}`);
  process.exitCode = 1;
});
