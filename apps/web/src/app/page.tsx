import { Suspense } from "react";
import Link from "next/link";
import { signIn, signOut, signUp } from "./actions";
import { Editor } from "./Editor";
import { TryBox } from "./TryBox";
import { auth } from "@/lib/auth/server";
import { getSql } from "@/lib/db";

type SavedDocument = { id: string; title: string; content: string; language: string; updated_at: string };

function LoadingWorkspace() {
  return (
    <div className="landing">
      <div className="auth-card">
        <p>Loading…</p>
      </div>
    </div>
  );
}

function Landing({ error, message }: { error?: string; message?: string }) {
  return (
    <main className="landing">
      <header className="landing-nav">
        <div className="brand">
          <span className="brand-mark">b.</span> behuman
        </div>
        <a className="nav-signin" href="#account">
          Sign in
        </a>
      </header>

      <section className="hero">
        <span className="eyebrow">YOUR WRITING, YOUR VOICE</span>
        <h1>Make AI-assisted writing sound human — without losing your meaning.</h1>
        <p>
          Paste your draft and refine it in seconds. BeHuman keeps your facts, numbers and intent intact, in eleven
          languages including Afghan Dari. Try it once free — no account needed.
        </p>
      </section>

      <section className="try-wrap">
        <TryBox authed={false} />
      </section>

      <section id="account" className="account-section">
        <div className="auth-card">
          <span className="eyebrow">FREE ACCOUNT</span>
          <h2 className="account-title">Keep going — create a free account</h2>
          <p className="account-sub">
            Humanize more text, save your drafts to a private workspace, and return anytime. The account is free; Pro
            features come later.
          </p>
          {error && (
            <div className="error-message">We could not complete that request. Check your details and try again.</div>
          )}
          {message === "check-email" && (
            <div className="success-message">Your account was created. Sign in to open your workspace.</div>
          )}
          <form action={signUp} className="signup-form">
            <label>
              Create an account
              <input name="email" type="email" placeholder="Email address" required autoComplete="email" />
              <input
                name="password"
                type="password"
                placeholder="Password (at least 8 characters)"
                minLength={8}
                required
                autoComplete="new-password"
              />
            </label>
            <button type="submit" className="secondary-button">
              Create free account
            </button>
          </form>
          <form action={signIn} className="auth-form">
            <h3>Already have an account?</h3>
            <label>
              Email
              <input name="email" type="email" required autoComplete="email" />
            </label>
            <label>
              Password
              <input name="password" type="password" required autoComplete="current-password" />
            </label>
            <button type="submit" className="primary-button">
              Sign in
            </button>
          </form>
          <small className="privacy-note">
            Your drafts are private. We never use your writing for model training without your explicit consent, and we
            never promise to evade AI detectors.
          </small>
        </div>
      </section>
    </main>
  );
}

async function Workspace({ error, message }: { error?: string; message?: string }) {
  const { data: session } = await auth.getSession();
  const user = session?.user;
  if (!user) return <Landing error={error} message={message} />;

  const sql = getSql();
  const documents = (await sql`SELECT id::text AS id,title,content,language,updated_at::text AS updated_at FROM documents WHERE user_id=${user.id} ORDER BY updated_at DESC LIMIT 50`) as SavedDocument[];
  return (
    <main className="app-shell">
      <header className="topbar">
        <Link className="brand" href="/">
          <span className="brand-mark">b.</span> behuman
        </Link>
        <div className="account">
          <span>{user.email}</span>
          <form action={signOut}>
            <button className="signout-button">Sign out</button>
          </form>
        </div>
      </header>
      <Editor documents={documents} />
    </main>
  );
}

export default async function Home({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const params = await searchParams;
  return (
    <Suspense fallback={<LoadingWorkspace />}>
      <Workspace error={params.error} message={params.message} />
    </Suspense>
  );
}
