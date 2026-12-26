export const launchLanguages = [
  { code: "en", label: "English" },
  { code: "zh", label: "Mandarin Chinese" },
  { code: "hi", label: "Hindi" },
  { code: "es", label: "Spanish" },
  { code: "ar", label: "Standard Arabic" },
  { code: "fr", label: "French" },
  { code: "bn", label: "Bengali" },
  { code: "pt", label: "Portuguese" },
  { code: "id", label: "Indonesian" },
  { code: "ur", label: "Urdu" },
  { code: "prs-AF", label: "Dari (Afghanistan)" },
] as const;

export type LaunchLanguage = (typeof launchLanguages)[number]["code"];
