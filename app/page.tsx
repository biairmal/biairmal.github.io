import type { Metadata } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import Blueprint from "@/components/blueprint/Blueprint";

export const metadata: Metadata = {
  title: "Bandana Abdillah · Software engineer",
  description:
    "Bandana Irmal Abdillah, software engineer in Jakarta. Software that moves money and keeps data right: banking, payments and education. Open to full-time roles and freelance.",
};

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono" });

// The home page brings its own header and footer, so it sits outside the (site) layout. The previous home is /v1.
export default function HomePage() {
  return (
    <div className={`${archivo.variable} ${plexMono.variable}`}>
      <Blueprint />
    </div>
  );
}
