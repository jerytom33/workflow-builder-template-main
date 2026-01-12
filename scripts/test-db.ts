
import 'dotenv/config'; // Load env vars
import { db } from '../lib/db';
import { workflows } from '../lib/db/schema';
import { sql } from 'drizzle-orm';

async function main() {
  console.log("Testing DB connection...");
  console.log("DATABASE_URL:", process.env.DATABASE_URL?.replace(/:[^:@]*@/, ':***@')); // Hide password

  try {
    const result = await db.select({ count: sql<number>`count(*)` }).from(workflows);
    console.log("Workflows count:", result[0].count);
    console.log("Connection successful!");
    process.exit(0);
  } catch (err) {
    console.error("Connection failed:", err);
    process.exit(1);
  }
}

main();
