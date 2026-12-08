import { Link } from "../lib/router.js";
import { Icon } from "../ds/icons.jsx";
import { profile } from "../profile.js";
import { Wireframe } from "./Wireframe.jsx";

export function SiteHeader({ current }) {
  return (
    <header className="pf-header">
      <div className="pf-wrap pf-header__row">
        <Link to="/" className="pf-mark" aria-label={`${profile.name}, home`}><span aria-hidden="true">SK</span>{profile.name}</Link>
        <nav aria-label="Site" className="pf-nav">
          <Link to="/" aria-current={current === "home" || current === "work" ? "page" : undefined}>Work</Link>
          <Link to="/system" aria-current={current === "system" ? "page" : undefined}>Design system</Link>
          {current === "home" ? <a href="#about">About</a> : <Link to="/">About</Link>}
          <a href={`mailto:${profile.email}`}>Contact</a>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="pf-footer" id="contact">
      <div className="pf-wrap pf-footer__row">
        <div>
          <p className="pf-footer__big">Let's talk about your product.</p>
          <p className="pf-muted">{profile.title}</p>
        </div>
        <div className="pf-footer__links">
          <a className="btn" href={`mailto:${profile.email}`}><Icon name="message" size={18} />Email me</a>
          <a className="btn btn--secondary" href={profile.github} target="_blank" rel="noreferrer"><Icon name="globe" size={18} />GitHub</a>
        </div>
      </div>
      <div className="pf-wrap pf-footer__fine">
        <span>© 2026 {profile.name}</span>
        <span>Every project on this site is a self-initiated concept. Brands, people and data are fictional.</span>
      </div>
    </footer>
  );
}

export function ProjectCover({ p, big }) {
  return (
    <div className={`pf-cover ${big ? "pf-cover--big" : ""}`} data-theme={p.theme} style={{ "--cv-bg": p.cover.bg, "--cv-fg": p.cover.fg, "--cv-ink": p.cover.ink }}>
      <div className="pf-cover__wf"><Wireframe id={p.id} name={p.wireframes[1] || p.wireframes[0]} /></div>
      <div className="pf-cover__brand">
        <span className="pf-cover__name">{p.brand}</span>
        <span className="pf-cover__dots" aria-hidden="true">{p.palette.slice(0, 5).map((c) => <i key={c} style={{ background: c }} />)}</span>
      </div>
    </div>
  );
}

export default function Home({ projects }) {
  return (
    <div className="pf">
      <a className="pf-skip" href="#work">Skip to work</a>
      <SiteHeader current="home" />
      <main>
        <section className="pf-hero pf-wrap">
          <p className="pf-eyebrow"><span className="pf-pulse" aria-hidden="true" />{profile.title}</p>
          <h1>Interfaces that feel <em>obvious</em>, built on systems that scale.</h1>
          <p className="pf-lead">{profile.intro}</p>
          <div className="pf-hero__cta">
            <a className="btn btn--lg" href="#work">View the work<Icon name="arrowRight" size={18} /></a>
            <Link to="/system" className="btn btn--lg btn--secondary">Explore the design system</Link>
          </div>
          <p className="pf-note"><Icon name="info" size={16} />{profile.disclaimer}</p>
        </section>

        <section id="work" className="pf-wrap pf-work" aria-labelledby="work-h" tabIndex={-1}>
          <div className="pf-sechead">
            <h2 id="work-h">Selected concepts</h2>
            <p className="pf-muted">Five products, five visual identities, one shared component library. Each one includes a full case study and a working prototype.</p>
          </div>
          <ol className="pf-grid">
            {projects.map((p, i) => (
              <li key={p.id} className={`pf-card ${i === 0 ? "pf-card--wide" : ""}`}>
                <Link to={`/case/${p.id}`} className="pf-card__media" aria-label={`${p.brand} case study`} tabIndex={-1}><ProjectCover p={p} /></Link>
                <div className="pf-card__body">
                  <p className="pf-card__meta"><span>{String(i + 1).padStart(2, "0")}</span>{p.category}<span className="pf-chip">Self-initiated</span></p>
                  <h3><Link to={`/case/${p.id}`}>{p.brand}</Link></h3>
                  <p className="pf-muted">{p.tagline}</p>
                  <div className="pf-card__links">
                    <Link to={`/case/${p.id}`} className="pf-arrow">Read case study<Icon name="arrowRight" size={16} /></Link>
                    <Link to={`/app/${p.id}`} className="pf-arrow pf-arrow--quiet">Open prototype<Icon name="arrowUpRight" size={16} /></Link>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="pf-band" aria-labelledby="process-h">
          <div className="pf-wrap">
            <div className="pf-sechead"><h2 id="process-h">How each project was made</h2><p className="pf-muted">{profile.process}</p></div>
            <ol className="pf-process">
              {[["Frame", "Problem statement, persona and measurable goals.", "flag"], ["Flow", "Key user journeys mapped step by step.", "repeat"], ["Wireframe", "Low-fidelity layouts to settle structure before style.", "grid"], ["Design", "Themed tokens, type, colour and components.", "layers"], ["Prototype", "Working React screens with real states.", "zap"], ["Check", "Automated contrast, layout and flow tests on desktop and mobile.", "checkSquare"]].map(([t, d, ic], i) => (
                <li key={t}><span className="pf-process__n">{i + 1}</span><Icon name={ic} size={20} /><strong>{t}</strong><p>{d}</p></li>
              ))}
            </ol>
          </div>
        </section>

        <section id="about" className="pf-wrap pf-about" aria-labelledby="about-h">
          <div>
            <h2 id="about-h">About</h2>
            <p className="pf-lead">I'm {profile.name}, {profile.role}. {profile.intro.split(". ").slice(1).join(". ")}</p>
          </div>
          <div className="pf-skills">
            <div><h3>Shown in this portfolio</h3><ul>{profile.skills.demonstrated.map((s) => <li key={s}><Icon name="check" size={16} />{s}</li>)}</ul></div>
            <div><h3>Tools</h3><ul>{profile.skills.tools.map((s) => <li key={s}><Icon name="layers" size={16} />{s}</li>)}</ul></div>
            <div><h3>Currently developing</h3><ul>{profile.skills.developing.map((s) => <li key={s}><Icon name="trendUp" size={16} />{s}</li>)}</ul></div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
