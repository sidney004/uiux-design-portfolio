import { useEffect, useRef, useState } from "react";
import { Icon, iconNames } from "../ds/icons.jsx";
import {
  Button, IconButton, Input, Select, Textarea, Checkbox, Switch, Badge, Avatar, Tabs, Segmented, Modal, useToast, ToastProvider, Skeleton, Progress, EmptyState, Alert,
} from "../ds/components.jsx";
import { projects } from "../projects.js";
import { SiteHeader, SiteFooter } from "./Home.jsx";

const THEMES = [{ id: "", name: "Portfolio", fonts: "Inter" }, ...projects.map((p) => ({ id: p.theme, name: p.brand, fonts: p.fonts }))];
const ROLES = ["bg", "surface", "surface-2", "border", "text", "text-2", "text-3", "primary", "accent", "success", "warning", "danger"];
const PAIRS = [
  ["text", "bg", "Body text on background"],
  ["text-2", "surface", "Secondary text on surface"],
  ["text-3", "surface", "Tertiary text on surface"],
  ["on-primary", "primary", "Button label on primary"],
  ["primary", "surface", "Primary (links) on surface"],
  ["danger", "surface", "Error text on surface"],
  ["success", "success-soft", "Success on success tint"],
  ["warning", "warning-soft", "Warning on warning tint"],
];

function hexToRgb(v) {
  const s = v.trim();
  if (s.startsWith("#")) {
    const h = s.length === 4 ? s.slice(1).split("").map((c) => c + c).join("") : s.slice(1, 7);
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  }
  const m = s.match(/\d+(\.\d+)?/g);
  return m ? m.slice(0, 3).map(Number) : [0, 0, 0];
}
function lum([r, g, b]) {
  const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
export function contrast(a, b) {
  const [l1, l2] = [lum(hexToRgb(a)), lum(hexToRgb(b))].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

function useThemeVars(themeId) {
  const ref = useRef(null);
  const [vars, setVars] = useState(null);
  useEffect(() => {
    if (!ref.current) return;
    const cs = getComputedStyle(ref.current);
    const names = [...new Set([...ROLES, ...PAIRS.flat().slice(0), "on-primary", "success-soft", "warning-soft"])];
    setVars(Object.fromEntries(names.map((n) => [n, cs.getPropertyValue(`--c-${n}`).trim()])));
  }, [themeId]);
  return [ref, vars];
}

function ThemeColours({ theme }) {
  const [ref, vars] = useThemeVars(theme.id);
  return (
    <article className="ds-theme" data-theme={theme.id || undefined} ref={ref}>
      <header><strong>{theme.name}</strong><span className="pf-muted pf-small">{theme.fonts}</span></header>
      <ul className="ds-roles">
        {ROLES.map((r) => <li key={r}><span style={{ background: `var(--c-${r})` }} /><code>{r}</code><code className="pf-muted">{vars?.[r]}</code></li>)}
      </ul>
      {vars && (
        <table className="ds-contrast">
          <caption className="sr-only">Contrast ratios for {theme.name}</caption>
          <thead><tr><th scope="col">Pair</th><th scope="col">Ratio</th><th scope="col">WCAG</th></tr></thead>
          <tbody>
            {PAIRS.map(([fg, bg, label]) => {
              const c = contrast(vars[fg], vars[bg]);
              const level = c >= 7 ? "AAA" : c >= 4.5 ? "AA" : c >= 3 ? "AA large" : "Fail";
              return (
                <tr key={label}>
                  <td><span className="ds-sample" style={{ color: `var(--c-${fg})`, background: `var(--c-${bg})` }}>Aa</span>{label}</td>
                  <td className="tabular">{c.toFixed(2)}:1</td>
                  <td><span className={`ds-level ds-level--${level === "Fail" ? "fail" : level === "AA large" ? "large" : "ok"}`}>{level}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </article>
  );
}

function Gallery() {
  const [tab, setTab] = useState("one");
  const [seg, setSeg] = useState("week");
  const [open, setOpen] = useState(false);
  const [sw, setSw] = useState(true);
  const toast = useToast();
  return (
    <div className="ds-gallery">
      <div className="ds-cell"><h3>Buttons</h3>
        <div className="ds-row"><Button>Primary</Button><Button variant="secondary">Secondary</Button><Button variant="ghost">Ghost</Button><Button variant="danger">Danger</Button></div>
        <div className="ds-row"><Button size="sm">Small</Button><Button size="lg" icon="plus">Large</Button><Button loading>Saving…</Button><Button disabled>Disabled</Button><IconButton icon="settings" label="Settings" variant="secondary" /></div>
      </div>
      <div className="ds-cell"><h3>Text inputs</h3>
        <Input label="Default" placeholder="Placeholder" hint="Helpful hint text" />
        <Input label="With error" defaultValue="name@" error="Enter a valid email address." />
        <Input label="Password" type="password" defaultValue="secret123" />
        <Input label="Disabled" defaultValue="Read only" disabled />
      </div>
      <div className="ds-cell"><h3>Selection</h3>
        <Select label="Select" options={["Option one", "Option two"]} />
        <Textarea label="Textarea" rows={2} placeholder="Write something" />
        <Checkbox label="Checkbox, checked" defaultChecked />
        <Checkbox label="Checkbox" />
        <Switch label="Switch" description="With a description" checked={sw} onChange={(e) => setSw(e.target.checked)} />
      </div>
      <div className="ds-cell"><h3>Navigation</h3>
        <Tabs label="Example tabs" value={tab} onChange={setTab} tabs={[{ value: "one", label: "Overview" }, { value: "two", label: "Activity" }, { value: "three", label: "Settings" }]} />
        <Segmented label="Example segmented" value={seg} onChange={setSeg} options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]} />
      </div>
      <div className="ds-cell"><h3>Status</h3>
        <div className="ds-row"><Badge>Neutral</Badge><Badge tone="info">Info</Badge><Badge tone="success" dot>Active</Badge><Badge tone="warning" dot>Pending</Badge><Badge tone="danger" dot>Failed</Badge></div>
        <div className="ds-row"><Avatar name="Ada Lovelace" /><Avatar name="Grace Hopper" color="#0f766e" /><Avatar name="Alan Turing" size={28} color="#a15c07" /></div>
        <Progress value={62} label="Example progress" />
      </div>
      <div className="ds-cell"><h3>Feedback</h3>
        <Alert tone="info">Informational message.</Alert>
        <Alert tone="success">Changes saved.</Alert>
        <Alert tone="warning">Check this before continuing.</Alert>
        <Alert tone="danger">Something went wrong.</Alert>
        <div className="ds-row"><Button variant="secondary" size="sm" onClick={() => toast("Toast notification")}>Show toast</Button><Button variant="secondary" size="sm" onClick={() => setOpen(true)}>Open modal</Button></div>
      </div>
      <div className="ds-cell"><h3>Loading & empty</h3>
        <Skeleton h={14} w="80%" /><Skeleton h={14} w="60%" /><Skeleton h={48} r={10} />
        <EmptyState title="No results">Try another search term.</EmptyState>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Example modal" footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={() => setOpen(false)}>Confirm</Button></>}>
        <p>Focus is trapped inside, Escape closes it, and focus returns to the trigger.</p>
      </Modal>
    </div>
  );
}

export default function DesignSystem() {
  const [theme, setTheme] = useState("fintech");
  const spacing = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24];
  const scale = [["6xl", "3.815rem"], ["5xl", "3.052rem"], ["4xl", "2.441rem"], ["3xl", "1.953rem"], ["2xl", "1.563rem"], ["xl", "1.25rem"], ["lg", "1.125rem"], ["md", "1rem"], ["sm", "0.875rem"], ["xs", "0.75rem"]];
  return (
    <div className="pf">
      <SiteHeader current="system" />
      <main className="pf-wrap ds">
        <header className="cs-hero ds-hero">
          <p className="pf-eyebrow">Shared foundation</p>
          <h1>One system, five brands</h1>
          <p className="pf-lead">Every prototype uses the same components and scales. Components only read colour <em>roles</em> (like <code>--c-primary</code> or <code>--c-text-2</code>), so a brand is a small set of values rather than a fork of the library.</p>
        </header>

        <section className="ds-section" aria-labelledby="arch-h">
          <h2 id="arch-h">How it's structured</h2>
          <div className="ds-arch">
            {[["Scales", "Spacing (4-pt grid), type (1.25 ratio), radii, motion, layers. Shared by everything.", "layers"], ["Roles", "bg, surface, text-1/2/3, primary, accent, status colours. Defined per brand theme.", "sparkle"], ["Components", "Buttons, inputs, tabs, modals, toasts… built once, reading roles only.", "grid"], ["Products", "Each app adds layout and a few brand-specific patterns on top.", "smartphone"]].map(([t, d, ic], i) => (
              <div key={t}><span className="ds-arch__n">{i + 1}</span><Icon name={ic} size={20} /><strong>{t}</strong><p>{d}</p></div>
            ))}
          </div>
        </section>

        <section className="ds-section" aria-labelledby="col-h">
          <h2 id="col-h">Colour roles & contrast</h2>
          <p className="pf-muted">Ratios below are calculated live in your browser from each theme's tokens (WCAG 2.x relative luminance). "AA large" passes only for text 24 px and up or 18.66 px bold, or for non-text UI.</p>
          <div className="ds-themes">{THEMES.map((t) => <ThemeColours key={t.name} theme={t} />)}</div>
        </section>

        <section className="ds-section" aria-labelledby="type-h">
          <h2 id="type-h">Typography</h2>
          <div className="ds-typegrid">
            <div className="ds-scale">
              {scale.map(([k, v]) => <div key={k}><code>--t-{k}</code><span style={{ fontSize: `var(--t-${k})` }}>Clear hierarchy</span><code className="pf-muted">{v}</code></div>)}
            </div>
            <div className="ds-fonts">
              {THEMES.slice(1).map((t) => (
                <div key={t.id} data-theme={t.id} className="ds-font">
                  <p className="ds-font__h">{t.name}</p>
                  <p className="ds-font__b">{t.fonts} · The quick brown fox jumps over the lazy dog. 0123456789</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="ds-section" aria-labelledby="space-h">
          <h2 id="space-h">Spacing, radii & elevation</h2>
          <div className="ds-space">
            {spacing.map((s) => <div key={s}><code>--s-{s}</code><span style={{ width: `var(--s-${s})` }} /><code className="pf-muted">{s * 4}px</code></div>)}
          </div>
          <div className="ds-row ds-radii">
            {["xs", "sm", "md", "lg", "xl", "pill"].map((r) => <div key={r} style={{ borderRadius: `var(--r-${r})` }}><code>--r-{r}</code></div>)}
          </div>
          <div className="ds-row ds-shadows">
            {[1, 2, 3].map((s) => <div key={s} style={{ boxShadow: `var(--shadow-${s})` }}><code>--shadow-{s}</code></div>)}
          </div>
        </section>

        <section className="ds-section" aria-labelledby="comp-h">
          <div className="ds-row-between">
            <h2 id="comp-h">Components & states</h2>
            <label className="ds-picker">Preview in
              <select value={theme} onChange={(e) => setTheme(e.target.value)}>{THEMES.map((t) => <option key={t.name} value={t.id}>{t.name}</option>)}</select>
            </label>
          </div>
          <p className="pf-muted">The same components, re-themed live. Hover, focus (use Tab), and click to see interactive states.</p>
          <div className="ds-stage" data-theme={theme || undefined}>
            <ToastProvider><Gallery /></ToastProvider>
          </div>
        </section>

        <section className="ds-section" aria-labelledby="icon-h">
          <h2 id="icon-h">Icons</h2>
          <p className="pf-muted">{iconNames.length} original line icons drawn on a 24-px grid with a 1.75-px stroke. Decorative by default; pass a label to make one meaningful.</p>
          <ul className="ds-icons">{iconNames.map((n) => <li key={n}><Icon name={n} size={22} /><code>{n}</code></li>)}</ul>
        </section>

        <section className="ds-section" aria-labelledby="tok-h">
          <h2 id="tok-h">Adding a brand</h2>
          <pre className="ds-code"><code>{`[data-theme="new-brand"] {
  --c-bg: #ffffff;        --c-surface: #ffffff;   --c-surface-2: #f4f4f5;
  --c-text: #18181b;      --c-text-2: #52525b;    --c-text-3: #71717a;
  --c-primary: #0057ff;   --c-on-primary: #ffffff;
  --font-heading: "Your Display Face", sans-serif;
  --r-md: 8px;            /* radii can change per brand too */
}`}</code></pre>
          <p className="pf-muted pf-small">Then check it on this page: the contrast table will flag any pair that falls below AA.</p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
