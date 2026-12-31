import Fastify, { type FastifyRequest } from "fastify";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import rateLimit from "@fastify/rate-limit";
import { neon } from "@neondatabase/serverless";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "node:crypto";
import { getBearerToken, isAllowedOrigin, isValidUuid, parseAllowedOrigins, sanitizeUploadFilename } from "./security.js";

const languages = new Set(["en","zh","hi","es","ar","fr","bn","pt","id","ur","prs-AF"]);
const styles = new Set(["neutral","clear","concise","formal","friendly"]);
const maxFileBytes = 10 * 1024 * 1024;
const app = Fastify({ logger: { redact: ["req.headers.authorization"] }, bodyLimit: 12 * 1024 * 1024 });
const required = (name: string): string => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
};
const sql = neon(required("DATABASE_URL"));
const issuer = required("NEON_AUTH_ISSUER");
const jwksUrl = new URL(required("NEON_AUTH_JWKS_URL"));
const jwks = createRemoteJWKSet(jwksUrl);
const bucket = process.env.BEHUMAN_FILES_BUCKET ?? "behuman-user-files";
const nlpUrl = (process.env.BEHUMAN_NLP_API_URL ?? "https://behuman-api.onrender.com").replace(/\/$/, "");
const s3 = new S3Client({
  region: required("AWS_REGION"),
  endpoint: required("AWS_ENDPOINT_URL_S3"),
  forcePathStyle: true,
  credentials: { accessKeyId: required("AWS_ACCESS_KEY_ID"), secretAccessKey: required("AWS_SECRET_ACCESS_KEY") }
});
type User = { id: string; email?: string; name?: string };
declare module "fastify" { interface FastifyRequest { user?: User; requestId: string } }
const error = (code: string, message: string, requestId: string) => ({ error: { code, message, requestId } });
const languagesOk = (value: unknown): value is string => typeof value === "string" && languages.has(value);
const allowedOrigins = parseAllowedOrigins(process.env.BEHUMAN_CORS_ORIGINS ?? "");

app.addHook("onRequest", async (request, reply) => {
  const incomingId = request.headers["x-request-id"]?.toString();
  request.requestId = incomingId && /^[A-Za-z0-9._:-]{1,100}$/.test(incomingId) ? incomingId : randomUUID();
  reply.header("X-Request-ID", request.requestId);
});
await app.register(cors, {
  origin: (origin, callback) => {
    callback(null, isAllowedOrigin(origin, allowedOrigins));
  },
  methods: ["GET","POST","PATCH","DELETE","OPTIONS"],
  allowedHeaders: ["Authorization","Content-Type","X-Request-ID"]
});
await app.register(multipart, { limits: { fileSize: maxFileBytes, files: 1 } });
await app.register(rateLimit, { global: true, max: 600, timeWindow: "1 hour" });

async function authenticate(request: FastifyRequest): Promise<User | null> {
  const token = getBearerToken(request.headers.authorization);
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, jwks, { issuer });
    if (typeof payload.sub !== "string" || !payload.sub) return null;
    return { id: payload.sub, ...(typeof payload.email === "string" ? { email: payload.email } : {}) };
  } catch { return null; }
}
app.addHook("preHandler", async (request, reply) => {
  if (request.url === "/health" || request.url.startsWith("/v1/humanize")) return;
  const user = await authenticate(request);
  if (!user) return reply.code(401).send(error("unauthorized", "Please sign in again.", request.requestId));
  request.user = user;
});
const owner = (request: FastifyRequest) => request.user!.id;

app.get("/health", async () => ({ status: "ok", service: "behuman-app-api" }));
app.get("/v1/me", async request => ({ id: owner(request), email: request.user?.email ?? null }));

app.post("/v1/humanize", { config: { rateLimit: { max: 8, timeWindow: "1 minute" } } }, async (request, reply) => {
  const body = request.body as { text?: unknown; language?: unknown; style?: unknown };
  if (typeof body?.text !== "string" || !body.text.trim() || body.text.length > 20000 || !languagesOk(body.language) || typeof body.style !== "string" || !styles.has(body.style))
    return reply.code(400).send(error("invalid_input", "Check the text, language and style.", request.requestId));
  try {
    const rewriteInput = { text: body.text, language: body.language, style: body.style };
    const [rewriteRes, analysisRes] = await Promise.all([
      fetch(`${nlpUrl}/v1/rewrite`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(rewriteInput), signal: AbortSignal.timeout(45000) }),
      fetch(`${nlpUrl}/v1/analyze`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: body.text, language: body.language }), signal: AbortSignal.timeout(30000) }).catch(() => null)
    ]);
    if (!rewriteRes.ok) throw new Error("NLP rewrite unavailable");
    const rewrite = await rewriteRes.json() as { rewritten_text?: unknown; changed?: unknown; status?: unknown; language?: unknown; style?: unknown; warnings?: unknown };
    if (typeof rewrite.rewritten_text !== "string" || typeof rewrite.changed !== "boolean" || typeof rewrite.status !== "string" || typeof rewrite.language !== "string" || typeof rewrite.style !== "string" || (rewrite.warnings !== undefined && (!Array.isArray(rewrite.warnings) || !rewrite.warnings.every((item): item is string => typeof item === "string")))) throw new Error("Invalid NLP rewrite response");
    const analysis = analysisRes?.ok ? await analysisRes.json() as { structure?: { word_count?: number; sentence_count?: number }; language?: { label?: string; note?: string; needs_review?: boolean } } : undefined;
    const notes = [...(rewrite.warnings ?? [])];
    if (!rewrite.changed) notes.push("No safe change was found, so your original text was kept.");
    return { ok: true, originalText: body.text, rewrittenText: rewrite.rewritten_text, changed: rewrite.changed, status: rewrite.status, language: rewrite.language, style: rewrite.style, notes,
      ...(analysis ? { analysis: { wordCount: analysis.structure?.word_count ?? 0, sentenceCount: analysis.structure?.sentence_count ?? 0, languageLabel: analysis.language?.label ?? null, languageNote: analysis.language?.note ?? "", needsReview: Boolean(analysis.language?.needs_review) } } : {}) };
  } catch { return reply.code(502).send(error("upstream_unavailable", "The rewriting service is temporarily unavailable.", request.requestId)); }
});

app.get("/v1/documents", async request => sql`SELECT id::text AS id,title,content,language,created_at,updated_at FROM public.documents WHERE user_id=${owner(request)} ORDER BY updated_at DESC LIMIT 50`);
app.post("/v1/documents", async (request, reply) => {
  const b = request.body as { title?: unknown; content?: unknown; language?: unknown };
  if (typeof b?.content !== "string" || b.content.length > 100000 || !languagesOk(b.language) || (b.title !== undefined && typeof b.title !== "string"))
    return reply.code(400).send(error("invalid_input", "Invalid document fields.", request.requestId));
  const title = (b.title ?? "Untitled").trim().slice(0,120) || "Untitled";
  const rows = await sql`INSERT INTO public.documents(user_id,title,content,language) VALUES(${owner(request)},${title},${b.content},${b.language}) RETURNING id::text AS id,title,content,language,created_at,updated_at`;
  return reply.code(201).send(rows[0]);
});
app.get<{ Params: { id: string } }>("/v1/documents/:id", async (request, reply) => {
  if (!isValidUuid(request.params.id)) return reply.code(400).send(error("invalid_id","Invalid document ID.",request.requestId));
  const rows = await sql`SELECT id::text AS id,title,content,language,created_at,updated_at FROM public.documents WHERE id=${request.params.id}::uuid AND user_id=${owner(request)}`;
  return rows[0] ?? reply.code(404).send(error("not_found","Document not found.",request.requestId));
});
app.patch<{ Params: { id: string } }>("/v1/documents/:id", async (request, reply) => {
  if (!isValidUuid(request.params.id)) return reply.code(400).send(error("invalid_id","Invalid document ID.",request.requestId));
  const b = request.body as { title?: unknown; content?: unknown; language?: unknown };
  if (!b || (b.title === undefined && b.content === undefined && b.language === undefined) || (b.title !== undefined && typeof b.title !== "string") || (b.content !== undefined && (typeof b.content !== "string" || b.content.length > 100000)) || (b.language !== undefined && !languagesOk(b.language)))
    return reply.code(400).send(error("invalid_input","Invalid document fields.",request.requestId));
  const rows = await sql`UPDATE public.documents SET title=COALESCE(${b.title === undefined ? null : b.title.trim().slice(0,120) || "Untitled"},title),content=COALESCE(${b.content === undefined ? null : b.content},content),language=COALESCE(${b.language === undefined ? null : b.language},language),updated_at=now() WHERE id=${request.params.id}::uuid AND user_id=${owner(request)} RETURNING id::text AS id,title,content,language,created_at,updated_at`;
  return rows[0] ?? reply.code(404).send(error("not_found","Document not found.",request.requestId));
});
app.delete<{ Params: { id: string } }>("/v1/documents/:id", async (request, reply) => {
  if (!isValidUuid(request.params.id)) return reply.code(400).send(error("invalid_id","Invalid document ID.",request.requestId));
  const rows = await sql`DELETE FROM public.documents WHERE id=${request.params.id}::uuid AND user_id=${owner(request)} RETURNING id`;
  if (!rows[0]) return reply.code(404).send(error("not_found","Document not found.",request.requestId));
  return reply.code(204).send();
});

app.get("/v1/files", async request => sql`SELECT id::text AS id,file_name,content_type,size_bytes,created_at FROM public.user_files WHERE user_id=${owner(request)} ORDER BY created_at DESC LIMIT 100`);
app.post("/v1/files", async (request, reply) => {
  const part = await request.file();
  if (!part) return reply.code(400).send(error("invalid_input","Choose a file to upload.",request.requestId));
  const chunks: Buffer[] = []; let size = 0;
  for await (const chunk of part.file) {
    const data = Buffer.from(chunk); size += data.length;
    if (size > maxFileBytes) return reply.code(413).send(error("too_large","File exceeds 10 MiB.",request.requestId));
    chunks.push(data);
  }
  if (!size) return reply.code(400).send(error("invalid_input","Empty files are not allowed.",request.requestId));
  const displayName = sanitizeUploadFilename(part.filename);
  const objectKey = `${owner(request)}/${randomUUID()}-${displayName}`;
  await s3.send(new PutObjectCommand({ Bucket: bucket, Key: objectKey, Body: Buffer.concat(chunks), ContentType: "application/octet-stream" }));
  try {
    const rows = await sql`INSERT INTO public.user_files(user_id,object_key,file_name,content_type,size_bytes) VALUES(${owner(request)},${objectKey},${displayName},'application/octet-stream',${size}) RETURNING id::text AS id,file_name,size_bytes,created_at`;
    return reply.code(201).send(rows[0]);
  } catch (insertError) {
    try { await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: objectKey })); }
    catch (cleanupError) { request.log.error({ requestId: request.requestId, cleanupError }, "Could not remove uploaded object after metadata failure"); }
    throw insertError;
  }
});
app.get<{ Params: { id: string } }>("/v1/files/:id/download", async (request, reply) => {
  if (!isValidUuid(request.params.id)) return reply.code(400).send(error("invalid_id","Invalid file ID.",request.requestId));
  const rows = await sql`SELECT object_key,file_name FROM public.user_files WHERE id=${request.params.id}::uuid AND user_id=${owner(request)}`;
  if (!rows[0]) return reply.code(404).send(error("not_found","File not found.",request.requestId));
  const url = await getSignedUrl(s3,new GetObjectCommand({Bucket:bucket,Key:rows[0].object_key,ResponseContentDisposition:`attachment; filename="${String(rows[0].file_name).replace(/["\\r\\n]/g,"_")}"`}),{expiresIn:60});
  return { url, expiresIn: 60 };
});
app.delete<{ Params: { id: string } }>("/v1/files/:id", async (request, reply) => {
  if (!isValidUuid(request.params.id)) return reply.code(400).send(error("invalid_id","Invalid file ID.",request.requestId));
  const rows = await sql`SELECT object_key FROM public.user_files WHERE id=${request.params.id}::uuid AND user_id=${owner(request)}`;
  if (!rows[0]) return reply.code(404).send(error("not_found","File not found.",request.requestId));
  await s3.send(new DeleteObjectCommand({Bucket:bucket,Key:rows[0].object_key}));
  await sql`DELETE FROM public.user_files WHERE id=${request.params.id}::uuid AND user_id=${owner(request)}`;
  return reply.code(204).send();
});

app.setErrorHandler((err, request, reply) => {
  if (typeof err === "object" && err !== null && "statusCode" in err && err.statusCode === 413) return reply.code(413).send(error("too_large","Request is too large.",request.requestId));
  request.log.error({ err, requestId: request.requestId }, "Application API request failed");
  return reply.code(500).send(error("internal_error","An unexpected error occurred.",request.requestId));
});
const port = Number(process.env.PORT ?? 10000);
await app.listen({ host: "0.0.0.0", port });
