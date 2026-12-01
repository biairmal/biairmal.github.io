"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { SKILLS } from "./skills";
import "./blueprint.css";

// The /blueprint page. The markup is static; ./scene.js (loaded on the client only) draws the particle drawings
// and drives the classes, counters, tags, cursor and menu by id and class, as the concept page did.
const d = (s: string) => ({ "--d": s }) as CSSProperties;

export default function Blueprint() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let stop: (() => void) | undefined;
    let cancelled = false;
    import("./scene").then(({ startBlueprint }) => {
      if (!cancelled && root.current) stop = startBlueprint(root.current);
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  return (
    <div ref={root} className="bp">
      <canvas id="gl" aria-hidden="true" />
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
      <header>
        <a className="brand" href="#home" aria-label="Bandana Abdillah, home">
          biairmal
          <span className="caret" aria-hidden="true" />
        </a>
        <nav className="top" id="nav">
          <a href="#what">What I do</a>
          <a href="#work">Work</a>
          <a href="#how">How I work</a>
          <a href="#experience">Experience</a>
          <a href="#skills">Skills</a>
        </nav>
        <a className="btn" href="#contact" data-c="go">
          Get in touch <span className="ar" aria-hidden="true">↗</span>
        </a>
        <button className="burger" id="burger" aria-label="Open menu" aria-expanded="false">
          <span />
          <span />
        </button>
      </header>

      <div className="side" id="side" inert>
        <div className="bk" data-close />
        <div className="pn" role="dialog" aria-modal="true" aria-label="Menu">
          <button className="x" data-close aria-label="Close menu">
            ×
          </button>
          <ol id="sideList">
            {["Home", "What I do", "Selected work", "How I work", "Experience", "Skills", "Contact"].map((t, i) => (
              <li key={t}>
                <a href={"#" + ["home", "what", "work", "how", "experience", "skills", "contact"][i]}>
                  <small>0{i}</small>
                  {t}
                </a>
              </li>
            ))}
          </ol>
          <div className="foot">
            <span className="live">Open to full-time roles &amp; freelance</span>
            <a className="btn solid" href="#contact">
              Get in touch <span className="ar" aria-hidden="true">↗</span>
            </a>
            <a href="mailto:bandanairmal@gmail.com">bandanairmal@gmail.com</a>
          </div>
        </div>
      </div>

      <main>
        {/* 00 HERO */}
        <section id="home" data-scene="earth">
          <div className="lbl fd">
            <b>00</b>Software engineer · Jakarta, Indonesia
          </div>
          <h1 className="sp">
            Bandana
            <br />
            <span className="acc">Abdillah.</span>
          </h1>
          <div className="hero-sub">
            <div className="fd" style={d(".5s")}>
              <p>Software that moves money and keeps data right. Every time.</p>
              <p className="avail live">Open to full-time roles &amp; freelance</p>
            </div>
            <div className="btns fd" style={d(".65s")}>
              <a className="btn solid" href="#contact" data-c="go">
                Get in touch <span className="ar" aria-hidden="true">↗</span>
              </a>
              <a className="btn" href="#work" data-c="see">
                See the work ↓
              </a>
            </div>
          </div>
          <div className="meta fd" style={d(".8s")}>
            <span>
              <b>LAT</b> 6.2088° S &nbsp;<b>LON</b> 106.8456° E
            </span>
            <span>
              <b>LOCAL</b> <span id="clock">--:--</span> UTC+7
            </span>
          </div>
        </section>

        {/* 01 WHAT */}
        <section id="what" data-scene="glasses">
          <div className="col">
            <div className="lbl fd">
              <b>01</b>What I do
            </div>
            <h2 className="sp">
              You see the app. I&nbsp;build it, <span className="acc">inside and out</span>.
            </h2>
            <p className="lead fd">
              The apps people use every day, and the systems behind them that move the money, check the rules and keep the data right. For banks,
              payments and education.
            </p>
          </div>
          <div className="stats">
            <div className="stat fd">
              <div className="n">
                <span data-count="4">0</span>
                <small>yrs</small>
              </div>
              <p>in the field, building production software</p>
            </div>
            <div className="stat fd" style={d(".1s")}>
              <div className="n">
                <span data-count="5">0</span>
                <small>+</small>
              </div>
              <p>client projects delivered, in banking, payments and education</p>
            </div>
            <div className="stat fd" style={d(".2s")}>
              <div className="n">
                <span data-count="102">0</span>
              </div>
              <p>man-days saved on one release</p>
            </div>
          </div>
          <div className="rows">
            <div className="row fd">
              <span className="k">/01</span>
              <div>
                <h3>Software that doesn&apos;t break</h3>
                <p>APIs, microservices, event-driven systems and the web apps on top, carrying real money and real records.</p>
                <div className="st">.NET Core · Go · Spring Boot · Azure · AWS</div>
              </div>
            </div>
            <div className="row fd">
              <span className="k">/02</span>
              <div>
                <h3>Old systems, made new</h3>
                <p>Old code gets slow to change and risky to touch. I rewrite it smaller and cleaner, without breaking what customers use today.</p>
                <div className="st">Java → Go · design patterns · no single points of failure</div>
              </div>
            </div>
            <div className="row fd">
              <span className="k">/03</span>
              <div>
                <h3>Work that ships</h3>
                <p>
                  I work side by side with the client&apos;s own developers, keep the standards high and speak up early when delivery slips. On some
                  projects, I&apos;ve led the team too.
                </p>
                <div className="st">Joint teams · Definition of Ready &amp; Done · code review</div>
              </div>
            </div>
          </div>
        </section>

        {/* 02 WORK */}
        <section id="work">
          <div className="col">
            <div className="lbl fd">
              <b>02</b>Selected work
            </div>
            <h2 className="sp">
              Proof, <span className="acc">not promises.</span>
            </h2>
          </div>
          <div className="work-grid">
            <div>
              <article className="story" data-scene="engine">
                <div className="card">
                  <div className="who fd">Major Indonesian bank · Mobile banking rewrite · Go, AWS</div>
                  <h3 className="sp">80,000 lines of Java. Now 7,600 of Go.</h3>
                  <div className="fig fd">
                    <span className="n">
                      −<span data-count="90">0</span>%
                    </span>
                    <span className="u">bill payment code</span>
                  </div>
                  <div className="sm fd">
                    <div>
                      <b>102</b>
                      <span>man-days saved on one release</span>
                    </div>
                    <div>
                      <b>4 → 1</b>
                      <span>services merged</span>
                    </div>
                    <div>
                      <b>0</b>
                      <span>outages from the cache</span>
                    </div>
                  </div>
                  <div className="txt fd">
                    <p>
                      <b>The problem.</b> Every biller (electricity, phone, water) had its own near-copy of the same logic. One change meant many edits.
                    </p>
                    <p>
                      <b>What I did.</b> Rebuilt the shared steps once, as one engine. Custom code stays only where a biller truly differs. A cache that
                      could take the service down now falls back to the database.
                    </p>
                  </div>
                  <div className="eng fd">For engineers: Go, Factory pattern, OpenShift on AWS, Jenkins, Grafana, Amazon S3</div>
                </div>
              </article>
              <article className="story" data-scene="hourglass">
                <div className="card">
                  <div className="who fd">Same bank project · Delivery</div>
                  <h3 className="sp">A rewrite that stopped slipping.</h3>
                  <div className="fig fd">
                    <span className="n" data-count="3">
                      0
                    </span>
                    <span className="u">releases shipped</span>
                  </div>
                  <div className="sm fd">
                    <div>
                      <b>Rarely</b>
                      <span>work carried over, down from every sprint</span>
                    </div>
                    <div>
                      <b>3</b>
                      <span>domains: registration, transfer, bill payment</span>
                    </div>
                    <div>
                      <b>AI</b>
                      <span>review checks new Go against old Java</span>
                    </div>
                  </div>
                  <div className="txt fd">
                    <p>
                      <b>The problem.</b> Release 1 spilled over every sprint, and estimates missed the real work.
                    </p>
                    <p>
                      <b>What I did.</b> Raised the root causes with management and helped fix the process before more coding: a clear Definition of Ready
                      and Done, tighter AI rules, and an automated review against the legacy API.
                    </p>
                  </div>
                  <div className="eng fd">For engineers: Scrum, DoR/DoD, AI steering rules, automated AI code review</div>
                </div>
              </article>
              <article className="story" data-scene="events">
                <div className="card">
                  <div className="who fd">One of Indonesia&apos;s largest private universities · Azure</div>
                  <h3 className="sp">University data in sync. Cloud bill down.</h3>
                  <div className="fig fd">
                    <span className="n" data-count="1">
                      0
                    </span>
                    <span className="u">building block for every data type</span>
                  </div>
                  <div className="sm fd">
                    <div>
                      <b>Events</b>
                      <span>core system → Azure apps</span>
                    </div>
                    <div>
                      <b>Tested</b>
                      <span>under load, slow queries tuned</span>
                    </div>
                    <div>
                      <b>Lower</b>
                      <span>cost per database operation</span>
                    </div>
                  </div>
                  <div className="txt fd">
                    <p>
                      <b>The problem.</b> New Azure apps needed student and course records all the time, and the database charged for every operation.
                    </p>
                    <p>
                      <b>What I did.</b> A middle layer picks up each change, reshapes it and passes it on. I designed the data layout so every operation
                      stays cheap.
                    </p>
                  </div>
                  <div className="eng fd">For engineers: Azure Event Hub, reusable base subscriber, Cosmos DB partition keys, JMeter</div>
                </div>
              </article>
              <div className="also">
                <div className="who fd">Also shipped</div>
                {[
                  ["bank", "Payments platform for a global bank", "Indonesian operations, linked to a leading biller aggregator. .NET microservices."],
                  ["soleui", "SoleUI, one design system built twice", "A company-wide design system, built in React and again in Blazor."],
                  ["travel", "Travel order system", "Indonesia's state-owned electricity company. From request to flight booking. Freelance, full-stack."],
                  ["contest", "Online competition platform", "A university-wide competition, run fully online during COVID-19. 17 competitions."],
                ].map(([scene, b, p], i) => (
                  <div className="ai2 fd" data-scene={scene} key={scene}>
                    <span className="k">/0{i + 1}</span>
                    <div>
                      <b>{b}</b>
                      <p>{p}</p>
                    </div>
                  </div>
                ))}
                <div className="work-cta fd">
                  <span className="k">/—</span>
                  <div>
                    <p>Need something like this built?</p>
                    <a className="btn" href="#contact" data-c="go">
                      Get in touch <span className="ar" aria-hidden="true">↗</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <div className="frame">
                <i />
                <i />
                <i />
                <i />
                <div className="dim" id="fdim">
                  W 1600 · H 900
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 03 HOW */}
        <section id="how" data-scene="plates">
          <div className="col">
            <div className="lbl fd">
              <b>03</b>How I work
            </div>
            <h2 className="sp">
              Boring launches. <span className="acc">On purpose.</span>
            </h2>
            <p className="lead fd">Exciting launch days mean something broke. Mine are quiet, because the risk was handled long before.</p>
          </div>
          <div className="steps">
            {[
              ["01 · Before code", "Plan", "Surprises are cheaper on paper.", 'Goal, requirements and risks first, with an agreed "ready" and "done".'],
              ["02 · Small pieces", "Build", "Less code beats more code.", "Every piece reviewed and tested. I pick the design that removes code."],
              ["03 · Launch day", "Ship", "Always a way back.", "Automated pipelines, staged rollouts and a rollback plan."],
              ["04 · After launch", "Sustain", "Watched from day one.", "Monitoring, quick fixes, and changes based on how people really use it."],
            ].map(([k, h, q, p], i) => (
              <div className="step" data-g={i + 1} key={h}>
                <span className="k">{k}</span>
                <div>
                  <h3 className="sp">{h}</h3>
                  <p className="q fd">{q}</p>
                  <p className="fd">{p}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 04 EXPERIENCE */}
        <section id="experience" data-scene="rings">
          <div className="col">
            <div className="lbl fd">
              <b>04</b>Experience
            </div>
            <h2 className="sp">
              From the lab <span className="acc">to production.</span>
            </h2>
            <p className="lead fd">Four years, one trajectory. Each flight of steps is one milestone.</p>
          </div>
          <div className="tl">
            {[
              ["2018 – 2022", "BSc Computer Science", "Universitas Padjadjaran", "GPA 3.62 / 4.00."],
              ["2021", "Freelance web developer", "", "Took a university-wide competition fully online."],
              ["Feb – Jun 2022", "Lab assistant", "Universitas Padjadjaran", "Guided 50+ students through programming and final projects."],
              [
                "Oct 2022 – now",
                "Software Engineer, Level 4",
                "PT Solusi Kode Indonesia",
                "5+ client projects in banking, payments, education and enterprise. Led the team on a bank rewrite.",
              ],
              ["Dec 2025 – Feb 2026", "Freelance full-stack engineer", "", "Travel order system for Indonesia's state-owned electricity company."],
            ].map(([when, h, at, p], i) => (
              <div className="ms fd" data-g={i + 1} key={when}>
                <div className="when">{when}</div>
                <h3>
                  {h}
                  {at && <span> · {at}</span>}
                </h3>
                <p>{p}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 05 SKILLS */}
        <section id="skills" data-scene="network">
          <div className="col">
            <div className="lbl fd">
              <b>05</b>Skills
            </div>
            <h2 className="sp">
              Right tool. <span className="acc">Right job.</span>
            </h2>
          </div>
          <div className="sk" id="sk">
            {SKILLS.map(([group, items], i) => (
              <div className="sg fd" data-g={i + 1} key={group}>
                <h3>
                  <small>0{i + 1}</small>
                  {group}
                </h3>
                <div className="chips">
                  {items.map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 06 CONTACT */}
        <section id="contact" data-scene="sat">
          <div className="col">
            <div className="lbl fd">
              <b>06</b>Contact
            </div>
            <h2 className="sp">
              Next signal: <span className="acc">yours.</span>
            </h2>
            <p className="lead fd">Hiring, or building something that has to work? Tell me about it.</p>
            <button className="mail fd" id="mail" data-c="copy">
              <span id="mailAddr">bandanairmal@gmail.com</span> <small>COPY</small>
            </button>
            <div className="links fd">
              <a href="https://www.linkedin.com/in/bandanairmal" target="_blank" rel="noopener" data-c="open">
                LinkedIn <span className="ar" aria-hidden="true">↗</span>
              </a>
              <a href="https://github.com/biairmal" target="_blank" rel="noopener" data-c="open">
                GitHub <span className="ar" aria-hidden="true">↗</span>
              </a>
              <a href="mailto:bandanairmal@gmail.com" data-c="write">
                Write an email <span className="ar" aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </section>
      </main>
      <footer className="foot-tb">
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
              <a href="mailto:bandanairmal@gmail.com" data-c="write">
                bandanairmal@gmail.com
              </a>
            </dd>
          </div>
          <div>
            <dt>Elsewhere</dt>
            <dd className="tb-links">
              <a href="https://github.com/biairmal" target="_blank" rel="noopener" data-c="open">
                GitHub <span className="ar" aria-hidden="true">↗</span>
              </a>
              <a href="https://www.linkedin.com/in/bandanairmal" target="_blank" rel="noopener" data-c="open">
                LinkedIn <span className="ar" aria-hidden="true">↗</span>
              </a>
            </dd>
          </div>
        </dl>
        <div className="tb-base">
          <span>© {new Date().getFullYear()} Bandana Irmal Abdillah</span>
          <span>Planned, built and shipped by hand</span>
          <a href="#home" data-c="top">
            Back to top <span className="ar up" aria-hidden="true">↑</span>
          </a>
        </div>
      </footer>
      <div className="toast" id="toast" role="status" aria-live="polite" />
    </div>
  );
}
