import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextRequest } from "next/server";
import { requireActiveApiUser } from "@/lib/permissions";
import { rejectCrossOriginMutation } from "@/lib/security";
import { validateUploadFile } from "@/lib/storage";

export async function POST(request: NextRequest) {
  const originError = rejectCrossOriginMutation(request);

  if (originError) {
    return originError;
  }

  const auth = await requireActiveApiUser();

  if (auth.response) {
    return auth.response;
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return Response.json({ error: "Missing image file." }, { status: 400 });
  }

  const validationError = validateUploadFile(file);

  if (validationError) {
    return Response.json({ error: validationError }, { status: 400 });
  }

  const extension = file.type.split("/")[1] || "bin";
  const filename = `${randomUUID()}.${extension}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  const outputPath = path.join(uploadDir, filename);
  const buffer = Buffer.from(await file.arrayBuffer());

  await mkdir(uploadDir, { recursive: true });
  await writeFile(outputPath, buffer);

  return Response.json({
    url: `/uploads/${filename}`
  });
}
