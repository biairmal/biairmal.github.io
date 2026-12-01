import { ALSO_SHIPPED, AVAILABILITY, EMAIL, GITHUB, LINKEDIN, MILESTONES, SERVICES, SKILLS, STATS, STEPS, STORIES, type Story } from "./content";
import { Arrow, ContactCta, ExternalLink, SectionHead, delay, sectionNumber } from "./ui";

// The page sections, in page order. data-scene names the drawing scene.js shows while the element is in view;
// .sp headings are split into words and .fd blocks fade in as they reveal; data-count numbers count up.

export function Hero() {
  return (
    <section id="home" data-scene="earth">
      <div className="lbl fd">
        <b>{sectionNumber("home")}</b>Software engineer · Jakarta, Indonesia
      </div>
      <h1 className="sp">
        Bandana
        <br />
        <span className="acc">Abdillah.</span>
      </h1>
      <div className="hero-sub">
        <div className="fd" style={delay(".5s")}>
          <p>Software that moves money and keeps data right. Every time.</p>
          <p className="avail live">{AVAILABILITY}</p>
        </div>
        <div className="btns fd" style={delay(".65s")}>
          <ContactCta solid />
          <a className="btn" href="#work" data-c="see">
            See the work ↓
          </a>
        </div>
      </div>
      <div className="meta fd" style={delay(".8s")}>
        <span>
          <b>LAT</b> 6.2088° S &nbsp;<b>LON</b> 106.8456° E
        </span>
        <span>
          <b>LOCAL</b> <span id="clock">--:--</span> UTC+7
        </span>
      </div>
    </section>
  );
}

export function WhatIDo() {
  return (
    <section id="what" data-scene="glasses">
      <SectionHead
        id="what"
        title={"You see the app. I build it,"}
        accent="inside and out"
        tail="."
        lead="The apps people use every day, and the systems behind them that move the money, check the rules and keep the data right. For banks, payments and education."
      />
      <div className="stats">
        {STATS.map((s, i) => (
          <div className="stat fd" style={i ? delay(`${i / 10}s`) : undefined} key={s.text}>
            <div className="n">
              <span data-count={s.count}>0</span>
              {s.unit && <small>{s.unit}</small>}
            </div>
            <p>{s.text}</p>
          </div>
        ))}
      </div>
      <div className="rows">
        {SERVICES.map((s, i) => (
          <div className="row fd" key={s.title}>
            <span className="k">/0{i + 1}</span>
            <div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <div className="st">{s.stack}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function StoryCard({ story: s }: { story: Story }) {
  return (
    <article className="story" data-scene={s.scene}>
      <div className="card">
        <div className="who fd">{s.who}</div>
        <h3 className="sp">{s.title}</h3>
        <div className="fig fd">
          <span className="n">
            {s.figure.prefix}
            <span data-count={s.figure.count}>0</span>
            {s.figure.suffix}
          </span>
          <span className="u">{s.figure.unit}</span>
        </div>
        <div className="sm fd">
          {s.facts.map(([b, t]) => (
            <div key={t}>
              <b>{b}</b>
              <span>{t}</span>
            </div>
          ))}
        </div>
        <div className="txt fd">
          <p>
            <b>The problem.</b> {s.problem}
          </p>
          <p>
            <b>What I did.</b> {s.did}
          </p>
        </div>
        <div className="eng fd">For engineers: {s.engineers}</div>
      </div>
    </article>
  );
}

export function Work() {
  return (
    <section id="work">
      <SectionHead id="work" title="Proof," accent="not promises." />
      <div className="work-grid">
        <div>
          {STORIES.map((s) => (
            <StoryCard story={s} key={s.scene} />
          ))}
          <div className="also">
            <div className="who fd">Also shipped</div>
            {ALSO_SHIPPED.map((a, i) => (
              <div className="ai2 fd" data-scene={a.scene} key={a.scene}>
                <span className="k">/0{i + 1}</span>
                <div>
                  <b>{a.title}</b>
                  <p>{a.text}</p>
                </div>
              </div>
            ))}
            <div className="work-cta fd">
              <span className="k">/—</span>
              <div>
                <p>Need something like this built?</p>
                <ContactCta />
              </div>
            </div>
          </div>
        </div>
        <div>
          {/* drawing frame; scene.js writes the dimension line into #fdim */}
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
  );
}

export function HowIWork() {
  return (
    <section id="how" data-scene="plates">
      <SectionHead
        id="how"
        title="Boring launches."
        accent="On purpose."
        lead="Exciting launch days mean something broke. Mine are quiet, because the risk was handled long before."
      />
      <div className="steps">
        {STEPS.map((s, i) => (
          <div className="step" data-g={i + 1} key={s.title}>
            <span className="k">{s.tag}</span>
            <div>
              <h3 className="sp">{s.title}</h3>
              <p className="q fd">{s.quote}</p>
              <p className="fd">{s.text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Experience() {
  return (
    <section id="experience" data-scene="rings">
      <SectionHead
        id="experience"
        title="From the lab"
        accent="to production."
        lead="Four years, one trajectory. Each flight of steps is one milestone."
      />
      <div className="tl">
        {MILESTONES.map((m, i) => (
          <div className="ms fd" data-g={i + 1} key={m.when}>
            <div className="when">{m.when}</div>
            <h3>
              {m.title}
              {m.at && <span> · {m.at}</span>}
            </h3>
            <p>{m.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Skills() {
  return (
    <section id="skills" data-scene="network">
      <SectionHead id="skills" title="Right tool." accent="Right job." />
      {/* hovering a group lights its cluster in the network drawing (data-g) */}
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
  );
}

export function Contact() {
  return (
    <section id="contact" data-scene="sat">
      <SectionHead id="contact" title="Next signal:" accent="yours." lead="Hiring, or building something that has to work? Tell me about it.">
        {/* scene.js copies the address on click, with a select-and-copy fallback */}
        <button className="mail fd" id="mail" data-c="copy">
          <span id="mailAddr">{EMAIL}</span> <small>COPY</small>
        </button>
        <div className="links fd">
          <ExternalLink href={LINKEDIN}>LinkedIn</ExternalLink>
          <ExternalLink href={GITHUB}>GitHub</ExternalLink>
          <a href={"mailto:" + EMAIL} data-c="write">
            Write an email <Arrow />
          </a>
        </div>
      </SectionHead>
    </section>
  );
}
