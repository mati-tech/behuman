import { Suspense } from "react";
import Link from "next/link";
import { signIn, signOut, signUp } from "./actions";
import { Editor } from "./Editor";
import { auth } from "@/lib/auth/server";
import { getSql } from "@/lib/db";
type SavedDocument = { id: string; title: string; content: string; language: string; updated_at: string };
function LoadingWorkspace() { return <div className="auth-card"><p>Loading your private workspace…</p></div>; }
async function Workspace({ error, message }: { error?: string; message?: string }) {
  const { data: session } = await auth.getSession(), user = session?.user;
  if (!user) return (
    <main className="landing"><div className="brand"><span className="brand-mark">b.</span> behuman</div><div className="auth-card">
      <span className="eyebrow">YOUR WRITING, YOUR VOICE</span><h1>A more human way to write.</h1><p>Refine your writing while keeping your meaning, facts and voice intact.</p>
      {error && <div className="error-message">We could not complete that request. Check your details and try again.</div>}
      {message === "check-email" && <div className="success-message">Your account was created. Sign in to open your workspace.</div>}
      <form action={signIn} className="auth-form"><h2>Welcome back</h2><label>Email<input name="email" type="email" required autoComplete="email" /></label><label>Password<input name="password" type="password" required autoComplete="current-password" /></label><button type="submit" className="primary-button">Sign in</button></form>
      <form action={signUp} className="signup-form"><label>Create an account<input name="email" type="email" placeholder="Email address" required autoComplete="email" /><input name="password" type="password" placeholder="Password (at least 8 characters)" minLength={8} required autoComplete="new-password" /></label><button type="submit" className="secondary-button">Create account</button></form>
      <small className="privacy-note">Your drafts are private. We never use your writing for model training without your explicit consent.</small>
    </div></main>
  );
  const sql = getSql();
  const documents = await sql`SELECT id::text AS id,title,content,language,updated_at::text AS updated_at FROM documents WHERE user_id=${user.id} ORDER BY updated_at DESC LIMIT 50` as SavedDocument[];
  return <main className="app-shell"><header className="topbar"><Link className="brand" href="/"><span className="brand-mark">b.</span> behuman</Link><div className="account"><span>{user.email}</span><form action={signOut}><button className="signout-button">Sign out</button></form></div></header><Editor documents={documents} /></main>;
}
export default async function Home({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const params = await searchParams;
  return <Suspense fallback={<LoadingWorkspace />}><Workspace error={params.error} message={params.message} /></Suspense>;
}
