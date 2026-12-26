"use client";

import { useRef, useState, useSyncExternalStore, useTransition } from "react";
import { humanize } from "./actions";
import { launchLanguages } from "@/lib/languages";
import { rewriteStyles, MAX_INPUT_CHARS, type HumanizeResult } from "@/lib/humanize";

const FREE_TRY_KEY = "behuman_free_try_used";

// Read the one-free-try marker without a setState-in-effect. On the server and
// first client render this is false (SSR has no localStorage); it reconciles on
// mount. The in-memory `freeUsedNow` flag covers the case where storage is blocked.
function readStoredFreeUsed(): boolean {
  try {
    return window.localStorage.getItem(FREE_TRY_KEY) === "1";
  } catch {
    return false;
  }
}
const subscribeNoop = () => () => {};

export function TryBox({ authed }: { authed: boolean }) {
  const [text, setText] = useState("");
  const [language, setLanguage] = useState("en");
  const [style, setStyle] = useState("clear");
  const [result, setResult] = useState<HumanizeResult | null>(null);
  const [freeUsedNow, setFreeUsedNow] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const resultRef = useRef<HTMLDivElement>(null);

  const storedFreeUsed = useSyncExternalStore(subscribeNoop, readStoredFreeUsed, () => false);
  const freeUsed = authed ? false : storedFreeUsed || freeUsedNow;

  function run() {
    if (!text.trim() || pending) return;
    // Anonymous visitor who already used their free try -> show the sign-up gate.
    if (!authed && freeUsed) {
      setGateOpen(true);
      return;
    }
    const form = new FormData();
    form.set("text", text);
    form.set("language", language);
    form.set("style", style);
    startTransition(async () => {
      const r = await humanize(form);
      setResult(r);
      if (r.ok && !authed) {
        setFreeUsedNow(true);
        try {
          window.localStorage.setItem(FREE_TRY_KEY, "1");
        } catch {
          // ignore storage failures; the in-memory flag still gates this session
        }
      }
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
    });
  }

  const chars = text.length;
  const over = chars > MAX_INPUT_CHARS;
  const showGate = gateOpen || (!authed && freeUsed && !pending);

  return (
    <div className="try">
      <div className="try-controls">
        <label>
          Language
          <select value={language} onChange={(e) => setLanguage(e.target.value)}>
            {launchLanguages.map(({ code, label }) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Style
          <select value={style} onChange={(e) => setStyle(e.target.value)}>
            {rewriteStyles.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="try-grid">
        <div className="try-pane">
          <div className="pane-head">
            <span>Your text</span>
            <span className={over ? "char-count over" : "char-count"}>
              {chars.toLocaleString()} / {MAX_INPUT_CHARS.toLocaleString()}
            </span>
          </div>
          <textarea
            className="try-area"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste your AI-assisted draft here. We'll refine it while keeping your meaning, facts and voice."
          />
        </div>
        <div className="try-pane">
          <div className="pane-head">
            <span>Result</span>
            {result?.changed && <span className="badge-changed">Refined</span>}
            {result && !result.changed && result.ok && <span className="badge-kept">Kept original</span>}
          </div>
          <div className="try-output" ref={resultRef}>
            {pending && <p className="output-hint">Working on it…</p>}
            {!pending && !result && (
              <p className="output-hint">Your refined text will appear here, side by side with the original.</p>
            )}
            {!pending && result?.error && <p className="output-error">{result.error}</p>}
            {!pending && result?.ok && <p className="output-text">{result.rewrittenText}</p>}
          </div>
        </div>
      </div>

      {result?.ok && (
        <div className="try-notes">
          {result.analysis && (
            <span>
              {result.analysis.wordCount} words · {result.analysis.sentenceCount} sentences
              {result.analysis.languageLabel ? ` · ${result.analysis.languageLabel}` : ""}
            </span>
          )}
          {result.notes.map((n, i) => (
            <span key={i} className="note-item">
              {n}
            </span>
          ))}
        </div>
      )}

      <div className="try-actions">
        <button className="primary-button try-run" onClick={run} disabled={pending || over || !text.trim()}>
          {pending ? "Humanizing…" : "Humanize"}
        </button>
        {!authed && !freeUsed && <span className="try-hint">One free try — no account needed.</span>}
        {!authed && freeUsed && <span className="try-hint">You&apos;ve used your free try.</span>}
      </div>

      {showGate && (
        <div className="gate" role="dialog" aria-label="Create a free account">
          <h3>Create a free account to keep going</h3>
          <p>
            You&apos;ve used your free try. Make a free account to humanize more text, save your drafts privately, and
            pick up where you left off. Pro features come later — the account itself is free.
          </p>
          <a className="primary-button gate-cta" href="#account">
            Create free account
          </a>
          <button className="gate-dismiss" onClick={() => setGateOpen(false)}>
            Maybe later
          </button>
        </div>
      )}

      <p className="try-privacy">
        We don&apos;t promise to fool AI detectors, and we never use your text for training without your explicit
        consent.
      </p>
    </div>
  );
}
