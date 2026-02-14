const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@fynxx.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@123456";

  const existing = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (existing) {
    console.log("Admin already exists, skipping seed.");
    return;
  }

  const hash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.create({
    data: {
      name: "Fynxx Admin",
      email: adminEmail,
      passwordHash: hash,
      role: "ADMIN",
      status: "ACTIVE",
    },
  });

  console.log(`Admin seeded: ${adminEmail}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
