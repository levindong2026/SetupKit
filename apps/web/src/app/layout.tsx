import type { Metadata } from "next";
import type { ReactNode } from "react";
import "../styles/globals.css";

export const metadata: Metadata = {
  title: "SetupKit — Every app. Official source. One setup.",
  description:
    "Discover official and open-source apps, build a kit, and generate one transparent install command for Windows, macOS, or Linux.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
