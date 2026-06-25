import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("Admin123!", 12);
  const userPassword = await bcrypt.hash("User123!", 12);

  await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {
      name: "your_company_name Admin",
      role: Role.ADMIN,
      status: "ACTIVE",
      passwordHash: adminPassword
    },
    create: {
      email: "admin@example.com",
      passwordHash: adminPassword,
      role: Role.ADMIN,
      status: "ACTIVE",
      name: "your_company_name Admin",
      position: "Platform Administrator",
      companyName: "your_company_name",
      cardSlug: "your_company_name-admin"
    }
  });

  const demoUser = await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {
      name: "Amina Green",
      role: Role.USER,
      status: "ACTIVE",
      passwordHash: userPassword
    },
    create: {
      email: "user@example.com",
      passwordHash: userPassword,
      role: Role.USER,
      status: "ACTIVE",
      name: "Amina Green",
      position: "Sustainability Lead",
      companyName: "your_company_name",
      phone: "+358 40 123 4567",
      website: "https://your_company_name.example",
      cardSlug: "amina-green"
    }
  });

  await prisma.socialLink.deleteMany({ where: { userId: demoUser.id } });
  await prisma.socialLink.createMany({
    data: [
      {
        userId: demoUser.id,
        platform: "linkedin",
        label: "LinkedIn",
        url: "https://www.linkedin.com/company/your_company_name"
      },
      {
        userId: demoUser.id,
        platform: "github",
        label: "GitHub",
        url: "https://github.com"
      }
    ]
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
