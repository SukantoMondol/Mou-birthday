import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Pinyon_Script, Hind_Siliguri, Tiro_Bangla } from "next/font/google";
import { content } from "./content";
import "./globals.css";
import "./extra.css";
import "./pink.css";
import "./mobile.css";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--f-serif",
});
const script = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--f-script" });
const bn = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600"],
  variable: "--f-bn",
});
const bnSerif = Tiro_Bangla({
  subsets: ["bengali", "latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--f-bn-serif",
});

export const metadata: Metadata = {
  title: `Happy Birthday, ${content.name}`,
  description: `${content.nameBn}, তোমার জন্য একটা ছোট্ট উপহার।`,
  robots: { index: false, follow: false },
  openGraph: {
    title: `Happy Birthday, ${content.name}`,
    description: "তোমার জন্য একটা ছোট্ট উপহার। খুলে দেখো।",
  },
};

export const viewport: Viewport = {
  themeColor: "#e0457b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={`${serif.variable} ${script.variable} ${bn.variable} ${bnSerif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
