export function parseAllowedOrigins(value: string): ReadonlySet<string> {
  const origins = new Set<string>();
  for (const candidate of value.split(",")) {
    const origin = candidate.trim();
    if (!origin) continue;
    try {
      const parsed = new URL(origin);
      if ((parsed.protocol === "https:" || parsed.protocol === "http:") &&
          parsed.origin === origin && !parsed.username && !parsed.password) origins.add(origin);
    } catch {
      // Ignore malformed entries rather than widening the allowlist.
    }
  }
  return origins;
}

export function isAllowedOrigin(origin: string | undefined, allowed: ReadonlySet<string>): boolean {
  // Requests without an Origin header (for example, health probes) are not browser CORS requests.
  return origin === undefined || allowed.has(origin);
}

export function getBearerToken(header: string | undefined): string | null {
  if (!header) return null;
  const match = /^Bearer\s+([^\s]+)$/i.exec(header.trim());
  return match?.[1] ?? null;
}

export function isValidUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export function sanitizeUploadFilename(value: string): string {
  const sanitized = value.normalize("NFKC").replace(/[\\/]/g, "-")
    .replace(/[^\p{L}\p{N}._ -]/gu, "-").replace(/^\.+/, "").trim().slice(0, 120);
  return sanitized || "upload";
}
