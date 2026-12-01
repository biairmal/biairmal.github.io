import type { Metadata } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import Hero from "@/components/v3/Hero";

export const metadata: Metadata = {
  title: "biairmal · v3",
  description: "Hero and Mind: a scroll-driven blueprint 3D version of biairmal.github.io.",
  robots: { index: false },
};

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono" });

// The "Hero and Mind" concept (prototype: project files art-style/hero3d). Only the hero so far.
export default function V3() {
  return (
    <div className={`${archivo.variable} ${plexMono.variable}`}>
      <Hero />
    </div>
  );
}
