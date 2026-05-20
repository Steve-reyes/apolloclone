import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || "file:./prisma/dev.db",
});
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.pipeline.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, name: "Sales Pipeline" },
  });

  const stageNames = [
    { name: "New Lead", order: 0 },
    { name: "Contacted", order: 1 },
    { name: "Qualified", order: 2 },
    { name: "Proposal", order: 3 },
    { name: "Negotiation", order: 4 },
    { name: "Closed Won", order: 5 },
    { name: "Closed Lost", order: 6 },
  ];

  for (const stage of stageNames) {
    await prisma.stage.upsert({
      where: { pipelineId_order: { pipelineId: 1, order: stage.order } },
      update: { name: stage.name },
      create: { pipelineId: 1, name: stage.name, order: stage.order },
    });
  }

  console.log("Seeded default pipeline and stages");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
