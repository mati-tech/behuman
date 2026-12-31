import assert from "node:assert/strict";
import test from "node:test";
import { getBearerToken, isAllowedOrigin, isValidUuid, parseAllowedOrigins, sanitizeUploadFilename } from "./security.js";

test("CORS allowlist accepts only exact HTTP(S) origins", () => {
  const allowed = parseAllowedOrigins("https://behuman.azizlabs.tech, http://localhost:5173, https://example.com/path, javascript:alert(1),not-a-url");
  assert.deepEqual([...allowed], ["https://behuman.azizlabs.tech", "http://localhost:5173"]);
  assert.equal(isAllowedOrigin("https://behuman.azizlabs.tech", allowed), true);
  assert.equal(isAllowedOrigin("https://evil.behuman.azizlabs.tech", allowed), false);
  assert.equal(isAllowedOrigin("https://behuman.azizlabs.tech.evil.test", allowed), false);
  assert.equal(isAllowedOrigin(undefined, allowed), true);
});

test("Bearer token parsing is case-insensitive and rejects malformed headers", () => {
  assert.equal(getBearerToken("Bearer abc.def.ghi"), "abc.def.ghi");
  assert.equal(getBearerToken("bearer abc.def.ghi"), "abc.def.ghi");
  assert.equal(getBearerToken("Basic abc"), null);
  assert.equal(getBearerToken("Bearer token extra"), null);
  assert.equal(getBearerToken(undefined), null);
});

test("UUID validation accepts supported UUIDs and rejects malformed IDs", () => {
  assert.equal(isValidUuid("550e8400-e29b-41d4-a716-446655440000"), true);
  assert.equal(isValidUuid("not-a-uuid"), false);
  assert.equal(isValidUuid("550e8400e29b41d4a716446655440000"), false);
});

test("upload filename sanitizer removes path separators and control characters", () => {
  const value = sanitizeUploadFilename("../../private\\report\u0000.txt");
  assert.equal(value.includes("/"), false);
  assert.equal(value.includes("\\"), false);
  assert.equal(/[\u0000-\u001f]/.test(value), false);
  assert.equal(value.startsWith("."), false);
  assert.equal(sanitizeUploadFilename(""), "upload");
  assert.ok(sanitizeUploadFilename("a".repeat(200)).length <= 120);
});
