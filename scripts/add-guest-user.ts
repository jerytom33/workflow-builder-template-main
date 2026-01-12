
import 'dotenv/config';
import { db } from '../lib/db';
import { users } from '../lib/db/schema';

async function main() {
  console.log("Adding guest user...");
  try {
    await db.insert(users).values({
      id: 'guest-user-123',
      name: 'Guest User',
      email: 'guest@example.com',
      emailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }).onConflictDoNothing();
    console.log("Guest user added successfully!");
    process.exit(0);
  } catch (err) {
    console.error("Failed to add guest user:", err);
    process.exit(1);
  }
}

main();
