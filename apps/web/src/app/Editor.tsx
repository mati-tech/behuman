"use client";

import { useState, useTransition, type ChangeEvent } from "react";
import { createClient } from "@/lib/supabase/browser";
import { saveDocument } from "./actions";
import { launchLanguages } from "@/lib/languages";

type SavedDocument = { id: string; title: string; content: string; language: string; updated_at: string };

const languages = [
  ["en", "English"], ["zh", "Mandarin Chinese"], ["hi", "Hindi"], ["es", "Spanish"],
  ["ar", "Standard Arabic"], ["fr", "French"], ["bn", "Bengali"], ["pt", "Portuguese"],
  ["id", "Indonesian"], ["ur", "Urdu"], ["prs-AF", "Dari (Afghanistan)"],
];

export function Editor({ documents, userId }: { documents: SavedDocument[]; userId: string }) {
  const [selectedId, setSelectedId] = useState("");
  const [title, setTitle] = useState("Untitled draft");
  const [content, setContent] = useState("");
  const [language, setLanguage] = useState("en");
  const [tone, setTone] = useState("Natural");
  const [notice, setNotice] = useState("");
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);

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
      const supabase = createClient();
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const path = `${userId}/${crypto.randomUUID()}-${safeName}`;
      const { error } = await supabase.storage.from("user-files").upload(path, file, { upsert: false });
      if (error) throw error;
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
          <label>Writing style<select value={tone} onChange={(e) => setTone(e.target.value)}>{["Natural", "Clear and concise", "Professional", "Academic", "Friendly"].map((item) => <option key={item}>{item}</option>)}</select></label>
        </div>
        <textarea className="writing-area" value={content} onChange={(e) => setContent(e.target.value)} placeholder="Paste or write your draft here. Your writing stays in your private workspace." />
        <div className="editor-footer"><span>{content.trim() ? content.trim().split(/\s+/).length : 0} words</span><span>{notice || "Your draft is private to your account."}</span></div>
        <div className="attachment-row"><label htmlFor="private-file">Add a private file</label><input id="private-file" type="file" onChange={uploadFile} disabled={uploading} /><span>Stored privately · max 10 MB</span></div>
        <div className="coming-soon"><span className="sparkle">✳</span><div><strong>Rewrite tools are being built</strong><p>Language-aware suggestions, meaning checks and side-by-side revisions are next.</p></div></div>
      </div>
    </section>
  );
}
