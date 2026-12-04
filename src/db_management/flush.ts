import { prisma } from "../db.js";

try {
  const result = await prisma.video.deleteMany();
  console.log(`deleted ${result.count} videos `);
} finally {
  await prisma.$disconnect();
}