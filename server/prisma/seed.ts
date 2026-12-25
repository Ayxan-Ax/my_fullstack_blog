import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("admin123", 10);
  const userPassword = await bcrypt.hash("user123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@blog.com" },
    update: {},
    create: {
      email: "admin@blog.com",
      username: "admin",
      passwordHash: adminPassword,
      role: "admin",
    },
  });

  const user = await prisma.user.upsert({
    where: { email: "user@blog.com" },
    update: {},
    create: {
      email: "user@blog.com",
      username: "aykhan",
      passwordHash: userPassword,
      role: "user",
    },
  });

  const count = await prisma.post.count();
  if (count === 0) {
    await prisma.post.createMany({
      data: [
        {
          title: "Welcome to My Fullstack Blog",
          content: "This is the first post built with React, Express, Prisma, and SQLite.",
          published: true,
          authorId: admin.id,
        },
        {
          title: "Understanding JWT Authentication",
          content: "JSON Web Tokens let you authenticate requests statelessly across client and server boundaries.",
          published: true,
          authorId: user.id,
        },
      ],
    });
  }

  console.log("Seed completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());