import { EMAIL, GITHUB, LINKEDIN } from "./content";
import { Arrow, ExternalLink } from "./ui";

// scene.js keeps #fclock on Jakarta time, sharing the hero clock's timer.
export function Footer() {
  return (
    <footer>
      <dl className="tb">
        <div>
          <dt>Local time</dt>
          <dd>
            <span id="fclock">--:--</span> <span className="tz">Jakarta · UTC+7</span>
          </dd>
        </div>
        <div>
          <dt>Contact</dt>
          <dd>
            <a href={"mailto:" + EMAIL} data-c="write">
              {EMAIL}
            </a>
          </dd>
        </div>
        <div>
          <dt>Elsewhere</dt>
          <dd className="tb-links">
            <ExternalLink href={GITHUB}>GitHub</ExternalLink>
            <ExternalLink href={LINKEDIN}>LinkedIn</ExternalLink>
          </dd>
        </div>
      </dl>
      <div className="tb-base">
        <span>© {new Date().getFullYear()} Bandana Irmal Abdillah</span>
        <span>Planned, built and shipped by hand</span>
        <a href="#home" data-c="top">
          Back to top <Arrow up />
        </a>
      </div>
    </footer>
  );
}
