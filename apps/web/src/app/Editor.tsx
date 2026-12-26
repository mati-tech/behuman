"use client";

import { useState, useTransition, type ChangeEvent } from "react";
import { humanize, saveDocument } from "./actions";
import { launchLanguages } from "@/lib/languages";
import { rewriteStyles, type HumanizeResult } from "@/lib/humanize";

type SavedDocument = { id: string; title: string; content: string; language: string; updated_at: string };

export function Editor({ documents }: { documents: SavedDocument[] }) {
  const [selectedId, setSelectedId] = useState("");
  const [title, setTitle] = useState("Untitled draft");
  const [content, setContent] = useState("");
  const [language, setLanguage] = useState("en");
  const [style, setStyle] = useState("clear");
  const [notice, setNotice] = useState("");
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [rewriting, setRewriting] = useState(false);
  const [result, setResult] = useState<HumanizeResult | null>(null);

  function openDocument(doc: SavedDocument) {
    setSelectedId(doc.id);
    setTitle(doc.title);
    setContent(doc.content);
    setLanguage(doc.language || "en");
    setNotice("");
  }

  function save() {
    const form = new FormData();
    form.set("id", selectedId);
    form.set("title", title);
    form.set("content", content);
    form.set("language", language);
    startTransition(async () => {
      try {
        const savedId = await saveDocument(form);
        setSelectedId(savedId);
        setNotice("Saved to your private workspace.");
      } catch {
        setNotice("Save failed. Please try again.");
      }
    });
  }

  function runHumanize() {
    if (!content.trim() || rewriting) return;
    setRewriting(true);
    setResult(null);
    setNotice("Refining your draft…");
    const form = new FormData();
    form.set("text", content);
    form.set("language", language);
    form.set("style", style);
    (async () => {
      try {
        const r = await humanize(form);
        setResult(r);
        setNotice(r.ok ? (r.changed ? "Refined — review and apply if you like it." : "No safe change was found; your text is unchanged.") : r.error ?? "Could not refine the text.");
      } catch {
        setNotice("Could not reach the rewriting service. Please try again.");
      } finally {
        setRewriting(false);
      }
    })();
  }

  function applyRewrite() {
    if (result?.ok && result.changed) {
      setContent(result.rewrittenText);
      setResult(null);
      setNotice("Applied the refined text. Remember to save.");
    }
  }

  async function uploadFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setNotice("Files must be 10 MB or smaller.");
      event.target.value = "";
      return;
    }
    setUploading(true);
    setNotice("Uploading to your private storage…");
    try {
      const formData = new FormData();
      formData.set("file", file);
      const response = await fetch("/api/files", { method: "POST", body: formData });
      if (!response.ok) throw new Error("Upload failed.");
      setNotice("File uploaded to your private storage.");
    } catch {
      setNotice("Upload failed. Check your connection and try again.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  return (
    <section className="workspace">
      <aside className="sidebar">
        <div className="sidebar-heading"><span>Your workspace</span><span className="private-label">PRIVATE</span></div>
        <button className="new-document" onClick={() => { setSelectedId(""); setTitle("Untitled draft"); setContent(""); setLanguage("en"); setNotice(""); }}>＋ New draft</button>
        <div className="document-list">
          {documents.map((doc) => (
            <button key={doc.id} className={selectedId === doc.id ? "document-link active" : "document-link"} onClick={() => openDocument(doc)}>
              <span>{doc.title}</span><small>{new Date(doc.updated_at).toLocaleDateString()}</small>
            </button>
          ))}
          {documents.length === 0 && <p className="empty-list">Your saved drafts will appear here.</p>}
        </div>
      </aside>

      <div className="editor-panel">
        <div className="editor-toolbar">
          <div><span className="eyebrow">WRITING STUDIO</span><h1>Make every word feel like yours.</h1></div>
          <button className="save-button" onClick={save} disabled={pending}>{pending ? "Saving…" : "Save draft"}</button>
        </div>
        <input className="title-input" aria-label="Document title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <div className="controls">
          <label>Language<select value={language} onChange={(e) => setLanguage(e.target.value)}>{launchLanguages.map(({ code, label }) => <option key={code} value={code}>{label}</option>)}</select></label>
          <label>Writing style<select value={style} onChange={(e) => setStyle(e.target.value)}>{rewriteStyles.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}</select></label>
        </div>
        <textarea className="writing-area" value={content} onChange={(e) => setContent(e.target.value)} placeholder="Paste or write your draft here. Your writing stays in your private workspace." />
        <div className="editor-footer"><span>{content.trim() ? content.trim().split(/\s+/).length : 0} words</span><span>{notice || "Your draft is private to your account."}</span></div>
        <div className="editor-humanize-row">
          <button className="primary-button" onClick={runHumanize} disabled={rewriting || !content.trim()}>{rewriting ? "Humanizing…" : "Humanize draft"}</button>
          {result?.ok && result.changed && <button className="secondary-button" onClick={applyRewrite}>Apply result</button>}
          <span className="humanize-hint">Keeps your meaning, facts and voice. Never promises to evade detectors.</span>
        </div>
        {result?.ok && (
          <div className="rewrite-result">
            <div className="rewrite-head"><span>Suggested rewrite</span>{result.changed ? <span className="badge-changed">Refined</span> : <span className="badge-kept">Kept original</span>}</div>
            <p className="rewrite-text">{result.rewrittenText}</p>
            {result.notes.map((n, i) => <small key={i} className="rewrite-note">{n}</small>)}
          </div>
        )}
        <div className="attachment-row"><label htmlFor="private-file">Add a private file</label><input id="private-file" type="file" onChange={uploadFile} disabled={uploading} /><span>Stored privately · max 10 MB</span></div>
      </div>
    </section>
  );
}
