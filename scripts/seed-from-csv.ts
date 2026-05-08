/**
 * One-shot seed: reads the ClickUp CSV at SEED_CSV_PATH and upserts into Supabase.
 * Run: `npm run seed`
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { config } from "dotenv";

config({ path: ".env.local" });

import { getAdminSupabase } from "../src/lib/supabase/admin";
import { importCsv } from "../src/lib/csv/import";

async function main() {
  const csvPath = resolve(
    process.env.SEED_CSV_PATH ||
      "/Users/danielhay/Downloads/9016427028HNBCAIOE.csv",
  );
  console.log(`Reading CSV: ${csvPath}`);
  const text = readFileSync(csvPath, "utf8");

  const supabase = getAdminSupabase();
  console.log("Starting import…");
  const t0 = Date.now();
  const result = await importCsv(supabase, text);
  const elapsed = ((Date.now() - t0) / 1000).toFixed(1);

  console.log(
    `Done in ${elapsed}s: ${result.inserted} tasks upserted (of ${result.totalRows} CSV rows)`,
  );
  if (result.errors.length) {
    console.log(`Skipped ${result.errors.length} rows:`);
    for (const e of result.errors.slice(0, 10)) {
      console.log(`  row ${e.row}: ${e.reason}`);
    }
    if (result.errors.length > 10) {
      console.log(`  …and ${result.errors.length - 10} more`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
