import { prisma } from "../db.js"

async function main() {
  const password = "1234abcd";

  const users = [
    { name: "Ajay", password },
    { name: "Om", password },
    { name: "Birangat", password },
    { name: "Harshit", password },
    { name: "Divyanshu", password },
  ];

  for (const user of users) {
    await prisma.user.create({
      data: {
        username: user.name,
        password: user.password
      }
    });
  }

  console.log("5 users added successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });