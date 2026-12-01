import { AVAILABILITY, EMAIL, SECTIONS } from "./content";
import { ContactCta } from "./ui";

// Fixed layers behind and above the content. scene.js fills them by id: the grid, HUD ticks, 3D tags and the cursor.
export function Backdrop() {
  return (
    <>
      <div className="grid" />
      <div className="vig" />
      <div className="scan" id="scan" />
      <div className="hud" aria-hidden="true">
        <div className="ticks" id="ticks" />
      </div>
      <div id="tags" aria-hidden="true" />
      <div id="cur" aria-hidden="true">
        <i />
        <span id="curT">x 0000 y 0000</span>
      </div>
      <div id="curB" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <span id="curL" />
      </div>
      <div className="topfade" id="topfade" aria-hidden="true" />
    </>
  );
}

const NAV = SECTIONS.filter((s) => s.id !== "home" && s.id !== "contact");

// Header plus the mobile side menu. scene.js opens and closes the menu (#burger, #side) and marks the active link.
export function SiteHeader() {
  return (
    <>
      <header>
        <a className="brand" href="#home" aria-label="Bandana Abdillah, home">
          biairmal
          <span className="caret" aria-hidden="true" />
        </a>
        <nav className="top" id="nav">
          {NAV.map((s) => (
            <a href={"#" + s.id} key={s.id}>
              {"short" in s ? s.short : s.label}
            </a>
          ))}
        </nav>
        <ContactCta />
        <button className="burger" id="burger" aria-label="Open menu" aria-expanded="false">
          <span />
          <span />
        </button>
      </header>

      {/* closed menu is inert; scene.js toggles it */}
      <div className="side" id="side" inert>
        <div className="bk" data-close />
        <div className="pn" role="dialog" aria-modal="true" aria-label="Menu">
          <button className="x" data-close aria-label="Close menu">
            ×
          </button>
          <ol id="sideList">
            {SECTIONS.map((s, i) => (
              <li key={s.id}>
                <a href={"#" + s.id}>
                  <small>0{i}</small>
                  {s.label}
                </a>
              </li>
            ))}
          </ol>
          <div className="foot">
            <span className="live">{AVAILABILITY}</span>
            <ContactCta solid />
            <a href={"mailto:" + EMAIL}>{EMAIL}</a>
          </div>
        </div>
      </div>
    </>
  );
}
