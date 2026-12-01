import type { Metadata } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import Blueprint from "@/components/blueprint/Blueprint";

export const metadata: Metadata = {
  title: "Bandana Abdillah · Blueprint",
  description: "Blueprint: one particle cloud redrawn as a technical drawing for every section of biairmal.github.io.",
  robots: { index: false },
};

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono" });

// The "Blueprint" concept (design/blueprint/CONCEPT.md), with its own header and footer, outside the (site) layout.
export default function BlueprintPage() {
  return (
    <div className={`${archivo.variable} ${plexMono.variable}`}>
      <Blueprint />
    </div>
  );
}
