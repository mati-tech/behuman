// Shared types and option lists for the humanize/rewrite flow.
// The API's rewrite styles are: neutral | clear | concise | formal | friendly.

export const rewriteStyles = [
  { value: "clear", label: "Clear" },
  { value: "concise", label: "Concise" },
  { value: "friendly", label: "Friendly" },
  { value: "neutral", label: "Natural" },
  { value: "formal", label: "Formal" },
] as const;

export type RewriteStyle = (typeof rewriteStyles)[number]["value"];

export const MAX_INPUT_CHARS = 20_000;

export type HumanizeResult = {
  ok: boolean;
  error?: string;
  originalText: string;
  rewrittenText: string;
  changed: boolean;
  status: string;
  language: string;
  style: string;
  // Transparent notes the UI can show. We never promise detector evasion.
  notes: string[];
  // Lightweight analysis signal (word/sentence counts, language note).
  analysis?: {
    wordCount: number;
    sentenceCount: number;
    languageLabel: string | null;
    languageNote: string;
    needsReview: boolean;
  };
};
