import { Backdrop, SiteHeader } from "./Chrome";
import { Footer } from "./Footer";
import { SceneCanvas } from "./SceneCanvas";
import { Contact, Experience, Hero, HowIWork, Skills, WhatIDo, Work } from "./Sections";
import "./blueprint.css";

// The home page: one particle cloud redrawn as a technical drawing for each section.
// A server component; only <SceneCanvas> runs on the client.
export default function Blueprint() {
  return (
    <div className="bp">
      <SceneCanvas />
      <Backdrop />
      <SiteHeader />
      <main>
        <Hero />
        <WhatIDo />
        <Work />
        <HowIWork />
        <Experience />
        <Skills />
        <Contact />
      </main>
      <Footer />
      <div className="toast" id="toast" role="status" aria-live="polite" />
    </div>
  );
}
