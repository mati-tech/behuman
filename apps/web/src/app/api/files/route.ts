import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth/server";
import { getSql } from "@/lib/db";
export const runtime = "nodejs";
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const BUCKET = "behuman-user-files";
function getStorageClient() {
  const { AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_ENDPOINT_URL_S3, AWS_REGION } = process.env;
  if (!AWS_ACCESS_KEY_ID || !AWS_SECRET_ACCESS_KEY || !AWS_ENDPOINT_URL_S3 || !AWS_REGION) throw new Error("Neon Object Storage is not configured.");
  return new S3Client({ region: AWS_REGION, endpoint: AWS_ENDPOINT_URL_S3, forcePathStyle: true, credentials: { accessKeyId: AWS_ACCESS_KEY_ID, secretAccessKey: AWS_SECRET_ACCESS_KEY } });
}
export async function POST(request: NextRequest) {
  const { data: session } = await auth.getSession();
  const user = session?.user;
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const file = (await request.formData()).get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose a file to upload." }, { status: 400 });
  if (file.size === 0 || file.size > MAX_FILE_BYTES) return NextResponse.json({ error: "Files must be between 1 byte and 10 MB." }, { status: 413 });
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(0, 120) || "upload";
  const objectKey = `${user.id}/${crypto.randomUUID()}-${safeName}`;
  const client = getStorageClient();
  await client.send(new PutObjectCommand({ Bucket: BUCKET, Key: objectKey, Body: Buffer.from(await file.arrayBuffer()), ContentType: file.type || "application/octet-stream" }));
  try {
    const sql = getSql();
    await sql`INSERT INTO user_files (user_id, object_key, file_name, content_type, size_bytes) VALUES (${user.id}, ${objectKey}, ${file.name.slice(0, 255)}, ${file.type || "application/octet-stream"}, ${file.size})`;
  } catch {
    await client.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: objectKey }));
    return NextResponse.json({ error: "The file could not be saved to your workspace." }, { status: 500 });
  }
  return NextResponse.json({ ok: true, fileName: file.name }, { status: 201 });
}
