import type { Metadata } from "next";
import { IBM_Plex_Mono, Source_Sans_3, Syne } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const display = Syne({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const body = Source_Sans_3({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "GRAMER — Grammar-aware multimodal emotion recognition",
  // description:
  //   "Upload ASL signing video to translate, compare facial emotion models, and fuse face + hand cues.",
  description:
    "Emotion recognition in sign language: facial emotion models, face + hand fusion, and GGDN, which separates grammar markers from emotion.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable} h-full antialiased`}
    >
      <body
        className="min-h-full flex flex-col font-sans text-ink"
        suppressHydrationWarning
      >
        <SiteHeader />
        <div className="flex-1">{children}</div>
      </body>
    </html>
  );
}
