import "dotenv/config";
import { prisma } from "../src/lib/db";
import { seedReferenceData } from "./seeds/reference";
import { seedDemoContent } from "./seeds/demo-content";
import { seedAdminUser } from "./seeds/admin-user";

async function main() {
  console.log("Seeding Impact Intelligence...\n");
  await seedReferenceData(prisma);
  await seedAdminUser(prisma);
  await seedDemoContent(prisma);
  console.log("\nSeed complete.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
