import "dotenv/config";
import { prisma } from "../src/lib/db";
import { runPipeline } from "../src/lib/pipeline/run";

async function main() {
  console.log("Running Impact Intelligence pipeline...\n");
  const summary = await runPipeline({ actorLabel: "cli" });
  console.log(JSON.stringify(summary, null, 2));
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
