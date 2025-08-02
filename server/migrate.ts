
import { db } from "./db";
import { sql } from "drizzle-orm";

async function runMigration() {
  try {
    console.log("Adding years_of_experience column to expert_profiles table...");
    
    await db.execute(sql`
      ALTER TABLE expert_profiles 
      ADD COLUMN IF NOT EXISTS years_of_experience INTEGER;
    `);
    
    console.log("Migration completed successfully!");
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
}

// Run the migration if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runMigration().catch(console.error);
}

export { runMigration };
