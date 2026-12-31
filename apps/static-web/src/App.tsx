import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ChangeEvent } from "react";
import { authClient, authConfigured } from "./auth";
import { api, apiConfigured, type Document, type Language, type Rewrite, type Style } from "./api";
import { languages, styles } from "./languages";

const FREE_TRY_KEY = "behuman_free_tries_used";
const FREE_TRIAL_LIMIT = 3;
type User = { id: string; email: string };
type FileItem = { id: string; file_name: string; size_bytes: number; created_at: string };

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [text, setText] = useState("");
  const [language, setLanguage] = useState<Language>("en");
  const [style, setStyle] = useState<Style>("clear");
  const [result, setResult] = useState<Rewrite | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [freeUsed, setFreeUsed] = useState(() => Number(localStorage.getItem(FREE_TRY_KEY) || "0"));
  const [documents, setDocuments] = useState<Document[]>([]);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [title, setTitle] = useState("Untitled draft");

  useEffect(() => {
    let alive = true;
    if (!authClient) { setAuthLoading(false); return; }
    authClient.getSession().then(({ data, error }) => {
      if (!alive) return;
      if (error) setAuthMessage("Could not restore your session. Please sign in again.");
      const session = data as { user?: User } | null;
      setUser(session?.user ?? null);
    }).catch(() => { if (alive) setAuthMessage("Could not connect to authentication."); })
      .finally(() => { if (alive) setAuthLoading(false); });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!user) { setDocuments([]); setFiles([]); return; }
    Promise.all([api.documents(), api.files()]).then(([docs, uploaded]) => {
      setDocuments(docs); setFiles(uploaded);
    }).catch((e: unknown) => setNotice(e instanceof Error ? e.message : "Could not load your workspace."));
  }, [user]);

  const words = useMemo(() => text.trim() ? text.trim().split(/\s+/).length : 0, [text]);

  async function submitAuth(event: FormEvent) {
    event.preventDefault();
    if (!authClient) return;
    setAuthBusy(true); setAuthMessage("");
    try {
      const result = authMode === "signup"
        ? await authClient.signUp.email({ email, password, name: displayName })
        : await authClient.signIn.email({ email, password });
      if (result.error) throw new Error(result.error.message || "Authentication failed.");
      const session = await authClient.getSession();
      setUser((session.data as { user?: User } | null)?.user ?? null);
      if (authMode === "signup" && !session.data) setAuthMessage("Account created. Please sign in.");
    } catch (e) { setAuthMessage(e instanceof Error ? e.message : "Could not authenticate."); }
    finally { setAuthBusy(false); }
  }

  async function signOut() {
    try { await authClient?.signOut(); setUser(null); setSelectedId(""); setText(""); setResult(null); }
    catch { setNotice("Could not sign out. Please try again."); }
  }

  async function humanize() {
    if (!text.trim() || busy) return;
    if (!user && freeUsed >= FREE_TRIAL_LIMIT) return;
    setBusy(true); setResult(null); setNotice("Refining your text…");
    try {
      const value = await api.humanize(text, language, style);
      setResult(value);
      if (!user && value.ok) { const nextCount = freeUsed + 1; localStorage.setItem(FREE_TRY_KEY, String(nextCount)); setFreeUsed(nextCount); }
      setNotice(value.changed ? "Review the suggestion before applying it." : "No safe change was found; your original text is unchanged.");
    } catch (e) { setNotice(e instanceof Error ? e.message : "The rewriting service is unavailable."); }
    finally { setBusy(false); }
  }

  function newDraft() { setSelectedId(""); setTitle("Untitled draft"); setText(""); setLanguage("en"); setResult(null); setNotice(""); }
  function openDraft(doc: Document) { setSelectedId(doc.id); setTitle(doc.title); setText(doc.content); setLanguage(doc.language); setResult(null); setNotice(""); }

  async function saveDraft() {
    if (!user) { setNotice("Sign in to save private drafts."); return; }
    try {
      const saved = selectedId
        ? await api.updateDocument(selectedId, { title, content: text, language })
        : await api.createDocument({ title, content: text, language });
      setSelectedId(saved.id);
      setDocuments(current => [saved, ...current.filter(d => d.id !== saved.id)].sort((a,b) => +new Date(b.updated_at) - +new Date(a.updated_at)));
      setNotice("Saved to your private workspace.");
    } catch (e) { setNotice(e instanceof Error ? e.message : "Could not save your draft."); }
  }

  async function uploadFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]; if (!file) return;
    if (file.size > 10 * 1024 * 1024) { setNotice("Files must be 10 MB or smaller."); event.target.value = ""; return; }
    try { await api.upload(file); setFiles(await api.files()); setNotice("File uploaded to private storage."); }
    catch (e) { setNotice(e instanceof Error ? e.message : "Upload failed."); }
    finally { event.target.value = ""; }
  }

  async function removeFile(id: string) {
    try { await api.deleteFile(id); setFiles(await api.files()); setNotice("File deleted."); }
    catch (e) { setNotice(e instanceof Error ? e.message : "Could not delete the file."); }
  }

  return <main className="page">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark">b.</span> behuman</a>
      <div className="top-actions">
        {user ? <><span className="user-email">{user.email}</span><button className="quiet-button" onClick={signOut}>Sign out</button></> : <a className="quiet-button" href="#account">Sign in</a>}
      </div>
    </header>

    {!user && <section className="hero">
      <span className="eyebrow">YOUR WRITING, YOUR VOICE</span>
      <h1>Make AI-assisted writing sound human — without losing your meaning.</h1>
      <p>Paste your draft and refine it in seconds. BeHuman aims to preserve your facts, numbers and intent in eleven languages, including Afghan Dari.</p>
    </section>}

    <section className={user ? "workspace" : "try-card"}>
      {user && <aside className="sidebar">
        <div className="side-heading">Your workspace <span>PRIVATE</span></div>
        <button className="new-button" onClick={newDraft}>＋ New draft</button>
        <div className="doc-list">{documents.map(doc => <button key={doc.id} className={selectedId === doc.id ? "doc active" : "doc"} onClick={() => openDraft(doc)}><strong>{doc.title}</strong><small>{new Date(doc.updated_at).toLocaleDateString()}</small></button>)}
          {!documents.length && <p className="muted small">Your saved drafts will appear here.</p>}</div>
      </aside>}
      <div className="editor">
        {user && <div className="editor-head"><div><span className="eyebrow">WRITING STUDIO</span><h2>Make every word feel like yours.</h2></div><button className="secondary-button" onClick={saveDraft}>Save draft</button></div>}
        {user && <input className="title-field" value={title} onChange={e => setTitle(e.target.value)} aria-label="Document title" />}
        {!apiConfigured && <div className="notice" role="status" aria-live="polite">Public preview: text refinement, sign-in and private workspace features will activate after the Render API and Neon Auth are connected.</div>}
        <div className="select-row">
          <label>Language<select value={language} onChange={e => setLanguage(e.target.value as Language)}>{languages.map(x => <option key={x.code} value={x.code}>{x.label}</option>)}</select></label>
          <label>Writing style<select value={style} onChange={e => setStyle(e.target.value as Style)}>{styles.map(x => <option key={x.value} value={x.value}>{x.label}</option>)}</select></label>
        </div>
        <div className="text-grid">
          <label className="text-pane"><span>Your text <small>{words} words · {text.length.toLocaleString()} characters</small></span><textarea value={text} onChange={e => setText(e.target.value)} placeholder="Paste or write your draft here. We'll refine it while keeping your meaning, facts and voice." /></label>
          <div className="text-pane"><span>Suggested result {result?.changed && <small className="status">REFINED</small>}</span><div className="output">{busy ? <p className="muted">Working on it…</p> : result?.ok ? result.rewrittenText : <p className="muted">Your refined text will appear here.</p>}</div></div>
        </div>
        {result?.ok && <div className="notes">{result.analysis && <span>{result.analysis.wordCount} words · {result.analysis.sentenceCount} sentences{result.analysis.languageLabel ? ` · ${result.analysis.languageLabel}` : ""}</span>}{result.notes.map((note,i) => <span key={i}>{note}</span>)}</div>}
        <div className="actions"><button className="primary-button" disabled={!apiConfigured || busy || !text.trim()} onClick={humanize}>{busy ? "Humanizing…" : "Humanize text"}</button>{result?.ok && result.changed && <button className="secondary-button" onClick={() => { setText(result.rewrittenText); setResult(null); setNotice("Applied suggestion. Save your draft to keep it."); }}>Apply suggestion</button>}<span className="muted">{notice || (user ? "Your writing stays private to your account." : user === null && freeUsed >= FREE_TRIAL_LIMIT ? "Your free tries have been used." : `${FREE_TRIAL_LIMIT - freeUsed} free tries remaining — no account needed.`)}</span></div>
        {!user && freeUsed >= FREE_TRIAL_LIMIT && <div className="gate"><strong>Your free tries have been used.</strong><p>Create a free account to humanize more text and save drafts privately.</p><a className="primary-button" href="#account">Create a free account</a></div>}
        {!user && <p className="privacy">We do not promise to fool AI detectors. Your text is not used for model training without explicit consent.</p>}
        {user && <section className="files"><div><strong>Private files</strong><small>Upload and manage your files · 10 MB maximum</small></div><input type="file" onChange={uploadFile} /><ul>{files.map(file => <li key={file.id}><button className="file-link" onClick={() => { api.download(file.id).catch(e => setNotice(e instanceof Error ? e.message : "Could not download the file.")); }}>{file.file_name}</button><span>{Math.ceil(file.size_bytes / 1024)} KB</span><button className="remove" onClick={() => removeFile(file.id)} aria-label={`Delete ${file.file_name}`}>×</button></li>)}</ul></section>}
      </div>
    </section>

    {!user && <section id="account" className="account-card">
      <span className="eyebrow">FREE ACCOUNT</span><h2>{authMode === "signup" ? "Create your private workspace" : "Keep going with a free account"}</h2>
      <p>Save drafts, access your writing from anywhere, and continue refining your work.</p>
      {!authConfigured && <div className="notice">Authentication is not configured in this preview. Set the public Neon Auth URL before testing account access.</div>}
      {authMessage && <div className="notice" role="status" aria-live="polite">{authMessage}</div>}
      <form onSubmit={submitAuth}>
        {authMode === "signup" && <label>Name<input type="text" required autoComplete="name" value={displayName} onChange={e => setDisplayName(e.target.value)} /></label>}
        <label>Email<input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label>Password<input type="password" minLength={8} required autoComplete={authMode === "signup" ? "new-password" : "current-password"} value={password} onChange={e => setPassword(e.target.value)} /></label>
        <button className="primary-button" disabled={!authConfigured || authBusy}>{authBusy ? "Please wait…" : authMode === "signup" ? "Create free account" : "Sign in"}</button>
      </form>
      <button className="switch-mode" onClick={() => { setAuthMode(authMode === "signup" ? "signin" : "signup"); setAuthMessage(""); }}>{authMode === "signup" ? "Already have an account? Sign in" : "New to BeHuman? Create an account"}</button>
      {authLoading && <small className="muted">Checking your session…</small>}
    </section>}
    <footer>BeHuman · Writing quality and faithful revision, not detector evasion.</footer>
  </main>;
}