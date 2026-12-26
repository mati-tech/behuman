"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { getSql } from "@/lib/db";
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
