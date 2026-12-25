import type { Metadata } from "next";
import { PrimitivesShowcase } from "./primitives-showcase";

export const metadata: Metadata = {
  title: "Primitives Showcase — SetupKit (Dev)",
  robots: { index: false, follow: false },
};

export default function PrimitivesPage() {
  return <PrimitivesShowcase />;
}
