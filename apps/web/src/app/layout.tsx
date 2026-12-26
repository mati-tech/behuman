import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BeHuman — Your writing, your voice",
  description: "A multilingual writing assistant that helps you refine your writing while preserving meaning and intent.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
