import type { Metadata } from "next";
import { Suspense } from "react";
import Ambient3DScene from "@/components/news/ambient-3d-scene";
import Providers from "@/components/providers";
import NewsHeader from "@/components/news/news-header";
import SiteFooter from "@/components/news/site-footer";
import { trends } from "@/lib/news/data";
import { SITE_URL, SUPPORT_EMAIL, siteOrganization } from "@/lib/site-config";
import "./globals.css";


const geistSans = { variable: "--font-geist-sans" };
const geistMono = { variable: "--font-geist-mono" };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  title: {
    default: "Stronews | Latest News, Technology, Finance and India",
    template: "%s | Stronews",
  },
  description:
    "Discover the latest India news, technology, business, finance, markets, sports, and entertainment updates with clear explainers and concise briefs.",
  applicationName: "Stronews",
  other: { "google-adsense-account": "ca-pub-2693384028569741" },
  icons: {
    icon: [{ url: "/stronews-icon.png?v=2", type: "image/png", sizes: "256x256" }],
    shortcut: "/stronews-icon.png?v=2",
    apple: "/stronews-icon.png?v=2",
  },
  verification: {
    google: "YLKsFNaBIJdtuL8iX8kGGfkf5yQJN9ThYfyZThZnpcI",
  },
  keywords: [
    "Stronews",
    "stronews news",
    "stronews carecircle",
    "India news",
    "latest news",
    "technology news",
    "business news",
    "personal finance",
    "stock market news",
    "sports news",
    "entertainment news",
  ],
  openGraph: {
    type: "website",
    siteName: "Stronews",
    locale: "en_IN",
    title: "Stronews | Latest News, Technology, Finance and India",
    description:
      "Discover the latest India news, technology, business, finance, markets, sports, and entertainment updates.",
    url: `${SITE_URL}/`,
  },
  twitter: {
    card: "summary_large_image",
    title: "Stronews | Latest News, Technology, Finance and India",
    description:
      "Discover the latest India news, technology, business, finance, markets, sports, and entertainment updates.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NewsMediaOrganization",
        "@id": `${SITE_URL}/#organization`,
        name: siteOrganization.name,
        legalName: siteOrganization.legalName,
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/stronews-logo.png`,
          width: 512,
          height: 512,
        },
        description: siteOrganization.description,
        email: SUPPORT_EMAIL,
        publishingPrinciples: `${SITE_URL}/editorial-policy`,
        ethicsPolicy: `${SITE_URL}/editorial-policy`,
        correctionsPolicy: `${SITE_URL}/editorial-policy`,
        diversityPolicy: `${SITE_URL}/editorial-policy`,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: siteOrganization.name,
        publisher: { "@id": `${SITE_URL}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_URL}/?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <meta
          name="google-site-verification"
          content="3807e1be7bd40e8cddad3fc27633914644d0f3bb"
        />
        <meta
          name="adstork-site-verification"
          content="adstork-site-verification-d377f4a864e6e97012eaf15b884891028322"
        />
        <meta name="mnd-ver" content="s7mdhftfrpnkxrhl5brcsa" />
        <meta name="clckd" content="d90a309ff29c569ba30d522904f0e93a" />
        <meta name="admaven-placement" content="Bpja6qds5" />
        <meta name="monetag" content="11cfc83771739823781d7a8c9d5574d6" />
        <meta name="48be70041ca0d5e78816c46639b3515175b97e2d" content="48be70041ca0d5e78816c46639b3515175b97e2d" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full">
        <Ambient3DScene />
        <div className="relative z-10 flex min-h-full flex-col">
          <Suspense fallback={<div className="min-h-screen bg-[#f7f6f2]" />}>
            <Providers>
              <NewsHeader trends={trends} />
              {children}
              <SiteFooter />
            </Providers>
          </Suspense>
        </div>
      </body>
    </html>
  );
}
