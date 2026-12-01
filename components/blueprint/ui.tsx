import type { CSSProperties, ReactNode } from "react";
import { SECTIONS, type SectionId } from "./content";

// Shared markup for the Blueprint page. Class names and data-* attributes are the contract with blueprint.css and scene.js.

/** Reveal delay for a `.fd` element, read by the CSS as --d. */
export const delay = (s: string) => ({ "--d": s }) as CSSProperties;

export const sectionNumber = (id: SectionId) => String(SECTIONS.findIndex((s) => s.id === id)).padStart(2, "0");

/** The ↗ / ↑ glyph after a link label; hidden from screen readers so the label reads cleanly. */
export function Arrow({ up = false }: { up?: boolean }) {
  return (
    <span className={up ? "ar up" : "ar"} aria-hidden="true">
      {up ? "↑" : "↗"}
    </span>
  );
}

/** Links to the contact section. data-c is the word the custom cursor shows on hover. */
export function ContactCta({ solid = false }: { solid?: boolean }) {
  return (
    <a className={solid ? "btn solid" : "btn"} href="#contact" data-c="go">
      Get in touch <Arrow />
    </a>
  );
}

export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener" data-c="open">
      {children} <Arrow />
    </a>
  );
}

/** "02 Selected work" over the section heading. `accent` is the emphasised words, set in blue; `tail` follows them. */
export function SectionHead({
  id,
  title,
  accent,
  tail,
  lead,
  children,
}: {
  id: SectionId;
  title: string;
  accent: string;
  tail?: string;
  lead?: string;
  children?: ReactNode;
}) {
  const label = SECTIONS.find((s) => s.id === id)!.label;
  return (
    <div className="col">
      <div className="lbl fd">
        <b>{sectionNumber(id)}</b>
        {label}
      </div>
      <h2 className="sp">
        {title} <span className="acc">{accent}</span>
        {tail}
      </h2>
      {lead && <p className="lead fd">{lead}</p>}
      {children}
    </div>
  );
}
