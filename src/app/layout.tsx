import type { Metadata } from "next";
import { Archivo_Black, Inter } from "next/font/google";

import { PreviewBanner } from "@/components/preview-banner";
import { site, siteLive } from "@/lib/site";

import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

const archivoBlack = Archivo_Black({
  variable: "--font-archivo-black",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | ${site.tagline}`, template: `%s | ${site.name}` },
  description: site.description,
  alternates: { canonical: "./" },
  ...(!siteLive && { robots: { index: false, follow: false } }),
  // Titles and descriptions are filled in from each page's own metadata.
  openGraph: { siteName: site.name, type: "website", locale: "en_IN", url: "./" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${archivoBlack.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {!siteLive && <PreviewBanner />}
        {children}
      </body>
    </html>
  );
}
