import type { Language, Style } from "./api";
export const languages: Array<{ code: Language; label: string }> = [
  { code: "en", label: "English" }, { code: "zh", label: "Chinese" }, { code: "hi", label: "Hindi" },
  { code: "es", label: "Spanish" }, { code: "ar", label: "Arabic" }, { code: "fr", label: "French" },
  { code: "bn", label: "Bengali" }, { code: "pt", label: "Portuguese" }, { code: "id", label: "Indonesian" },
  { code: "ur", label: "Urdu" }, { code: "prs-AF", label: "Dari (Afghanistan)" }
];
export const styles: Array<{ value: Style; label: string }> = [
  { value: "neutral", label: "Neutral" }, { value: "clear", label: "Clear" }, { value: "concise", label: "Concise" },
  { value: "formal", label: "Formal" }, { value: "friendly", label: "Friendly" }
];