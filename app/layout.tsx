import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";

import { SiteShell } from "@/components/site-shell";
import { fill, getDictionary } from "@/content/i18n";
import { site } from "@/content/site";
import { languageAlternates } from "@/lib/i18n-path";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const copy = getDictionary();
const description = fill(copy.meta.description);

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: copy.meta.titleDefault,
    template: `%s · ${site.name}`,
  },
  description,
  applicationName: site.legalName,
  authors: [{ name: site.personFull }],
  creator: site.legalName,
  publisher: site.legalName,
  robots: { index: true, follow: true },
  alternates: {
    canonical: "/",
    languages: languageAlternates("/"),
  },
  openGraph: {
    type: "website",
    locale: site.ogLocale,
    url: "/",
    siteName: site.legalName,
    title: copy.meta.titleDefault,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: copy.meta.titleDefault,
    description,
  },
};

export const viewport: Viewport = {
  themeColor: "#050607",
  colorScheme: "dark",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: site.legalName,
  url: site.url,
  email: site.email,
  description,
  inLanguage: site.locale,
  areaServed: "BR",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Bento Gonçalves",
    addressRegion: "RS",
    addressCountry: "BR",
  },
  founder: {
    "@type": "Person",
    name: site.personFull,
    email: site.email,
    sameAs: [site.linkedin],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang={site.locale}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){var p=location.pathname;var l=/^\\/en(\\/|$)/.test(p)?'en':/^\\/es(\\/|$)/.test(p)?'es':/^\\/fr(\\/|$)/.test(p)?'fr':'pt-BR';document.documentElement.lang=l;})();",
          }}
        />
      </head>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[60] focus:bg-foreground focus:px-3 focus:py-2 focus:text-background"
        >
          {copy.a11y.skip}
        </a>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
