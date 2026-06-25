import { config } from "dotenv";
import { PrismaClient, Role, UserStatus } from "@prisma/client";
import { createQrPngDataUrl, getCardUrl } from "../lib/qr";

config({ path: ".env.local" });
config();

const prisma = new PrismaClient();

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

async function main() {
  await prisma.$queryRaw`SELECT 1`;

  const admin = await prisma.user.findUnique({
    where: { email: "admin@example.com" }
  });
  const user = await prisma.user.findUnique({
    where: { email: "user@example.com" }
  });

  assert(admin, "Seeded admin@example.com user was not found.");
  assert(admin.role === Role.ADMIN, "Seeded admin does not have ADMIN role.");
  assert(
    admin.status === UserStatus.ACTIVE,
    "Seeded admin is not active."
  );
  assert(user, "Seeded user@example.com user was not found.");
  assert(user.role === Role.USER, "Seeded user does not have USER role.");
  assert(user.status === UserStatus.ACTIVE, "Seeded user is not active.");

  const publicUrl = getCardUrl(user.cardSlug);
  const qrCodeUrl = await createQrPngDataUrl(user.cardSlug);

  assert(
    qrCodeUrl.startsWith("data:image/png;base64,"),
    "QR generation did not produce a PNG data URL."
  );

  await prisma.user.update({
    where: { id: user.id },
    data: { qrCodeUrl }
  });

  const viewBefore = await prisma.cardView.count({
    where: { userId: user.id }
  });

  await prisma.cardView.create({
    data: {
      userId: user.id,
      referrer: "verify-db",
      userAgent: "verify-db"
    }
  });

  const viewAfter = await prisma.cardView.count({
    where: { userId: user.id }
  });

  assert(
    viewAfter === viewBefore + 1,
    "Card view analytics count did not increment."
  );

  console.log(
    JSON.stringify(
      {
        ok: true,
        admin: admin.email,
        user: user.email,
        publicUrl,
        viewBefore,
        viewAfter
      },
      null,
      2
    )
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
