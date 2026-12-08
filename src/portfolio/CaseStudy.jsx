import { useState } from "react";
import { Link } from "../lib/router.js";
import { Icon } from "../ds/icons.jsx";
import { Segmented } from "../ds/components.jsx";
import { projects } from "../projects.js";
import { SiteHeader, SiteFooter, ProjectCover } from "./Home.jsx";
import { Wireframe } from "./Wireframe.jsx";

function Section({ id, n, title, children, wide }) {
  return (
    <section className={`cs-section ${wide ? "cs-section--wide" : ""}`} aria-labelledby={id}>
      <div className="cs-section__label"><span>{n}</span><h2 id={id}>{title}</h2></div>
      <div className="cs-section__body">{children}</div>
    </section>
  );
}

export default function CaseStudy({ project: p }) {
  const idx = projects.findIndex((x) => x.id === p.id);
  const next = projects[(idx + 1) % projects.length];
  const [screen, setScreen] = useState(p.screens.find(([r]) => /home|dashboard|overview/.test(r))?.[0] || p.screens[0][0]);
  const isMobileFirst = p.id === "fintech";
  const [device, setDevice] = useState(isMobileFirst ? "mobile" : "desktop");

  return (
    <div className="pf">
      <SiteHeader current="work" />
      <main>
        <header className="cs-hero pf-wrap">
          <Link to="/" className="pf-back"><Icon name="arrowLeft" size={16} />All work</Link>
          <p className="pf-card__meta"><span>{String(idx + 1).padStart(2, "0")}</span>{p.category}<span className="pf-chip">Self-initiated concept</span></p>
          <h1>{p.brand}</h1>
          <p className="pf-lead">{p.tagline}</p>
          <dl className="cs-facts">
            <div><dt>Role</dt><dd>Sole designer · concept to coded prototype</dd></div>
            <div><dt>Platform</dt><dd>{p.platform}</dd></div>
            <div><dt>Typography</dt><dd>{p.fonts}</dd></div>
            <div><dt>Deliverables</dt><dd>Flows, wireframes, UI, design tokens, React prototype</dd></div>
          </dl>
          <div className="pf-hero__cta">
            <Link to={`/app/${p.id}`} className="btn btn--lg">Launch prototype<Icon name="arrowUpRight" size={18} /></Link>
            <a href="#screens" className="btn btn--lg btn--secondary">See the screens</a>
          </div>
        </header>
        <div className="pf-wrap"><ProjectCover p={p} big /></div>

        <div className="pf-wrap cs-body">
          <Section id="problem" n="01" title="The problem">
            <p className="cs-big">{p.problem}</p>
          </Section>

          <Section id="persona" n="02" title="Who it's for">
            <div className="cs-persona">
              <div className="cs-persona__id">
                <span className="cs-persona__av" style={{ background: p.cover.fg, color: p.cover.bg }} aria-hidden="true">{p.persona.name[0]}</span>
                <div><strong>{p.persona.name}</strong><span className="pf-muted">{p.persona.role}</span></div>
              </div>
              <blockquote>“{p.persona.quote}”</blockquote>
              <div className="cs-two">
                <div><h3>Needs</h3><ul className="cs-list">{p.persona.needs.map((x) => <li key={x}><Icon name="check" size={16} />{x}</li>)}</ul></div>
                <div><h3>Frustrations</h3><ul className="cs-list cs-list--neg">{p.persona.frustrations.map((x) => <li key={x}><Icon name="x" size={16} />{x}</li>)}</ul></div>
              </div>
              <p className="pf-small pf-muted">A provisional persona built from desk research and assumptions, not interviews. Validating it would be the first research step.</p>
            </div>
          </Section>

          <Section id="goals" n="03" title="Design goals">
            <ol className="cs-goals">{p.goals.map((g, i) => <li key={g}><span>{i + 1}</span>{g}</li>)}</ol>
          </Section>

          <Section id="flows" n="04" title="User flows" wide>
            <div className="cs-flows">
              {p.flows.map((f) => (
                <div key={f.name} className="cs-flow">
                  <h3>{f.name}</h3>
                  <ol>{f.steps.map((s, i) => <li key={s + i}><span>{s}</span>{i < f.steps.length - 1 && <Icon name="arrowRight" size={16} className="cs-flow__arrow" />}</li>)}</ol>
                </div>
              ))}
            </div>
          </Section>

          <Section id="wireframes" n="05" title="Low-fidelity wireframes" wide>
            <p className="pf-muted cs-intro">Structure first: greyscale layouts to agree on hierarchy and content before any colour or type decisions.</p>
            <div className={`cs-wires ${isMobileFirst ? "cs-wires--mobile" : ""}`}>
              {p.wireframes.map((w) => <figure key={w}><Wireframe id={p.id} name={w} /><figcaption>{w[0].toUpperCase() + w.slice(1)}</figcaption></figure>)}
            </div>
          </Section>

          <Section id="visual" n="06" title="Visual identity" wide>
            <div className="cs-visual" data-theme={p.theme}>
              <div className="cs-type">
                <p className="cs-type__label">Typeface · {p.fonts}</p>
                <p className="cs-type__display">Aa</p>
                <p className="cs-type__h">{p.brand} headline</p>
                <p className="cs-type__b">Body copy is set for comfortable reading, with tabular figures where numbers need to line up.</p>
              </div>
              <ul className="cs-swatches">
                {p.palette.map((c) => <li key={c}><span style={{ background: c }} /><code>{c}</code></li>)}
              </ul>
            </div>
            <p className="pf-small pf-muted">Every brand runs on the same components and spacing scale; only the colour roles, type and radii change. <Link to="/system" className="pf-inline">See the design system</Link>.</p>
          </Section>

          <Section id="screens" n="07" title="High-fidelity screens" wide>
            <div className="cs-preview">
              <div className="cs-preview__bar">
                <div className="cs-screens" role="tablist" aria-label="Screens">
                  {p.screens.map(([r, label]) => <button key={r} role="tab" aria-selected={screen === r} onClick={() => setScreen(r)}>{label}</button>)}
                </div>
                <Segmented label="Preview size" value={device} onChange={setDevice} options={[{ value: "desktop", label: "Desktop" }, { value: "mobile", label: "Mobile" }]} />
              </div>
              <div className="cs-frame" data-device={device}>
                <iframe key={screen + device} title={`${p.brand}: ${p.screens.find(([r]) => r === screen)[1]} (live prototype)`} src={`#/app/${p.id}/${screen}`} loading="lazy" />
              </div>
              <p className="pf-small pf-muted cs-caption"><Icon name="zap" size={14} /><span>This is the live, interactive prototype, not a screenshot. Click around inside it, or <Link to={`/app/${p.id}/${screen}`} className="pf-inline">open it full screen</Link>.</span></p>
            </div>
          </Section>

          <Section id="decisions" n="08" title="Key design decisions">
            <div className="cs-decisions">{p.decisions.map((d) => <article key={d.title}><h3>{d.title}</h3><p>{d.body}</p></article>)}</div>
          </Section>

          <Section id="states" n="09" title="States & edge cases">
            <ul className="cs-tags">{p.states.map((s) => <li key={s}>{s}</li>)}</ul>
          </Section>

          <Section id="a11y" n="10" title="Accessibility">
            <ul className="cs-list">{p.a11y.map((s) => <li key={s}><Icon name="check" size={16} />{s}</li>)}</ul>
          </Section>

          <Section id="measures" n="11" title="How success would be measured">
            <div className="cs-callout"><Icon name="info" size={18} /><p><strong>Planned, not yet run.</strong> No usability testing has been carried out on this concept. These are the measures I would use in a first round of testing.</p></div>
            <ul className="cs-list">{p.measures.map((s) => <li key={s}><Icon name="chart" size={16} />{s}</li>)}</ul>
          </Section>

          <Section id="next" n="12" title="What I'd do next">
            <ul className="cs-list">{p.next.map((s) => <li key={s}><Icon name="arrowRight" size={16} />{s}</li>)}</ul>
          </Section>
        </div>

        <nav className="pf-wrap cs-next" aria-label="Next project">
          <Link to={`/case/${next.id}`}>
            <span className="pf-muted">Next case study</span>
            <strong>{next.brand}<Icon name="arrowRight" size={24} /></strong>
            <span className="pf-muted">{next.tagline}</span>
          </Link>
        </nav>
      </main>
      <SiteFooter />
    </div>
  );
}
