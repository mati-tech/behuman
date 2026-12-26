"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) redirect("/?error=missing-fields");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/?error=auth");
  revalidatePath("/", "layout");
  redirect("/");
}

export async function signUp(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || password.length < 8) redirect("/?error=invalid-signup");

  const supabase = await createClient();
  const origin = (await headers()).get("origin");
  const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: origin ? `${origin}/auth/callback` : undefined } });
  if (error) redirect("/?error=signup");
  redirect("/?message=check-email");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function saveDocument(formData: FormData): Promise<string> {
  const title = String(formData.get("title") ?? "Untitled").trim().slice(0, 120) || "Untitled";
  const content = String(formData.get("content") ?? "");
  const language = String(formData.get("language") ?? "en");
  const id = String(formData.get("id") ?? "");
  const supportedLanguages = ["en", "zh", "hi", "es", "ar", "fr", "bn", "pt", "id", "ur", "prs-AF"];
  if (!supportedLanguages.includes(language)) throw new Error("Unsupported language.");
  if (content.length > 100_000) throw new Error("Document is too large (100,000 character limit).");

  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) throw new Error("Please sign in again.");

  if (id) {
    const { data, error } = await supabase.from("documents")
      .update({ title, content, language, updated_at: new Date().toISOString() })
      .eq("id", id).eq("user_id", user.id).select("id").single();
    if (error || !data) throw new Error("Could not save document.");
    revalidatePath("/");
    return data.id;
  }

  const { data, error } = await supabase.from("documents")
    .insert({ user_id: user.id, title, content, language }).select("id").single();
  if (error || !data) throw new Error("Could not save document.");
  revalidatePath("/");
  return data.id;
}
