import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { deriveCatalogCounts, loadCatalog } from "@/lib/catalog";
import "../styles/globals.css";

export const metadata: Metadata = {
  title: "SetupKit — Every app. Official source. One setup.",
  description:
    "Discover official and open-source apps, build a kit, and generate one transparent install command for Windows, macOS, or Linux.",
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('setupkit-theme');var d=window.matchMedia('(prefers-color-scheme: dark)').matches;if(t==='dark'||((!t||t==='system')&&d)){document.documentElement.classList.add('dark');}}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  const apps = loadCatalog();
  const counts = deriveCatalogCounts(apps);
  const searchItems = apps.map((app) => ({
    id: app.id,
    name: app.name,
    summary: app.summary,
    tier: app.tier,
  }));

  return (
    <html lang="en" suppressHydrationWarning>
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
        <Header searchItems={searchItems} />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer counts={counts} />
      </body>
    </html>
  );
}
