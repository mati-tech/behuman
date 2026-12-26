"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { getSql } from "@/lib/db";
import { MAX_INPUT_CHARS, type HumanizeResult } from "@/lib/humanize";

const LAUNCH_LANGUAGES = ["en", "zh", "hi", "es", "ar", "fr", "bn", "pt", "id", "ur", "prs-AF"];
const REWRITE_STYLES = ["neutral", "clear", "concise", "formal", "friendly"];

function apiBaseUrl(): string {
  return (process.env.BEHUMAN_API_URL ?? "https://behuman-api.onrender.com").replace(/\/$/, "");
}

type ApiRewrite = {
  rewritten_text: string;
  changed: boolean;
  status: string;
  language: string;
  style: string;
  warnings?: string[];
};

type ApiAnalysis = {
  language?: { label?: string | null; note?: string; needs_review?: boolean };
  structure?: { word_count?: number; sentence_count?: number };
};

// Server-side proxy to the BeHuman NLP API. Keeps the API URL server-side and
// avoids any browser CORS requirement. Callable by visitors and signed-in users;
// the one-free-try limit for anonymous visitors is a product funnel enforced in
// the browser, not a security boundary.
export async function humanize(formData: FormData): Promise<HumanizeResult> {
  const text = String(formData.get("text") ?? "");
  const language = String(formData.get("language") ?? "en");
  const style = String(formData.get("style") ?? "clear");

  const base: HumanizeResult = {
    ok: false,
    originalText: text,
    rewrittenText: text,
    changed: false,
    status: "unchanged",
    language,
    style,
    notes: [],
  };

  if (!text.trim()) return { ...base, error: "Paste or type some text first." };
  if (text.length > MAX_INPUT_CHARS)
    return { ...base, error: `Text is too long (limit ${MAX_INPUT_CHARS.toLocaleString()} characters).` };
  if (!LAUNCH_LANGUAGES.includes(language)) return { ...base, error: "Unsupported language." };
  if (!REWRITE_STYLES.includes(style)) return { ...base, error: "Unsupported style." };

  const url = apiBaseUrl();
  try {
    const [rewriteRes, analysisRes] = await Promise.all([
      fetch(`${url}/v1/rewrite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language, style }),
        cache: "no-store",
      }),
      fetch(`${url}/v1/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language }),
        cache: "no-store",
      }).catch(() => null),
    ]);

    if (!rewriteRes.ok) {
      return { ...base, error: "The rewriting service is waking up or busy. Please try again in a moment." };
    }
    const rewrite = (await rewriteRes.json()) as ApiRewrite;

    const notes: string[] = [];
    if (rewrite.status === "unsupported_language")
      notes.push("This language isn't rewritten by the current baseline yet, so your text was returned unchanged.");
    else if (!rewrite.changed)
      notes.push("No safe change was found, so your original text was kept. We never alter meaning we aren't sure about.");
    for (const w of rewrite.warnings ?? []) notes.push(w);

    let analysis: HumanizeResult["analysis"];
    if (analysisRes && analysisRes.ok) {
      const a = (await analysisRes.json()) as ApiAnalysis;
      analysis = {
        wordCount: a.structure?.word_count ?? 0,
        sentenceCount: a.structure?.sentence_count ?? 0,
        languageLabel: a.language?.label ?? null,
        languageNote: a.language?.note ?? "",
        needsReview: Boolean(a.language?.needs_review),
      };
    }

    return {
      ok: true,
      originalText: text,
      rewrittenText: rewrite.rewritten_text,
      changed: rewrite.changed,
      status: rewrite.status,
      language: rewrite.language,
      style: rewrite.style,
      notes,
      analysis,
    };
  } catch {
    return { ...base, error: "Could not reach the rewriting service. Please try again." };
  }
}

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim(), password = String(formData.get("password") ?? "");
  if (!email || !password) redirect("/?error=missing-fields");
  const result = await auth.signIn.email({ email, password });
  if (result.error) redirect("/?error=auth");
  revalidatePath("/", "layout"); redirect("/");
}
export async function signUp(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim(), password = String(formData.get("password") ?? "");
  if (!email || password.length < 8) redirect("/?error=invalid-signup");
  const result = await auth.signUp.email({ email, password, name: email.split("@")[0] || "BeHuman user" });
  if (result.error) redirect("/?error=signup");
  redirect("/?message=check-email");
}
export async function signOut() {
  await auth.signOut(); revalidatePath("/", "layout"); redirect("/");
}
export async function saveDocument(formData: FormData): Promise<string> {
  const title = String(formData.get("title") ?? "Untitled").trim().slice(0, 120) || "Untitled";
  const content = String(formData.get("content") ?? ""), language = String(formData.get("language") ?? "en"), id = String(formData.get("id") ?? "");
  if (!["en","zh","hi","es","ar","fr","bn","pt","id","ur","prs-AF"].includes(language)) throw new Error("Unsupported language.");
  if (content.length > 100_000) throw new Error("Document is too large (100,000 character limit).");
  const { data: session } = await auth.getSession(), user = session?.user;
  if (!user) throw new Error("Please sign in again.");
  const sql = getSql();
  if (id) {
    const rows = await sql`UPDATE documents SET title=${title}, content=${content}, language=${language}, updated_at=now() WHERE id=${id}::uuid AND user_id=${user.id} RETURNING id::text AS id`;
    if (!rows[0]) throw new Error("Could not save document.");
    revalidatePath("/"); return String(rows[0].id);
  }
  const rows = await sql`INSERT INTO documents (user_id,title,content,language) VALUES (${user.id},${title},${content},${language}) RETURNING id::text AS id`;
  if (!rows[0]) throw new Error("Could not save document.");
  revalidatePath("/"); return String(rows[0].id);
}
