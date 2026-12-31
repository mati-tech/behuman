import { getAccessToken } from "./auth";

const base = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
export const apiConfigured = Boolean(base);
export type Language = "en" | "zh" | "hi" | "es" | "ar" | "fr" | "bn" | "pt" | "id" | "ur" | "prs-AF";
export type Style = "neutral" | "clear" | "concise" | "formal" | "friendly";
export type Document = { id: string; title: string; content: string; language: Language; updated_at: string };
export type Rewrite = { ok: boolean; originalText: string; rewrittenText: string; changed: boolean; status: string; language: string; style: string; notes: string[]; analysis?: { wordCount: number; sentenceCount: number; languageLabel?: string | null; languageNote?: string; needsReview?: boolean }; error?: string };

async function request<T>(path: string, init: RequestInit = {}, authenticated = true): Promise<T> {
  if (!base) throw new Error("The application API URL is not configured.");
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData)) headers.set("Content-Type", "application/json");
  if (authenticated) headers.set("Authorization", `Bearer ${await getAccessToken()}`);
  const method = (init.method ?? "GET").toUpperCase();
  let response = await fetch(`${base}${path}`, { ...init, headers });
  // Refresh the Neon access token once for safe, read-only requests only.
  if (response.status === 401 && authenticated && method === "GET") {
    headers.set("Authorization", `Bearer ${await getAccessToken()}`);
    response = await fetch(`${base}${path}`, { ...init, headers });
  }
  if (response.status === 204) return undefined as T;
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload?.error?.message || "The request could not be completed.");
  return payload as T;
}

export const api = {
  humanize: (text: string, language: Language, style: Style) => request<Rewrite>("/v1/humanize", { method: "POST", body: JSON.stringify({ text, language, style }) }, false),
  documents: () => request<Document[]>("/v1/documents"),
  createDocument: (value: { title: string; content: string; language: Language }) => request<Document>("/v1/documents", { method: "POST", body: JSON.stringify(value) }),
  updateDocument: (id: string, value: Partial<{ title: string; content: string; language: Language }>) => request<Document>(`/v1/documents/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(value) }),
  upload: (file: File) => { const body = new FormData(); body.set("file", file); return request<{ id: string; file_name: string; size_bytes: number }>("/v1/files", { method: "POST", body }); },
  files: () => request<Array<{ id: string; file_name: string; size_bytes: number; created_at: string }>>("/v1/files"),
  download: async (id: string) => { const result = await request<{ url: string }>(`/v1/files/${encodeURIComponent(id)}/download`); window.location.assign(result.url); },
  deleteFile: (id: string) => request<void>(`/v1/files/${encodeURIComponent(id)}`, { method: "DELETE" })
};