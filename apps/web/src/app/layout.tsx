import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { KitProvider } from "@/components/kit/kit-provider";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

import { MobileKitBar } from "@/components/kit/mobile-kit-bar";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { Toaster } from "@/components/ui/toaster";
import { deriveCatalogCounts, loadCatalog } from "@/lib/catalog";
import { loadDiscovery } from "@/lib/discovery";
import "../styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://setupkit.app",
  ),
  title: "SetupKit — Every app. Official source. One setup.",
  description:
    "Discover official and open-source apps, build a kit, and generate one transparent install command for Windows, macOS, or Linux.",
  alternates: {
    types: {
      "application/rss+xml": "/feed.xml",
    },
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('setupkit-theme');var d=window.matchMedia('(prefers-color-scheme: dark)').matches;if(t==='dark'||((!t||t==='system')&&d)){document.documentElement.classList.add('dark');}}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  const apps = loadCatalog();
  const counts = deriveCatalogCounts(apps);
  const discovery = loadDiscovery();
  const searchItems = apps.map((app) => ({
    id: app.id,
    name: app.name,
    summary: app.summary,
    tier: app.tier,
  }));
  const discoverySearchItems = discovery.apps.map((app) => ({
    id: app.id,
    name: app.name,
    summary: app.summary,
    repo: app.repo,
  }));
  const validIds = [
    ...apps.map((app) => app.id),
    ...discovery.apps.map((app) => `gh:${app.id}`),
  ];

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: static theme bootstrap prevents FOUC */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
        >
          Skip to main content
        </a>
        <KitProvider validIds={validIds}>
          <Header
            searchItems={searchItems}
            discoveryItems={discoverySearchItems}
          />
          <main id="main-content" className="flex-1 pb-16 md:pb-0">
            {children}
          </main>
          <Footer counts={counts} />
          <MobileKitBar />
          <Toaster />
        </KitProvider>
      </body>
    </html>
  );
}
