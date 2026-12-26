import { signIn, signOut, signUp } from "./actions";
import { Editor } from "./Editor";
import { createClient } from "@/lib/supabase/server";

export default async function Home({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const params = await searchParams;
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  if (!configured) {
    return <main className="landing"><div className="brand"><span className="brand-mark">b.</span> behuman</div><div className="auth-card"><span className="eyebrow">YOUR WRITING, YOUR VOICE</span><h1>A more human way to write.</h1><p>BeHuman helps you refine your writing while keeping your meaning, facts and voice intact.</p><div className="setup-notice">Supabase is not connected yet. Add the public project URL and anon key to <code>apps/web/.env.local</code> to enable accounts and private drafts.</div></div></main>;
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return (
      <main className="landing">
        <div className="brand"><span className="brand-mark">b.</span> behuman</div>
        <div className="auth-card">
          <span className="eyebrow">YOUR WRITING, YOUR VOICE</span>
          <h1>A more human way to write.</h1>
          <p>Refine your writing while keeping your meaning, facts and voice intact.</p>
          {params.error && <div className="error-message">We couldn't complete that request. Check your details and try again.</div>}
          {params.message === "check-email" && <div className="success-message">Check your inbox to confirm your account.</div>}
          <form action={signIn} className="auth-form"><h2>Welcome back</h2><label>Email<input name="email" type="email" required autoComplete="email" /></label><label>Password<input name="password" type="password" required autoComplete="current-password" /></label><button type="submit" className="primary-button">Sign in</button></form>
          <form action={signUp} className="signup-form"><label>Create an account<input name="email" type="email" placeholder="Email address" required autoComplete="email" /><input name="password" type="password" placeholder="Password (at least 8 characters)" minLength={8} required autoComplete="new-password" /></label><button type="submit" className="secondary-button">Create account</button></form>
          <small className="privacy-note">Your drafts are private. We never use your writing for model training without your explicit consent.</small>
        </div>
      </main>
    );
  }

  const { data } = await supabase.from("documents").select("id,title,content,language,updated_at").eq("user_id", user.id).order("updated_at", { ascending: false }).limit(50);
  return <main className="app-shell"><header className="topbar"><a className="brand" href="/"><span className="brand-mark">b.</span> behuman</a><div className="account"><span>{user.email}</span><form action={signOut}><button className="signout-button">Sign out</button></form></div></header><Editor documents={data ?? []} userId={user.id} /></main>;
}
